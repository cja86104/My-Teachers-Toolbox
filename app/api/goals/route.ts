import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { requireActiveSubscription } from '@/lib/supabase/subscription'
import { parseRequestBody } from '@/lib/validation/request'
import type { TablesUpdate } from '@/lib/types/database'

const POSTSchema = z
  .object({
    title: z.string().trim().min(3).max(500),
    description: z.string().trim().max(5_000).nullable().optional(),
    // Accepts ISO date or datetime string; validated to a sane length.
    targetDate: z.string().trim().max(50).nullable().optional(),
  })
  .strict()

const PATCHSchema = z
  .object({
    id: z.string().uuid().max(100),
    title: z.string().trim().min(3).max(500).optional(),
    description: z.string().trim().max(5_000).nullable().optional(),
    // No UI allowlist found for teacher_goals status at the time of this pass;
    // bounded as a string. Consider tightening to z.enum(...) if an
    // allowlist is defined later.
    status: z.string().trim().min(1).max(50).optional(),
    // Accepts ISO date or datetime string; validated to a sane length.
    targetDate: z.string().trim().max(50).nullable().optional(),
  })
  .strict()

const DeleteQuerySchema = z.object({
  id: z.string().uuid().max(100),
})

// GET - Fetch user's goals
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
    const status = searchParams.get('status')

    const adminClient = createAdminClient()
    let query = adminClient
      .from('teacher_goals')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (status) {
      query = query.eq('status', status)
    }

    const { data: goals, error } = await query

    if (error) {
      console.error('Failed to fetch goals:', error)
      return NextResponse.json({ error: 'Failed to fetch goals' }, { status: 500 })
    }

    return NextResponse.json({ goals: goals || [] })
  } catch (error) {
    console.error('Goals GET error:', error)
    return NextResponse.json({ error: 'Failed to fetch goals' }, { status: 500 })
  }
}

// POST - Create a new goal
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    const subscriptionBlock = await requireActiveSubscription(supabase, user.id)
    if (subscriptionBlock) return subscriptionBlock

    // Professional-tier feature. requireActiveSubscription above already
    // validates the status (active / trialing / legacy past_due grace);
    // here we only need to check the tier.
    const { data: profile } = await supabase
      .from('profiles')
      .select('subscription_tier')
      .eq('id', user.id)
      .single()

    if (profile?.subscription_tier !== 'professional') {
      return NextResponse.json(
        { error: 'Professional subscription required' },
        { status: 403 }
      )
    }

    const { data: body, response: invalid } = await parseRequestBody(request, POSTSchema)
    if (invalid) return invalid
    const { title, description, targetDate } = body

    const adminClient = createAdminClient()
    const { data: goal, error } = await adminClient
      .from('teacher_goals')
      .insert({
        user_id: user.id,
        title: title.trim(),
        description: description?.trim() || null,
        target_date: targetDate || null,
        status: 'active',
      })
      .select()
      .single()

    if (error) {
      console.error('Failed to create goal:', error)
      return NextResponse.json({ error: 'Failed to create goal' }, { status: 500 })
    }

    return NextResponse.json({ goal })
  } catch (error) {
    console.error('Goals POST error:', error)
    return NextResponse.json({ error: 'Failed to create goal' }, { status: 500 })
  }
}

// PATCH - Update a goal
export async function PATCH(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    const subscriptionBlock = await requireActiveSubscription(supabase, user.id)
    if (subscriptionBlock) return subscriptionBlock

    const { data: body, response: invalid } = await parseRequestBody(request, PATCHSchema)
    if (invalid) return invalid
    const { id, title, description, status, targetDate } = body

    const adminClient = createAdminClient()

    // Verify ownership
    const { data: existing } = await adminClient
      .from('teacher_goals')
      .select('id')
      .eq('id', id)
      .eq('user_id', user.id)
      .single()

    if (!existing) {
      return NextResponse.json({ error: 'Goal not found' }, { status: 404 })
    }

    const updates: TablesUpdate<'teacher_goals'> = { updated_at: new Date().toISOString() }
    if (title !== undefined) updates.title = title.trim()
    if (description !== undefined) updates.description = description?.trim() || null
    if (status !== undefined) updates.status = status
    if (targetDate !== undefined) updates.target_date = targetDate || null

    const { data: goal, error } = await adminClient
      .from('teacher_goals')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) {
      console.error('Failed to update goal:', error)
      return NextResponse.json({ error: 'Failed to update goal' }, { status: 500 })
    }

    return NextResponse.json({ goal })
  } catch (error) {
    console.error('Goals PATCH error:', error)
    return NextResponse.json({ error: 'Failed to update goal' }, { status: 500 })
  }
}

// DELETE - Delete a goal
export async function DELETE(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    const subscriptionBlock = await requireActiveSubscription(supabase, user.id)
    if (subscriptionBlock) return subscriptionBlock

    const { searchParams } = new URL(request.url)
    const queryResult = DeleteQuerySchema.safeParse({ id: searchParams.get('id') })
    if (!queryResult.success) {
      return NextResponse.json(
        {
          error: 'Invalid query parameters',
          details: queryResult.error.flatten().fieldErrors,
        },
        { status: 400 }
      )
    }
    const { id } = queryResult.data

    const adminClient = createAdminClient()

    // Verify ownership and delete
    const { error } = await adminClient
      .from('teacher_goals')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id)

    if (error) {
      console.error('Failed to delete goal:', error)
      return NextResponse.json({ error: 'Failed to delete goal' }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Goals DELETE error:', error)
    return NextResponse.json({ error: 'Failed to delete goal' }, { status: 500 })
  }
}
