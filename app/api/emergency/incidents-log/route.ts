import { createClient } from '@/lib/supabase/server'
import { requireActiveSubscription } from '@/lib/supabase/subscription'
import { parseRequestBody } from '@/lib/validation/request'
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

const POSTSchema = z
  .object({
    student_name: z.string().trim().min(1).max(200),
    incident_type: z.enum([
      'injury',
      'illness',
      'behavior',
      'nurse_visit',
      'other',
    ]),
    date: z.string().trim().min(1).max(50),
    time: z.string().trim().min(1).max(50),
    location: z.string().trim().max(500).nullable().optional(),
    description: z.string().trim().min(1).max(10_000),
    action_taken: z.string().trim().max(10_000).nullable().optional(),
    witnesses: z.string().trim().max(2_000).nullable().optional(),
    parent_contacted: z.boolean().nullable().optional(),
    follow_up_needed: z.boolean().nullable().optional(),
  })
  .strict()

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

    const { data: body, response: invalid } = await parseRequestBody(request, POSTSchema)
    if (invalid) return invalid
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
