// lib/actions/get-lesson-plan.ts
'use server'

import { createClient } from '@/lib/supabase/server'

export async function getLessonPlanWithDetails(
  lessonPlanId: string,
  userId: string
) {
  const supabase = await createClient()

  // Fetch the lesson plan with all related data
  const { data: lessonPlan, error: planError } = await supabase
    .from('lesson_plans')
    .select(
      `
      *,
      daily_lessons (
        *,
        bell_ringers (*),
        morning_circle_activities (*),
        subject_lessons (*),
        brain_breaks (*),
        transition_activities (*),
        closing_circle_activities (*)
      )
    `
    )
    .eq('id', lessonPlanId)
    .eq('user_id', userId)
    .single()

  if (planError) {
    console.error('Error fetching lesson plan:', planError)
    return null
  }

  return lessonPlan
}

export async function getRecentLessonPlans(userId: string, limit: number = 5) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('lesson_plans')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit)

  if (error) {
    console.error('Error fetching recent lesson plans:', error)
    return []
  }

  return data
}