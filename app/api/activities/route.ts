// app/api/activities/route.ts

export const maxDuration = 60

import { NextRequest, NextResponse } from 'next/server'

import { createClient } from '@/lib/supabase/server'
import { requireActiveSubscription } from '@/lib/supabase/subscription'
import { parseRequestBody } from '@/lib/validation/request'
import { ActivitySchema } from '@/lib/validation/activity'

// The identical bounds this route has always enforced, now read from the one
// definition /api/activities/generate also validates against. They were two
// independent copies, and a generation that satisfied one could fail the
// other — which is what surfaced as "Failed to save activity" on a card that
// looked perfectly fine on screen.
const POSTSchema = ActivitySchema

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
