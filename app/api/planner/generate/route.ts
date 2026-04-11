import { NextRequest, NextResponse } from 'next/server'
import { parseAIResponse } from '@/lib/api-utils'
import { createClient } from '@/lib/supabase/server'
import { generateWithClaude } from '@/lib/ai/deepseek'
import { LESSON_GENERATION_SYSTEM_PROMPT, buildLessonGenerationPrompt } from '@/lib/ai/prompts/lesson-generation'
import { calculateCost } from '@/lib/utils/cost-calculator'
import { logApiUsage, createLessonPlan } from '@/lib/database/mutations'
import { getCurriculumContext } from '@/lib/database/curriculum'
import { requireActiveSubscription } from '@/lib/supabase/subscription'

interface DaySubject {
  name: string
  duration: number
  standards?: string
  objectives?: string
  notes?: string
}

interface DayPlan {
  day_of_week: string
  date: string
  subjects: DaySubject[]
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

    const body = await request.json()
    const {
      grade_level,
      week_start_date,
      subjects: subjectsFlat,   // legacy flat string[] format
      days,                      // new per-day format from WeekPlannerForm
      focus_areas = [],
      student_needs = '',
    } = body

    // Support both the new per-day format from WeekPlannerForm (days[])
    // and the legacy flat subjects[] format, for backward compatibility.
    let subjects: string[] = []
    let derivedStandards: string[] = []
    let derivedFocusAreas: string[] = [...focus_areas]

    if (days && Array.isArray(days) && days.length > 0) {
      // Extract unique subject names across all days
      const allNames: string[] = (days as DayPlan[]).flatMap(day =>
        (day.subjects || []).map(s => s.name).filter(Boolean)
      )
      subjects = [...new Set(allNames)]

      // Collect any standards entered per subject
      derivedStandards = (days as DayPlan[]).flatMap(day =>
        (day.subjects || [])
          .map(s => s.standards ?? '')
          .filter(std => std.trim() !== '')
      )

      // Build focus areas from per-subject objectives and notes
      const extraContext: string[] = []
      for (const day of days as DayPlan[]) {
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
    } else if (subjectsFlat && Array.isArray(subjectsFlat)) {
      // Legacy format
      subjects = subjectsFlat as string[]
    }

    if (!grade_level || !week_start_date || subjects.length === 0) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Fetch curriculum context for this user and grade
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
      curriculumDocs
    )

    const response = await generateWithClaude(
      LESSON_GENERATION_SYSTEM_PROMPT,
      userPrompt,
      4000
    )

    let weekPlan
    try {
      weekPlan = parseAIResponse(response.content)
    } catch (parseError) {
      console.error('Failed to parse AI response:', parseError)
      return NextResponse.json(
        { error: 'Failed to parse lesson plan' },
        { status: 500 }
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

    const costBreakdown = calculateCost({
      input_tokens: response.usage.input_tokens,
      output_tokens: response.usage.output_tokens,
      cache_creation_tokens: response.usage.cache_creation_input_tokens,
      cache_read_tokens: response.usage.cache_read_input_tokens,
    })

    await logApiUsage(
      user.id,
      'lesson_generation',
      response.usage.input_tokens,
      response.usage.output_tokens,
      response.usage.cache_read_input_tokens || 0,
      response.usage.cache_creation_input_tokens || 0,
      costBreakdown.total_cost
    )

    return NextResponse.json({
      success: true,
      lesson_plan_id: lessonPlanId,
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
