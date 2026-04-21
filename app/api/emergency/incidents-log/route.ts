import { createClient } from '@/lib/supabase/server'
import { requireActiveSubscription } from '@/lib/supabase/subscription'
import { NextRequest, NextResponse } from 'next/server'

// GET - List all incidents for the user
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const subscriptionBlock = await requireActiveSubscription(supabase, user.id)
    if (subscriptionBlock) return subscriptionBlock

    const { data, error } = await supabase
      .from('incidents')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching incidents:', error)
      return NextResponse.json([], { status: 200 })
    }

    return NextResponse.json(data || [])
  } catch (error) {
    console.error('Incidents GET error:', error)
    return NextResponse.json([], { status: 200 })
  }
}

// POST - Create a new incident
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const subscriptionBlock = await requireActiveSubscription(supabase, user.id)
    if (subscriptionBlock) return subscriptionBlock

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
      follow_up_needed,
    } = body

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
