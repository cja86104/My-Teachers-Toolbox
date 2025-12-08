import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { generateWithClaude } from '@/lib/anthropic/client'
import { buildWeekPlannerPrompt, SYSTEM_PROMPT } from '@/lib/anthropic/prompts'
import { checkGenerationLimit, logApiUsage } from '@/lib/actions/rate-limit'
import { WeekPlannerInput, DailyPlan } from '@/lib/types/lesson-plan'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Check rate limit BEFORE generating
    const limitCheck = await checkGenerationLimit(user.id)
    if (!limitCheck.allowed) {
      return NextResponse.json(
        { error: limitCheck.message },
        { status: 429 }
      )
    }

    const body: WeekPlannerInput = await request.json()
    const { gradeLevel, weekStartDate, subjects } = body

    // Create lesson plan record
    const { data: lessonPlan, error: planError } = await supabase
      .from('lesson_plans')
      .insert({
        user_id: user.id,
        week_start_date: weekStartDate,
        grade_level: gradeLevel,
        status: 'draft',
      })
      .select()
      .single()

    if (planError) {
      console.error('Error creating lesson plan:', planError)
      return NextResponse.json(
        { error: 'Failed to create lesson plan' },
        { status: 500 }
      )
    }

    // Generate with Claude (with caching and cost tracking)
    const prompt = buildWeekPlannerPrompt(body)
    const response = await generateWithClaude(prompt, SYSTEM_PROMPT)

    // Log API usage for cost tracking
    await logApiUsage(
      user.id,
      'week_plan',
      response.usage.input_tokens,
      response.usage.output_tokens,
      response.usage.cache_read_tokens || 0,
      response.usage.cache_creation_tokens || 0
    )

    // Parse response
    let weekData: { week: DailyPlan[] }
    try {
      weekData = JSON.parse(response.text)
    } catch (parseError) {
      console.error('Error parsing Claude response:', parseError)
      console.log('Raw response:', response.text)
      
      // Delete the failed lesson plan
      await supabase.from('lesson_plans').delete().eq('id', lessonPlan.id)
      
      return NextResponse.json(
        { error: 'Failed to parse AI response. Please try again.' },
        { status: 500 }
      )
    }

    // Insert daily lessons and related data
    for (const day of weekData.week) {
      // Create daily lesson
      const { data: dailyLesson, error: dailyError } = await supabase
        .from('daily_lessons')
        .insert({
          lesson_plan_id: lessonPlan.id,
          day_of_week: day.dayOfWeek,
          date: day.date,
        })
        .select()
        .single()

      if (dailyError) {
        console.error('Error creating daily lesson:', dailyError)
        continue
      }

      // Insert bell ringer
      if (day.bellRinger) {
        await supabase.from('bell_ringers').insert({
          daily_lesson_id: dailyLesson.id,
          activity_type: day.bellRinger.activityType,
          title: day.bellRinger.title,
          description: day.bellRinger.description,
          instructions: day.bellRinger.instructions,
          materials_needed: day.bellRinger.materialsNeeded,
          duration_minutes: day.bellRinger.durationMinutes,
        })
      }

      // Insert morning circle
      if (day.morningCircle) {
        await supabase.from('morning_circle_activities').insert({
          daily_lesson_id: dailyLesson.id,
          activity_type: day.morningCircle.activityType,
          title: day.morningCircle.title,
          description: day.morningCircle.description,
          instructions: day.morningCircle.instructions,
          prompts: day.morningCircle.prompts,
          duration_minutes: day.morningCircle.durationMinutes,
        })
      }

      // Insert closing circle
      if (day.closingCircle) {
        await supabase.from('closing_circle_activities').insert({
          daily_lesson_id: dailyLesson.id,
          activity_type: day.closingCircle.activityType,
          title: day.closingCircle.title,
          description: day.closingCircle.description,
          prompts: day.closingCircle.prompts,
          duration_minutes: day.closingCircle.durationMinutes,
        })
      }

      // Insert subject lessons
      if (day.subjects) {
        for (const subject of day.subjects) {
          await supabase.from('subject_lessons').insert({
            daily_lesson_id: dailyLesson.id,
            subject: subject.subject,
            duration_minutes: subject.durationMinutes,
            learning_target: subject.learningTarget,
            standards: subject.standards,
            mini_lesson: subject.miniLesson,
            guided_practice: subject.guidedPractice,
            independent_work: subject.independentWork,
            materials_needed: subject.materialsNeeded,
            differentiation_notes: subject.differentiationNotes,
          })
        }
      }

      // Insert brain breaks
      if (day.brainBreaks) {
        for (const brainBreak of day.brainBreaks) {
          await supabase.from('brain_breaks').insert({
            daily_lesson_id: dailyLesson.id,
            time_slot: brainBreak.timeSlot,
            activity_name: brainBreak.activityName,
            description: brainBreak.description,
            duration_minutes: brainBreak.durationMinutes,
          })
        }
      }

      // Insert transitions
      if (day.transitions) {
        for (const transition of day.transitions) {
          await supabase.from('transition_activities').insert({
            daily_lesson_id: dailyLesson.id,
            from_subject: transition.fromSubject,
            to_subject: transition.toSubject,
            activity_type: transition.activityType,
            title: transition.title,
            instructions: transition.instructions,
          })
        }
      }
    }

    // Update lesson plan status
    await supabase
      .from('lesson_plans')
      .update({ status: 'published' })
      .eq('id', lessonPlan.id)

    return NextResponse.json({
      success: true,
      lessonPlanId: lessonPlan.id,
      usage: response.usage,
      remainingGenerations: limitCheck.message,
    })
  } catch (error) {
    console.error('Error in week-plan API:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}