// app/api/activities/route.ts

export const maxDuration = 60

import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

import { createClient } from '@/lib/supabase/server'
import { requireActiveSubscription } from '@/lib/supabase/subscription'
import { parseRequestBody } from '@/lib/validation/request'

const POSTSchema = z.object({
  title: z.string().min(1).max(500),
  subject: z.string().min(1).max(200),
  duration: z.string().min(1).max(100),
  activity_type: z.string().min(1).max(100),
  instructions: z.string().min(1).max(20_000),
  materials: z.string().min(1).max(10_000),
  assessment: z.string().min(1).max(10_000),
  differentiation: z.string().min(1).max(10_000),
})

export async function GET() {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const subscriptionBlock = await requireActiveSubscription(supabase, user.id)
    if (subscriptionBlock) return subscriptionBlock

    const { data, error } = await supabase
      .from('activities')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching activities:', error)
      return NextResponse.json({ error: 'Failed to fetch activities' }, { status: 500 })
    }

    return NextResponse.json(data || [])
  } catch (error) {
    console.error('Activities GET error:', error)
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

    const { data: body, response: invalid } = await parseRequestBody(
      request,
      POSTSchema,
    )
    if (invalid) return invalid

    const {
      title,
      subject,
      duration,
      activity_type,
      instructions,
      materials,
      assessment,
      differentiation,
    } = body

    const { data, error } = await supabase
      .from('activities')
      .insert({
        user_id: user.id,
        title,
        subject,
        duration,
        activity_type,
        instructions,
        materials,
        assessment,
        differentiation,
      })
      .select()
      .single()

    if (error) {
      console.error('Error creating activity:', error)
      return NextResponse.json({ error: 'Failed to create activity' }, { status: 500 })
    }

    return NextResponse.json(data)
  } catch (error) {
    console.error('Activities POST error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
