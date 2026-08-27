export const maxDuration = 300

import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { parseAIResponse } from '@/lib/api-utils'
import { createClient } from '@/lib/supabase/server'
import { generateWithAI } from '@/lib/ai/deepseek'
import { toSSEResponse } from '@/lib/ai/sse'
import { buildWeekPlannerPrompt } from '@/lib/ai/prompts/week-planner'
import { createLessonPlan } from '@/lib/database/mutations'
import { recordAIUsage, toTokenUsage } from '@/lib/ai/usage'
import { resolveCostUsd } from '@/lib/utils/cost-calculator'
import { getCurriculumContext } from '@/lib/database/curriculum'
import { requireActiveSubscription } from '@/lib/supabase/subscription'
import { parseRequestBody } from '@/lib/validation/request'
import { isDemoAccount } from '@/lib/supabase/demo'
import { recordOwnedPlanId } from '@/lib/demo/plan-ownership'

// System prompt for the week-planner builder. The week-planner.ts
// userPrompt is detailed and self-contained; the system message here
// just sets role and JSON-only response discipline. This restores the
// pairing used by the original Jan 9 launch build.
const WEEK_PLANNER_SYSTEM_PROMPT = `You are an expert elementary school curriculum designer and lesson planner. Your task is to create detailed, standards-aligned, and engaging weekly lesson plans.

CRITICAL: You must respond with ONLY valid JSON. No markdown, no code blocks, no explanations before or after. Just the raw JSON object.

Your lesson plans should:
- Be developmentally appropriate for the specified grade level
- Include clear learning objectives aligned to standards
- Provide detailed lesson flows with timing
- Include differentiation strategies for diverse learners
- Suggest meaningful assessments
- List all required materials
- Be practical and immediately usable by teachers`

const DaySubjectSchema = z.object({
  name: z.string().min(1).max(500),
  duration: z.number().finite(),
  standards: z.string().max(5_000).optional(),
  objectives: z.string().max(5_000).optional(),
  notes: z.string().max(5_000).optional(),
})

const DayPlanSchema = z.object({
  day_of_week: z.string().max(100),
  date: z.string().max(100),
  subjects: z.array(DaySubjectSchema).max(50),
})

const POSTRequestSchema = z.object({
  grade_level: z.string().min(1).max(100),
  week_start_date: z.string().min(1).max(100),
  days: z.array(DayPlanSchema).max(50),
})

// ── AI response shape ──────────────────────────────────────────────────────
// week-planner.ts asks for: { days: [{ day_of_week, date, morning_routine,
// subjects: [...], closing_routine }] }. We also keep fallbacks for the
// older lesson-generation.ts shape (week_plan wrapper, subject_lessons,
// bell_ringer/closing_circle objects, mini_lesson/guided_practice/
// independent_work) so a partial regression doesn't blow up the loop.

interface AILessonFlowSection {
  section?: string
  duration_minutes?: number
  description?: string
  teacher_actions?: string
  student_actions?: string
  management_tips?: string
}

interface AIDifferentiation {
  below_grade_level?: string
  on_grade_level?: string
  above_grade_level?: string
  ell_support?: string
  special_needs?: string
}

interface AISubject {
  // week-planner.ts shape
  subject?: string
  duration_minutes?: number
  standards?: string[]
  objectives?: string[]
  materials?: string[]
  lesson_flow?: AILessonFlowSection[]
  differentiation?: AIDifferentiation
  assessment?: string
  homework?: string
  notes?: string
  // legacy lesson-generation.ts fallbacks
  learning_target?: string
  mini_lesson?: string
  guided_practice?: string
  independent_work?: string
  materials_needed?: string[]
  differentiation_below?: string
  differentiation_on_level?: string
  differentiation_above?: string
  fast_finisher_activity?: string
  teaching_tips?: string[]
}

interface AIDay {
  day_of_week?: string
  date?: string
  // week-planner.ts shape: routine strings + subjects[]
  morning_routine?: string
  closing_routine?: string
  subjects?: AISubject[]
  // legacy lesson-generation.ts fallbacks
  subject_lessons?: AISubject[]
  bell_ringer?: { description?: string; instructions?: string; title?: string }
  closing_circle?: { description?: string; instructions?: string; title?: string }
}

interface AIWeekResponse {
  days?: AIDay[]
  week_plan?: { days?: AIDay[] }
}

// Type-narrowing helpers — keep typing strict; no any, no casts.
function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((v) => typeof v === 'string')
}

function asNonEmptyString(value: unknown): string | null {
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : null
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const subscriptionBlock = await requireActiveSubscription(supabase, user.id)
    if (subscriptionBlock) return subscriptionBlock

    const { data: body, response: invalid } = await parseRequestBody(
      request,
      POSTRequestSchema,
    )
    if (invalid) return invalid
    const { grade_level, week_start_date, days } = body

    // Filter to days the teacher actually populated. The form posts all
    // five days every time (with empty subjects[] for days the teacher
    // skipped). Passing empty days into buildWeekPlannerPrompt would
    // also work — that builder explicitly accepts empty subjects — but
    // we stop them at the boundary so the model only ever sees days
    // we actually want lessons for, which keeps the token budget tight.
    const populatedDays = days.filter((day) => day.subjects.length > 0)

    if (populatedDays.length === 0) {
      return NextResponse.json(
        { error: 'Add at least one subject to at least one day before generating.' },
        { status: 400 },
      )
    }

    // Build a single curriculumContext string for the prompt. The
    // week-planner builder takes one string here (not an array) and
    // injects it as a high-priority "use this first" section.
    let curriculumContext: string | undefined
    let curriculumUsed = false

    try {
      const ctx = await getCurriculumContext({
        userId: user.id,
        gradeLevel: grade_level,
        maxDocumentTextLength: 35000,
      })

      if (ctx.stats.hasContent) {
        curriculumContext = ctx.promptText
        curriculumUsed = true
      }
    } catch (curriculumError) {
      console.error('Error fetching curriculum context:', curriculumError)
    }

    const userPrompt = buildWeekPlannerPrompt({
      grade_level,
      week_start_date,
      days: populatedDays,
      curriculumContext,
    })

    // Token budget scales with the actual size of the request:
    //   ~2000 tokens per subject lesson (week-planner asks for a
    //   structured 5-section lesson_flow plus 5-tier differentiation,
    //   so per-subject output is heavier than the older prompt) plus
    //   ~500 per day for routines. Floor at 3000, ceiling at 16000.
    const totalSubjectInstances = populatedDays.reduce(
      (sum, day) => sum + day.subjects.length,
      0,
    )
    const maxTokens = Math.min(
      16000,
      Math.max(3000, totalSubjectInstances * 2000 + populatedDays.length * 500),
    )

    const response = await generateWithAI(
      WEEK_PLANNER_SYSTEM_PROMPT,
      userPrompt,
      maxTokens,
      undefined,
      { tier: 'pro', json: true },
    )

    let weekPlan: AIWeekResponse
    try {
      weekPlan = parseAIResponse<AIWeekResponse>(response.content)
    } catch (parseError) {
      console.error('Failed to parse AI response:', parseError)
      console.error('Raw content:', response.content.slice(0, 500))
      return NextResponse.json(
        { error: 'Failed to parse lesson plan. The AI response was malformed.' },
        { status: 500 },
      )
    }

    const lessonPlanId = await createLessonPlan(user.id, {
      week_start_date,
      grade_level,
      status: 'draft',
    })

    if (!lessonPlanId) {
      throw new Error('Failed to create lesson plan')
    }

    // Public demo: every visitor is the same Supabase user, so this row would
    // otherwise appear in the next visitor's /planner list and be openable by
    // them. Recording the id against this browser is what keeps one visitor's
    // generated week private to them (lib/demo/plan-ownership.ts).
    //
    // Deliberately not wrapped in try/catch: if the ownership cookie cannot be
    // written, the visitor has a plan they will never be able to open, and a
    // 500 they can retry is a better outcome than a plan that silently
    // vanishes. Real users are unaffected — this branch never runs for them.
    if (isDemoAccount(user.id)) {
      await recordOwnedPlanId(lessonPlanId)
    }

    // ── Persist days and subject lessons ─────────────────────────────────
    // Accept either { days: [...] } (week-planner.ts) or
    // { week_plan: { days: [...] } } (legacy lesson-generation.ts).
    const aiDays: AIDay[] = weekPlan?.days ?? weekPlan?.week_plan?.days ?? []

    for (let i = 0; i < aiDays.length; i++) {
      const aiDay = aiDays[i]
      // populatedDays[i] is the authoritative fallback for date /
      // day_of_week — the model is told to return one entry per
      // populated day, in order, so indices line up.
      const requestedDay = populatedDays[i]

      const dayDate =
        asNonEmptyString(aiDay.date) ??
        requestedDay?.date ??
        (() => {
          const d = new Date(week_start_date)
          d.setDate(d.getDate() + i)
          return d.toISOString().split('T')[0]
        })()

      const dayOfWeek =
        asNonEmptyString(aiDay.day_of_week) ??
        requestedDay?.day_of_week ??
        `Day ${i + 1}`

      // morning_routine: prefer the explicit string from week-planner
      // shape; fall back to constructing one from the legacy bell_ringer
      // object if that's what we got.
      let morningRoutine = asNonEmptyString(aiDay.morning_routine)
      if (!morningRoutine && aiDay.bell_ringer) {
        const bellText =
          asNonEmptyString(aiDay.bell_ringer.description) ??
          asNonEmptyString(aiDay.bell_ringer.instructions)
        if (bellText) morningRoutine = `Bell Ringer: ${bellText}`
      }

      // closing_routine: same pattern.
      let closingRoutine = asNonEmptyString(aiDay.closing_routine)
      if (!closingRoutine && aiDay.closing_circle) {
        closingRoutine =
          asNonEmptyString(aiDay.closing_circle.description) ??
          asNonEmptyString(aiDay.closing_circle.instructions)
      }

      const { data: dailyLesson, error: dailyError } = await supabase
        .from('daily_lessons')
        .insert({
          lesson_plan_id: lessonPlanId,
          date: dayDate,
          day_of_week: dayOfWeek,
          morning_routine: morningRoutine,
          closing_routine: closingRoutine,
        })
        .select('id')
        .single()

      if (dailyError || !dailyLesson) {
        console.error(`Error saving daily lesson for ${dayOfWeek}:`, dailyError)
        continue
      }

      // Subjects: prefer 'subjects' (week-planner shape), fall back to
      // 'subject_lessons' (legacy lesson-generation shape).
      const aiSubjects: AISubject[] = aiDay.subjects ?? aiDay.subject_lessons ?? []

      for (const s of aiSubjects) {
        const subjectName = asNonEmptyString(s.subject)
        if (!subjectName) continue

        const durationMinutes =
          typeof s.duration_minutes === 'number' && Number.isFinite(s.duration_minutes)
            ? s.duration_minutes
            : 30

        // standards: array of strings on either shape
        const standardsArray = isStringArray(s.standards) ? s.standards : []

        // objectives: array of strings on week-planner shape; on the
        // legacy shape, fall back to wrapping learning_target.
        let objectivesArray: string[] = []
        if (isStringArray(s.objectives)) {
          objectivesArray = s.objectives
        } else if (asNonEmptyString(s.learning_target)) {
          const target = asNonEmptyString(s.learning_target)
          if (target) objectivesArray = [target]
        }

        // materials: prefer 'materials' (week-planner), fall back to
        // 'materials_needed' (legacy).
        let materialsArray: string[] | null = null
        if (isStringArray(s.materials) && s.materials.length > 0) {
          materialsArray = s.materials
        } else if (isStringArray(s.materials_needed) && s.materials_needed.length > 0) {
          materialsArray = s.materials_needed
        }

        // lesson_flow: prefer the AI's structured array (week-planner);
        // fall back to constructing one from mini_lesson/guided_practice/
        // independent_work/fast_finisher_activity (legacy).
        type LessonFlowSection = {
          section: string
          duration_minutes: number
          description: string
          teacher_actions?: string
          student_actions?: string
          management_tips?: string
        }
        let lessonFlow: LessonFlowSection[] = []

        if (Array.isArray(s.lesson_flow) && s.lesson_flow.length > 0) {
          lessonFlow = s.lesson_flow
            .filter((section): section is AILessonFlowSection =>
              section !== null && typeof section === 'object',
            )
            .map((section) => {
              const flowSection: LessonFlowSection = {
                section: asNonEmptyString(section.section) ?? 'Section',
                duration_minutes:
                  typeof section.duration_minutes === 'number' &&
                  Number.isFinite(section.duration_minutes)
                    ? section.duration_minutes
                    : 0,
                description: asNonEmptyString(section.description) ?? '',
              }
              const teacher = asNonEmptyString(section.teacher_actions)
              if (teacher) flowSection.teacher_actions = teacher
              const student = asNonEmptyString(section.student_actions)
              if (student) flowSection.student_actions = student
              const mgmt = asNonEmptyString(section.management_tips)
              if (mgmt) flowSection.management_tips = mgmt
              return flowSection
            })
        } else {
          const total = durationMinutes
          const mini = asNonEmptyString(s.mini_lesson)
          if (mini) {
            lessonFlow.push({
              section: 'Mini Lesson',
              duration_minutes: Math.round(total * 0.25),
              description: mini,
            })
          }
          const guided = asNonEmptyString(s.guided_practice)
          if (guided) {
            lessonFlow.push({
              section: 'Guided Practice',
              duration_minutes: Math.round(total * 0.35),
              description: guided,
            })
          }
          const independent = asNonEmptyString(s.independent_work)
          if (independent) {
            lessonFlow.push({
              section: 'Independent Work',
              duration_minutes: Math.round(total * 0.3),
              description: independent,
            })
          }
          const fastFinisher = asNonEmptyString(s.fast_finisher_activity)
          if (fastFinisher) {
            lessonFlow.push({
              section: 'Fast Finisher',
              duration_minutes: 5,
              description: fastFinisher,
            })
          }
        }

        // differentiation: prefer the structured object from week-planner
        // (with below/on/above/ell/special_needs keys), fall back to
        // legacy differentiation_below/_on_level/_above strings.
        const differentiation: Record<string, string> = {}
        if (
          s.differentiation &&
          typeof s.differentiation === 'object' &&
          !Array.isArray(s.differentiation)
        ) {
          for (const [key, val] of Object.entries(s.differentiation)) {
            const trimmed = asNonEmptyString(val)
            if (trimmed) differentiation[key] = trimmed
          }
        }
        if (Object.keys(differentiation).length === 0) {
          const below = asNonEmptyString(s.differentiation_below)
          if (below) differentiation.below_grade_level = below
          const onLevel = asNonEmptyString(s.differentiation_on_level)
          if (onLevel) differentiation.on_grade_level = onLevel
          const above = asNonEmptyString(s.differentiation_above)
          if (above) differentiation.above_grade_level = above
        }

        // notes: combine teaching_tips array (legacy) and notes string.
        const notesParts: string[] = []
        if (Array.isArray(s.teaching_tips)) {
          for (const tip of s.teaching_tips) {
            const t = asNonEmptyString(tip)
            if (t) notesParts.push(t)
          }
        }
        const noteString = asNonEmptyString(s.notes)
        if (noteString) notesParts.push(noteString)

        const { error: subjectError } = await supabase
          .from('subject_lessons')
          .insert({
            daily_lesson_id: dailyLesson.id,
            subject: subjectName,
            duration_minutes: durationMinutes,
            standards: standardsArray,
            objectives: objectivesArray.length > 0 ? objectivesArray : null,
            materials: materialsArray,
            lesson_flow: lessonFlow.length > 0 ? lessonFlow : null,
            differentiation:
              Object.keys(differentiation).length > 0 ? differentiation : null,
            assessment: asNonEmptyString(s.assessment),
            homework: asNonEmptyString(s.homework),
            notes: notesParts.length > 0 ? notesParts.join('\n') : null,
          })

        if (subjectError) {
          console.error(`Error saving subject lesson ${subjectName}:`, subjectError)
        }
      }
    }

    // Same resolver recordAIUsage uses, so the figure returned to the client
    // is the one written to api_usage rather than a second, differently-derived
    // estimate. It prefers OpenRouter's reported charge and falls back to the
    // rate table for response.model.
    const costUsd = resolveCostUsd(toTokenUsage(response.usage), response.model)

    await recordAIUsage({
      userId: user.id,
      actionType: 'lesson_plan',
      usage: response.usage,
      route: '/api/planner/generate',
      model: response.model,
    })

    return toSSEResponse(JSON.stringify({
      success: true,
      lesson_plan_id: lessonPlanId,
      days_saved: aiDays.length,
      curriculum_used: curriculumUsed,
      usage: {
        input_tokens: response.usage.input_tokens,
        output_tokens: response.usage.output_tokens,
        cache_read_tokens: response.usage.cache_read_input_tokens || 0,
        cache_creation_tokens: response.usage.cache_creation_input_tokens || 0,
        cost_usd: costUsd,
      },
    }))
  } catch (error) {
    console.error('Error generating lesson plan:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    )
  }
}
