'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function getLessonPlans(userId: string) {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('lesson_plans')
    .select('*')
    .eq('user_id', userId)
    .order('week_start_date', { ascending: false })

  if (error) {
    console.error('Error fetching lesson plans:', error)
    return []
  }

  return data
}

export async function getLessonPlanById(planId: string) {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('lesson_plans')
    .select(`
      *,
      daily_lessons (
        *,
        subject_lessons (*),
        bell_ringers (*),
        morning_circle_activities (*),
        closing_circle_activities (*),
        brain_breaks (*),
        transition_activities (*)
      )
    `)
    .eq('id', planId)
    .single()

  if (error) {
    console.error('Error fetching lesson plan:', error)
    return null
  }

  return data
}

export async function createLessonPlan(data: {
  userId: string
  weekStartDate: string
  gradeLevel: string
}) {
  const supabase = await createClient()
  
  const { data: lessonPlan, error } = await supabase
    .from('lesson_plans')
    .insert({
      user_id: data.userId,
      week_start_date: data.weekStartDate,
      grade_level: data.gradeLevel,
      status: 'draft',
    })
    .select()
    .single()

  if (error) {
    console.error('Error creating lesson plan:', error)
    throw new Error('Failed to create lesson plan')
  }

  revalidatePath('/dashboard')
  revalidatePath('/week-planner')
  
  return lessonPlan
}

export async function deleteLessonPlan(planId: string) {
  const supabase = await createClient()
  
  const { error } = await supabase
    .from('lesson_plans')
    .delete()
    .eq('id', planId)

  if (error) {
    console.error('Error deleting lesson plan:', error)
    throw new Error('Failed to delete lesson plan')
  }

  revalidatePath('/dashboard')
  revalidatePath('/week-planner')
}

export async function getRecentLessonPlans(userId: string, limit = 5) {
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