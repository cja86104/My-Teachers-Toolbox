import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { requireActiveSubscription } from '@/lib/supabase/subscription'
import type { TablesUpdate } from '@/lib/types/database'

export async function PATCH(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    const subscriptionBlock = await requireActiveSubscription(supabase, user.id)
    if (subscriptionBlock) return subscriptionBlock

    const body = await request.json()
    const { subjectId, field, value } = body

    if (!subjectId || !field) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Validate field name to prevent arbitrary updates
    const allowedFields = [
      'objectives',
      'materials',
      'lesson_flow',
      'differentiation',
      'assessment',
      'homework',
      'notes',
      'standards'
    ]

    if (!allowedFields.includes(field)) {
      return NextResponse.json({ error: 'Invalid field name' }, { status: 400 })
    }

    // Verify ownership: subject_lessons → daily_lessons → lesson_plans.user_id
    // must match the authenticated user. Without this check any authenticated
    // user could patch any subject_lesson row by guessing its UUID (IDOR).
    const { data: ownerCheck, error: ownerError } = await supabase
      .from('subject_lessons')
      .select('daily_lessons!inner(lesson_plans!inner(user_id))')
      .eq('id', subjectId)
      .single()

    if (ownerError || !ownerCheck) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }

    const dailyLesson = ownerCheck.daily_lessons as unknown as
      | { lesson_plans: { user_id: string } | { user_id: string }[] }
      | { lesson_plans: { user_id: string } | { user_id: string }[] }[]
    const dl = Array.isArray(dailyLesson) ? dailyLesson[0] : dailyLesson
    const lp = Array.isArray(dl?.lesson_plans) ? dl.lesson_plans[0] : dl?.lesson_plans
    if ((lp as { user_id: string } | undefined)?.user_id !== user.id) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }

    // Parse value if it's a JSON string for array/object fields
    let parsedValue = value
    if (['objectives', 'materials', 'standards', 'lesson_flow', 'differentiation'].includes(field)) {
      if (typeof value === 'string') {
        try {
          parsedValue = JSON.parse(value)
        } catch {
          // If it's a simple string that should be an array, wrap it
          if (['objectives', 'materials', 'standards'].includes(field)) {
            parsedValue = value.split('\n').filter((line: string) => line.trim())
          }
        }
      }
    }

    // Build a properly-typed update object. The `field` has already been
    // validated against the allowedFields whitelist above, but TypeScript
    // cannot narrow a computed-property key from a plain string. The switch
    // makes each assignment individually type-checked against the actual
    // column type on subject_lessons.
    const updates: TablesUpdate<'subject_lessons'> = {
      updated_at: new Date().toISOString(),
    }
    switch (field) {
      case 'objectives':
        updates.objectives = parsedValue
        break
      case 'materials':
        updates.materials = parsedValue
        break
      case 'lesson_flow':
        updates.lesson_flow = parsedValue
        break
      case 'differentiation':
        updates.differentiation = parsedValue
        break
      case 'assessment':
        updates.assessment = parsedValue
        break
      case 'homework':
        updates.homework = parsedValue
        break
      case 'notes':
        updates.notes = parsedValue
        break
      case 'standards':
        updates.standards = parsedValue
        break
      default:
        // Unreachable — field was whitelisted above. Guard here anyway so
        // any future drift between the whitelist and this switch is loud.
        return NextResponse.json({ error: 'Invalid field name' }, { status: 400 })
    }

    // Update the subject lesson
    const { error } = await supabase
      .from('subject_lessons')
      .update(updates)
      .eq('id', subjectId)

    if (error) {
      console.error('Error updating section:', error)
      return NextResponse.json({ error: 'Failed to update section' }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Section update error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
