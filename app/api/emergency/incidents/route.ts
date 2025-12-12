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
      .from('incidents')
      .select('*')
      .eq('user_id', user.id)
      .order('date', { ascending: false })
      .order('time', { ascending: false })

    if (error) {
      console.error('Error fetching incidents:', error)
      return NextResponse.json({ error: 'Failed to fetch incidents' }, { status: 500 })
    }

    return NextResponse.json(data || [])
  } catch (error) {
    console.error('Incidents GET error:', error)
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
    const {
      student_name,
      incident_type,
      date,
      time,
      location,
      description,
      action_taken,
      witnesses,
      parent_contacted,
      follow_up_needed
    } = body

    if (!student_name || !incident_type || !date || !time || !description) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const { data, error } = await supabase
      .from('incidents')
      .insert({
        user_id: user.id,
        student_name,
        incident_type,
        date,
        time,
        location,
        description,
        action_taken,
        witnesses,
        parent_contacted,
        follow_up_needed,
      })
      .select()
      .single()

    if (error) {
      console.error('Error creating incident:', error)
      return NextResponse.json({ error: 'Failed to create incident' }, { status: 500 })
    }

    return NextResponse.json(data)
  } catch (error) {
    console.error('Incidents POST error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}