export const maxDuration = 120

import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { parseAIResponse } from '@/lib/api-utils'
import { createClient } from '@/lib/supabase/server'
import { generateWithClaude } from '@/lib/ai/deepseek'
import { LESSON_GENERATION_SYSTEM_PROMPT, buildLessonGenerationPrompt } from '@/lib/ai/prompts/lesson-generation'
import { calculateCost, type TokenUsage } from '@/lib/utils/cost-calculator'
import { createLessonPlan } from '@/lib/database/mutations'
import { logApiUsage, requireUsageAvailable } from '@/lib/ai/usage'
import { getCurriculumContext } from '@/lib/database/curriculum'
import { requireActiveSubscription } from '@/lib/supabase/subscription'
import { parseRequestBody } from '@/lib/validation/request'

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
  subjects: z.array(z.string().max(500)).max(50).optional(),
  days: z.array(DayPlanSchema).max(50).optional(),
  focus_areas: z.array(z.string().max(5_000)).max(50).optional().default([]),
  student_needs: z.string().max(5_000).optional().default(''),
})

type DaySubject = z.infer<typeof DaySubjectSchema>
type DayPlan = z.infer<typeof DayPlanSchema>

// Types matching the AI response structure
interface AISubjectLesson {
  subject: string
  duration_minutes?: number
  standards?: string[]
  objectives?: string[]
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
  assessment?: string
  homework?: string
  notes?: string
}

interface AIDay {
  day?: number
  date?: string
  day_of_week?: string
  morning_routine?: string
  closing_circle?: { description?: string; instructions?: string; title?: string }
  bell_ringer?: { description?: string; instructions?: string; title?: string }
  subject_lessons?: AISubjectLesson[]
  subjects?: AISubjectLesson[]
}

interface AIWeekPlan {
  week_plan?: { days?: AIDay[] }
  days?: AIDay[]
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const subscriptionBlock = await requireActiveSubscription(supabase, user.id)
    if (subscriptionBlock) return subscriptionBlock

    const usageBlock = await requireUsageAvailable(supabase, user.id, 'lesson_plan')
    if (usageBlock) return usageBlock

    const { data: body, response: invalid } = await parseRequestBody(
      request,
      POSTRequestSchema,
    )
    if (invalid) return invalid
    const {
      grade_level,
      week_start_date,
      subjects: subjectsFlat,
      days,
      focus_areas,
      student_needs,
    } = body

    let subjects: string[] = []
    let derivedStandards: string[] = []
    let derivedFocusAreas: string[] = [...focus_areas]
    const subjectDurations: Record<string, number> = {}

    if (days && days.length > 0) {
      const allNames: string[] = days.flatMap((day: DayPlan) =>
        (day.subjects || []).map((s: DaySubject) => s.name).filter(Boolean)
      )
      subjects = [...new Set(allNames)]

      // Capture duration per subject (use first encountered value per subject)
      for (const day of days) {
        for (const subject of day.subjects || []) {
          if (subject.name && subject.duration > 0 && !subjectDurations[subject.name]) {
            subjectDurations[subject.name] = subject.duration
          }
        }
      }

      derivedStandards = days.flatMap((day: DayPlan) =>
        (day.subjects || [])
          .map((s: DaySubject) => s.standards ?? '')
          .filter((std: string) => std.trim() !== '')
      )

      const extraContext: string[] = []
      for (const day of days) {
        for (const subject of day.subjects || []) {
          if (subject.objectives?.trim()) {
            extraContext.push(
              `${subject.name} (${day.day_of_week}): ${subject.objectives.trim()}`
            )
          }
          if (subject.notes?.trim()) {
            extraContext.push(
              `${subject.name} notes (${day.day_of_week}): ${subject.notes.trim()}`
            )
          }
        }
      }
      if (extraContext.length > 0) {
        derivedFocusAreas = [...derivedFocusAreas, ...extraContext]
      }
    } else if (subjectsFlat && subjectsFlat.length > 0) {
      subjects = subjectsFlat
    }

    if (subjects.length === 0) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Fetch curriculum context
    let curriculumDocs: string[] = []
    let curriculumStandards: string[] = [...derivedStandards]

    try {
      const curriculumContext = await getCurriculumContext({
        userId: user.id,
        gradeLevel: grade_level,
        maxDocumentTextLength: 35000,
      })

      if (curriculumContext.stats.hasContent) {
        curriculumDocs = [curriculumContext.promptText]

        for (const map of curriculumContext.maps) {
          for (const unit of map.curriculum_units) {
            if (unit.standards) {
              curriculumStandards.push(...unit.standards)
            }
          }
        }
      }
    } catch (curriculumError) {
      console.error('Error fetching curriculum context:', curriculumError)
    }

    const userPrompt = buildLessonGenerationPrompt(
      grade_level,
      week_start_date,
      subjects,
      curriculumStandards,
      derivedFocusAreas,
      student_needs,
      curriculumDocs,
      subjectDurations
    )

    // Scale tokens based on number of subjects: minimum 8000, add 1500 per subject
    const estimatedSubjectCount = subjects.length
    const maxTokens = Math.min(16000, Math.max(8000, estimatedSubjectCount * 1500 * 5))

    const response = await generateWithClaude(
      LESSON_GENERATION_SYSTEM_PROMPT,
      userPrompt,
      maxTokens
    )

    let weekPlan: AIWeekPlan
    try {
      weekPlan = parseAIResponse<AIWeekPlan>(response.content)
    } catch (parseError) {
      console.error('Failed to parse AI response:', parseError)
      console.error('Raw content:', response.content.slice(0, 500))
      return NextResponse.json(
        { error: 'Failed to parse lesson plan. The AI response was malformed.' },
        { status: 500 }
      )
    }

    // Create the lesson plan header record
    const lessonPlanId = await createLessonPlan(user.id, {
      week_start_date,
      grade_level,
      status: 'draft',
    })

    if (!lessonPlanId) {
      throw new Error('Failed to create lesson plan')
    }

    // ── Save the generated content to daily_lessons and subject_lessons ──────
    // Normalise: the AI may return { week_plan: { days: [...] } } or { days: [...] }
    const aiDays: AIDay[] = weekPlan?.week_plan?.days ?? weekPlan?.days ?? []

    const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']

    for (let i = 0; i < aiDays.length; i++) {
      const aiDay = aiDays[i]

      // Derive the date for this day from week_start_date
      const dayDate = aiDay.date ?? (() => {
        const d = new Date(week_start_date)
        d.setDate(d.getDate() + i)
        return d.toISOString().split('T')[0]
      })()

      const dayOfWeek = aiDay.day_of_week ?? DAY_NAMES[i] ?? `Day ${i + 1}`

      // Build morning_routine from bell_ringer + morning_circle if present
      const morningParts: string[] = []
      if (aiDay.bell_ringer?.description) morningParts.push(`Bell Ringer: ${aiDay.bell_ringer.description}`)
      else if (aiDay.bell_ringer?.instructions) morningParts.push(`Bell Ringer: ${aiDay.bell_ringer.instructions}`)
      if (typeof aiDay.morning_routine === 'string') morningParts.push(aiDay.morning_routine)

      // Build closing_routine
      const closingRoutine = aiDay.closing_circle?.description
        ?? aiDay.closing_circle?.instructions
        ?? null

      // Insert daily_lessons row
      const { data: dailyLesson, error: dailyError } = await supabase
        .from('daily_lessons')
        .insert({
          lesson_plan_id: lessonPlanId,
          date: dayDate,
          day_of_week: dayOfWeek,
          morning_routine: morningParts.length > 0 ? morningParts.join('\n') : null,
          closing_routine: closingRoutine,
        })
        .select('id')
        .single()

      if (dailyError || !dailyLesson) {
        console.error(`Error saving daily lesson for ${dayOfWeek}:`, dailyError)
        continue
      }

      // Save subject_lessons — handle both key names the AI might return
      const aiSubjects: AISubjectLesson[] = aiDay.subject_lessons ?? aiDay.subjects ?? []

      for (const s of aiSubjects) {
        // Build lesson_flow from mini_lesson/guided_practice/independent_work
        const lessonFlow: Array<{
          section: string
          duration_minutes: number
          description: string
          teacher_actions?: string
        }> = []

        if (s.mini_lesson) {
          lessonFlow.push({ section: 'Mini Lesson', duration_minutes: Math.round((s.duration_minutes ?? 60) * 0.25), description: s.mini_lesson })
        }
        if (s.guided_practice) {
          lessonFlow.push({ section: 'Guided Practice', duration_minutes: Math.round((s.duration_minutes ?? 60) * 0.35), description: s.guided_practice })
        }
        if (s.independent_work) {
          lessonFlow.push({ section: 'Independent Work', duration_minutes: Math.round((s.duration_minutes ?? 60) * 0.3), description: s.independent_work })
        }
        if (s.fast_finisher_activity) {
          lessonFlow.push({ section: 'Fast Finisher', duration_minutes: 5, description: s.fast_finisher_activity })
        }

        // Build differentiation object
        const differentiation: Record<string, string> = {}
        if (s.differentiation_below) differentiation.below_grade_level = s.differentiation_below
        if (s.differentiation_on_level) differentiation.on_grade_level = s.differentiation_on_level
        if (s.differentiation_above) differentiation.above_grade_level = s.differentiation_above

        // Build objectives — learning_target becomes first objective if no objectives array
        const objectivesArray: string[] = Array.isArray(s.objectives)
          ? s.objectives.filter((o): o is string => typeof o === 'string')
          : s.learning_target
            ? [s.learning_target]
            : []

        const { error: subjectError } = await supabase
          .from('subject_lessons')
          .insert({
            daily_lesson_id: dailyLesson.id,
            subject: s.subject,
            duration_minutes: s.duration_minutes ?? 30,
            standards: Array.isArray(s.standards) ? s.standards : [],
            objectives: objectivesArray.length > 0 ? objectivesArray : null,
            materials: Array.isArray(s.materials_needed) ? s.materials_needed : null,
            lesson_flow: lessonFlow.length > 0 ? lessonFlow : null,
            differentiation: Object.keys(differentiation).length > 0 ? differentiation : null,
            assessment: s.assessment ?? null,
            homework: s.homework ?? null,
            notes: [
              ...(Array.isArray(s.teaching_tips) ? s.teaching_tips : []),
              ...(s.notes ? [s.notes] : []),
            ].join('\n') || null,
          })

        if (subjectError) {
          console.error(`Error saving subject lesson ${s.subject}:`, subjectError)
        }
      }
    }

    const tokens: TokenUsage = {
      input_tokens: response.usage.input_tokens,
      output_tokens: response.usage.output_tokens,
      cache_creation_tokens: response.usage.cache_creation_input_tokens,
      cache_read_tokens: response.usage.cache_read_input_tokens,
    }
    const costBreakdown = calculateCost(tokens)

    await logApiUsage(user.id, 'lesson_plan', tokens, costBreakdown.total_cost)

    return NextResponse.json({
      success: true,
      lesson_plan_id: lessonPlanId,
      days_saved: aiDays.length,
      curriculum_used: curriculumDocs.length > 0,
      usage: {
        input_tokens: response.usage.input_tokens,
        output_tokens: response.usage.output_tokens,
        cache_read_tokens: response.usage.cache_read_input_tokens || 0,
        cache_creation_tokens: response.usage.cache_creation_input_tokens || 0,
        cost_usd: costBreakdown.total_cost,
      },
    })
  } catch (error) {
    console.error('Error generating lesson plan:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
