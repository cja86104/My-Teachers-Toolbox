import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import LessonPlanClient from './lesson-plan-client'

interface PageProps {
  params: {
    id: string
  }
}

export default async function LessonPlanPage({ params }: PageProps) {
  const supabase = await createClient()
  
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Fetch lesson plan with all related data
  const { data: lessonPlan, error: planError } = await supabase
    .from('lesson_plans')
    .select('*')
    .eq('id', params.id)
    .single()

  if (planError || !lessonPlan) {
    notFound()
  }

  // Check authorization
  if (lessonPlan.user_id !== user.id) {
    // TODO: Check if user is team member with access
    notFound()
  }

  // Fetch daily lessons
  const { data: dailyLessons, error: dailyError } = await supabase
    .from('daily_lessons')
    .select('*')
    .eq('lesson_plan_id', params.id)
    .order('day_of_week', { ascending: true })

  if (dailyError) {
    console.error('Error fetching daily lessons:', dailyError)
    notFound()
  }

  // Fetch subject lessons for each daily lesson
  const dailyLessonIds = dailyLessons?.map(dl => dl.id) || []
  const { data: subjectLessons, error: subjectError } = await supabase
    .from('subject_lessons')
    .select('*')
    .in('daily_lesson_id', dailyLessonIds)
    .order('created_at', { ascending: true })

  if (subjectError) {
    console.error('Error fetching subject lessons:', subjectError)
    notFound()
  }

  // Organize subject lessons by daily lesson
  const lessonsByDay = dailyLessons?.map(day => ({
    ...day,
    subjects: subjectLessons?.filter(s => s.daily_lesson_id === day.id) || []
  })) || []

  return (
    <LessonPlanClient 
      lessonPlan={lessonPlan}
      dailyLessons={lessonsByDay}
      userId={user.id}
    />
  )
}