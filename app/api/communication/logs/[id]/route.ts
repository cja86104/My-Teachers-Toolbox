import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { requireActiveSubscription } from '@/lib/supabase/subscription'
import { parseRequestBody } from '@/lib/validation/request'

const PUTSchema = z
  .object({
    student_name: z.string().trim().min(1).max(200).optional(),
    parent_name: z.string().trim().max(200).nullable().optional(),
    date: z.string().trim().max(50).optional(),
    type: z.enum(['email', 'phone', 'in_person', 'conference', 'note']).optional(),
    subject: z.string().trim().min(1).max(500).optional(),
    notes: z.string().trim().max(10_000).nullable().optional(),
    follow_up_needed: z.boolean().optional(),
    follow_up_date: z.string().trim().max(50).nullable().optional(),
  })
  .strict()

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const subscriptionBlock = await requireActiveSubscription(supabase, user.id)
    if (subscriptionBlock) return subscriptionBlock

    const { id } = await params

    const { data: body, response: invalid } = await parseRequestBody(request, PUTSchema)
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

    // Verify ownership
    const { data: existing } = await supabase
      .from('communication_logs')
      .select('id')
      .eq('id', id)
      .eq('user_id', user.id)
      .single()

    if (!existing) {
      return NextResponse.json({ error: 'Log not found' }, { status: 404 })
    }

    const { data, error } = await supabase
      .from('communication_logs')
      .update({
        student_name,
        parent_name,
        date,
        type,
        subject,
        notes,
        follow_up_needed,
        follow_up_date,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .eq('user_id', user.id)
      .select()
      .single()

    if (error) {
      console.error('Error updating log:', error)
      return NextResponse.json({ error: 'Failed to update log' }, { status: 500 })
    }

    return NextResponse.json({ log: data })
  } catch (error) {
    console.error('Communication log update error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const subscriptionBlock = await requireActiveSubscription(supabase, user.id)
    if (subscriptionBlock) return subscriptionBlock

    const { id } = await params

    const { error } = await supabase
      .from('communication_logs')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id)

    if (error) {
      console.error('Error deleting log:', error)
      return NextResponse.json({ error: 'Failed to delete log' }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Communication log delete error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
