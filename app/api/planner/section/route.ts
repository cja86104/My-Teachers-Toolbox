import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function PATCH(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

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

    // Update the subject lesson
    const { error } = await supabase
      .from('subject_lessons')
      .update({
        [field]: parsedValue,
        updated_at: new Date().toISOString(),
      })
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
