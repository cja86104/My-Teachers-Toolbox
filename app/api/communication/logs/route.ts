import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { requireActiveSubscription } from '@/lib/supabase/subscription'
import { parseRequestBody } from '@/lib/validation/request'

const POSTSchema = z
  .object({
    student_name: z.string().trim().min(1).max(200),
    parent_name: z.string().trim().max(200).nullable().optional(),
    date: z.string().trim().max(50).optional(),
    type: z.enum(['email', 'phone', 'in_person', 'conference', 'note']).optional(),
    subject: z.string().trim().min(1).max(500),
    notes: z.string().trim().max(10_000).nullable().optional(),
    follow_up_needed: z.boolean().optional(),
    follow_up_date: z.string().trim().max(50).nullable().optional(),
  })
  .strict()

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

    const { data: body, response: invalid } = await parseRequestBody(request, POSTSchema)
    if (invalid) return invalid
    const {
      student_name,
      parent_name,
      date,
      type,
      subject,
      notes,
      follow_up_needed,
      follow_up_date,
    } = body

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
