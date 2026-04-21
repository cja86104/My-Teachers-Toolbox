import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { requireActiveSubscription } from '@/lib/supabase/subscription'

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const subscriptionBlock = await requireActiveSubscription(supabase, user.id)
    if (subscriptionBlock) return subscriptionBlock

    const { searchParams } = new URL(request.url)
    const studentName = searchParams.get('student_name')
    const type = searchParams.get('type')

    let query = supabase
      .from('communication_logs')
      .select('*')
      .eq('user_id', user.id)
      .order('date', { ascending: false })

    if (studentName) {
      query = query.eq('student_name', studentName)
    }

    if (type) {
      query = query.eq('type', type)
    }

    const { data, error } = await query.limit(100)

    if (error) {
      console.error('Error fetching logs:', error)
      return NextResponse.json({ error: 'Failed to fetch logs' }, { status: 500 })
    }

    return NextResponse.json({ logs: data })
  } catch (error) {
    console.error('Communication logs error:', error)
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

    const subscriptionBlock = await requireActiveSubscription(supabase, user.id)
    if (subscriptionBlock) return subscriptionBlock

    const body = await request.json()
    const {
      student_name,
      parent_name, 
      date, 
      type, 
      subject, 
      notes, 
      follow_up_needed, 
      follow_up_date 
    } = body

    if (!student_name || !subject) {
      return NextResponse.json(
        { error: 'Student name and subject are required' }, 
        { status: 400 }
      )
    }

    const { data, error } = await supabase
      .from('communication_logs')
      .insert({
        user_id: user.id,
        student_name,
        parent_name,
        date: date || new Date().toISOString().split('T')[0],
        type: type || 'email',
        subject,
        notes: notes || '',
        follow_up_needed: follow_up_needed || false,
        follow_up_date: follow_up_date || null,
      })
      .select()
      .single()

    if (error) {
      console.error('Error creating log:', error)
      return NextResponse.json({ error: 'Failed to create log' }, { status: 500 })
    }

    return NextResponse.json({ log: data })
  } catch (error) {
    console.error('Communication log error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
