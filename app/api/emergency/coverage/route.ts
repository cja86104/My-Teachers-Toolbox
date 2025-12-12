import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET() {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { data, error } = await supabase
      .from('coverage_assignments')
      .select('*')
      .eq('user_id', user.id)
      .order('date', { ascending: false })

    if (error) {
      console.error('Error fetching coverage assignments:', error)
      return NextResponse.json({ error: 'Failed to fetch assignments' }, { status: 500 })
    }

    return NextResponse.json(data || [])
  } catch (error) {
    console.error('Coverage GET error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { date, time, covering_teacher, absent_teacher, room, period, notes } = body

    if (!covering_teacher || !absent_teacher || !date) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const { data, error } = await supabase
      .from('coverage_assignments')
      .insert({
        user_id: user.id,
        date,
        time,
        covering_teacher,
        absent_teacher,
        room,
        period,
        notes,
      })
      .select()
      .single()

    if (error) {
      console.error('Error creating coverage assignment:', error)
      return NextResponse.json({ error: 'Failed to create assignment' }, { status: 500 })
    }

    return NextResponse.json(data)
  } catch (error) {
    console.error('Coverage POST error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}