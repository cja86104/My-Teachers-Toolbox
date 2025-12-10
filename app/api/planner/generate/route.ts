import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { generateWithClaude } from '@/lib/anthropic/client'
import { buildWeekPlannerPrompt } from '@/lib/anthropic/prompts'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    
    // Get authenticated user
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Parse request body
    const body = await request.json()
    const { week_start_date, grade_level, subjects } = body

    // Validation
    if (!week_start_date || !grade_level || !subjects || subjects.length === 0) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Check rate limit
    const { count } = await supabase
      .from('lesson_plans')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .gte('created_at', new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString())

    const { data: profile } = await supabase
      .from('profiles')
      .select('subscription_status')
      .eq('id', user.id)
      .single()

    const isFree = !profile?.subscription_status || profile.subscription_status === 'free'
    
    if (isFree && (count || 0) >= 5) {
      return NextResponse.json(
        { error: 'Free tier limit reached (5 plans per month)' },
        { status: 403 }
      )
    }

    // Build the prompt
    const prompt = buildWeekPlannerPrompt({
      grade_level,
      week_start_date,
      subjects,
    })

    console.log('Generating lesson plan with Claude API...')

    // Call Claude API
    const response = await generateWithClaude(prompt, user.id)

    console.log('Claude API response received:', {
      inputTokens: response.usage.input_tokens,
      outputTokens: response.usage.output_tokens,
      cacheTokens: response.usage.cache_read_input_tokens,
    })

    // Parse the JSON response from Claude
    let lessonPlanData
    try {
      // Claude returns text, we need to extract the JSON
      const textContent = response.content.find((c: any) => c.type === 'text')?.text || ''
      lessonPlanData = JSON.parse(textContent)
    } catch (parseError) {
      console.error('Failed to parse Claude response:', parseError)
      return NextResponse.json(
        { error: 'Failed to parse AI response' },
        { status: 500 }
      )
    }

    console.log('Parsed lesson plan data, saving to database...')

    // Save to database - Start transaction
    // 1. Create lesson plan
    const { data: lessonPlan, error: lessonPlanError } = await supabase
      .from('lesson_plans')
      .insert({
        user_id: user.id,
        week_start_date,
        grade_level,
        status: 'draft',
      })
      .select()
      .single()

    if (lessonPlanError) {
      console.error('Error creating lesson plan:', lessonPlanError)
      return NextResponse.json(
        { error: 'Failed to save lesson plan' },
        { status: 500 }
      )
    }

    // 2. Save daily lessons
    const dailyLessonsPromises = lessonPlanData.days.map((day: any) =>
      supabase.from('daily_lessons').insert({
        lesson_plan_id: lessonPlan.id,
        day_of_week: day.day_of_week,
        date: day.date,
        morning_routine: day.morning_routine || null,
        closing_routine: day.closing_routine || null,
      }).select().single()
    )

    const dailyLessonsResults = await Promise.all(dailyLessonsPromises)
    
    // Check for errors
    const dailyError = dailyLessonsResults.find(r => r.error)
    if (dailyError) {
      console.error('Error creating daily lessons:', dailyError.error)
      // Clean up - delete the lesson plan
      await supabase.from('lesson_plans').delete().eq('id', lessonPlan.id)
      return NextResponse.json(
        { error: 'Failed to save daily lessons' },
        { status: 500 }
      )
    }

    const dailyLessons = dailyLessonsResults.map(r => r.data!)

    // 3. Save subject lessons for each day
    const subjectLessonsPromises: Promise<any>[] = []
    
    lessonPlanData.days.forEach((day: any, dayIndex: number) => {
      day.subjects.forEach((subject: any) => {
        subjectLessonsPromises.push(
          supabase.from('subject_lessons').insert({
            daily_lesson_id: dailyLessons[dayIndex].id,
            subject: subject.subject,
            duration_minutes: subject.duration_minutes,
            standards: subject.standards || null,
            objectives: subject.objectives || [],
            materials: subject.materials || [],
            lesson_flow: subject.lesson_flow || [],
            differentiation: subject.differentiation || null,
            assessment: subject.assessment || null,
            homework: subject.homework || null,
            notes: subject.notes || null,
          })
        )
      })
    })

    await Promise.all(subjectLessonsPromises)

    console.log('Lesson plan saved successfully:', lessonPlan.id)

    return NextResponse.json({
      success: true,
      lesson_plan_id: lessonPlan.id,
      usage: response.usage,
    })
  } catch (error) {
    console.error('Generation error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    )
  }
}