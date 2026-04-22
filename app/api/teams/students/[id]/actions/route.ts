import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { requireActiveSubscription } from '@/lib/supabase/subscription'
import { checkStudentAccess } from '@/lib/supabase/student-access'
import { createNotification } from '@/lib/notifications'
import { parseRequestBody } from '@/lib/validation/request'
import type { Json, TablesUpdate } from '@/lib/types/database'

// No UI allowlist found for student_actions.priority / status at the time of
// this pass; bounded as strings. Consider tightening to z.enum(...) if an
// allowlist is defined later.
const POSTSchema = z
  .object({
    title: z.string().trim().min(1).max(500),
    description: z.string().trim().max(10_000).nullable().optional(),
    assigned_to: z.string().uuid().max(100).nullable().optional(),
    due_date: z.string().trim().max(50).nullable().optional(),
    priority: z.string().trim().min(1).max(50).optional(),
  })
  .strict()

const PUTSchema = z
  .object({
    actionId: z.string().uuid().max(100),
    status: z.string().trim().min(1).max(50).optional(),
    title: z.string().trim().min(1).max(500).optional(),
    description: z.string().trim().max(10_000).nullable().optional(),
    assigned_to: z.string().uuid().max(100).nullable().optional(),
    due_date: z.string().trim().max(50).nullable().optional(),
    priority: z.string().trim().min(1).max(50).optional(),
  })
  .strict()

const DeleteQuerySchema = z.object({
  actionId: z.string().uuid().max(100),
})

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const subscriptionBlock = await requireActiveSubscription(supabase, user.id)
    if (subscriptionBlock) return subscriptionBlock

    // Verify access
    const hasAccess = await checkStudentAccess(id, user.id)
    if (!hasAccess) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 })
    }

    const adminClient = createAdminClient()

    const { data: actions, error } = await adminClient
      .from('student_actions')
      .select('*')
      .eq('student_id', id)
      .order('due_date', { ascending: true, nullsFirst: false })

    if (error) {
      console.error('Error fetching actions:', error)
      return NextResponse.json({ error: 'Failed to fetch actions' }, { status: 500 })
    }

    return NextResponse.json(actions || [])
  } catch (error) {
    console.error('Actions GET error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const subscriptionBlock = await requireActiveSubscription(supabase, user.id)
    if (subscriptionBlock) return subscriptionBlock

    // Verify access
    const hasAccess = await checkStudentAccess(id, user.id)
    if (!hasAccess) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 })
    }

    const { data: body, response: invalid } = await parseRequestBody(request, POSTSchema)
    if (invalid) return invalid
    const { title, description, assigned_to, due_date, priority } = body

    const adminClient = createAdminClient()

    const { data: action, error } = await adminClient
      .from('student_actions')
      .insert({
        student_id: id,
        created_by: user.id,
        assigned_to: assigned_to || user.id,
        title,
        description,
        due_date,
        priority: priority || 'normal',
        status: 'pending',
      })
      .select()
      .single()

    if (error) {
      console.error('Error creating action:', error)
      return NextResponse.json({ error: 'Failed to create action' }, { status: 500 })
    }

    // Create activity log
    Promise.resolve(adminClient.from('team_activity').insert({
      student_id: id,
      user_id: user.id,
      activity_type: 'action_created',
      activity_data: {
        action_id: action.id,
        action_title: title,
        assigned_to: assigned_to || user.id,
      },
    })).then(() => {}).catch((err: unknown) => console.error('Error logging activity:', err))

    // Notify assignee if different from creator
    const assigneeId = assigned_to || user.id
    if (assigneeId !== user.id) {
      // Get student info for notification
      const { data: student } = await adminClient
        .from('students')
        .select('first_name, last_name')
        .eq('id', id)
        .single()

      const studentName = student ? `${student.first_name} ${student.last_name}` : 'a student'

      // Get creator's profile
      const { data: creatorProfile } = await adminClient
        .from('profiles')
        .select('full_name')
        .eq('id', user.id)
        .single()

      const creatorName = creatorProfile?.full_name || 'A team member'

      await createNotification({
        userId: assigneeId,
        type: 'action_assigned',
        title: 'New Action Item Assigned',
        message: `${creatorName} assigned you an action for ${studentName}: "${title}"`,
        link: `/team/students/${id}`,
        metadata: { studentId: id, actionId: action.id },
      }).catch((err: unknown) => console.error('Error creating notification:', err))
    }

    return NextResponse.json(action)
  } catch (error) {
    console.error('Actions POST error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const subscriptionBlock = await requireActiveSubscription(supabase, user.id)
    if (subscriptionBlock) return subscriptionBlock

    const { data: body, response: invalid } = await parseRequestBody(request, PUTSchema)
    if (invalid) return invalid
    const { actionId, status, title, description, assigned_to, due_date, priority } = body

    const adminClient = createAdminClient()

    // Verify user can update (creator or assignee)
    const { data: action } = await adminClient
      .from('student_actions')
      .select('created_by, assigned_to')
      .eq('id', actionId)
      .single()

    if (!action || (action.created_by !== user.id && action.assigned_to !== user.id)) {
      return NextResponse.json({ error: 'Not authorized to update this action' }, { status: 403 })
    }

    const updates: TablesUpdate<'student_actions'> = {}
    if (status) {
      updates.status = status
      if (status === 'completed') {
        updates.completed_at = new Date().toISOString()
      }
    }
    if (title) updates.title = title
    if (description !== undefined) updates.description = description
    if (assigned_to) updates.assigned_to = assigned_to
    if (due_date !== undefined) updates.due_date = due_date
    if (priority) updates.priority = priority

    const { data: updatedAction, error } = await adminClient
      .from('student_actions')
      .update(updates)
      .eq('id', actionId)
      .select()
      .single()

    if (error) {
      console.error('Error updating action:', error)
      return NextResponse.json({ error: 'Failed to update action' }, { status: 500 })
    }

    // Log activity
    Promise.resolve(adminClient.from('team_activity').insert({
      student_id: id,
      user_id: user.id,
      activity_type: 'updated_action',
      activity_data: {
        action_id: actionId,
        changes: updates,
      } as Json,
    })).then(() => {}).catch((err: unknown) => console.error('Error logging activity:', err))

    return NextResponse.json(updatedAction)
  } catch (error) {
    console.error('Actions PUT error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    void id
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const subscriptionBlock = await requireActiveSubscription(supabase, user.id)
    if (subscriptionBlock) return subscriptionBlock

    const { searchParams } = new URL(request.url)
    const queryResult = DeleteQuerySchema.safeParse({
      actionId: searchParams.get('actionId'),
    })
    if (!queryResult.success) {
      return NextResponse.json(
        {
          error: 'Invalid query parameters',
          details: queryResult.error.flatten().fieldErrors,
        },
        { status: 400 }
      )
    }
    const { actionId } = queryResult.data

    const adminClient = createAdminClient()

    // Verify user created this action
    const { data: action } = await adminClient
      .from('student_actions')
      .select('created_by')
      .eq('id', actionId)
      .single()

    if (!action || action.created_by !== user.id) {
      return NextResponse.json({ error: 'Not authorized to delete this action' }, { status: 403 })
    }

    const { error } = await adminClient
      .from('student_actions')
      .delete()
      .eq('id', actionId)

    if (error) {
      console.error('Error deleting action:', error)
      return NextResponse.json({ error: 'Failed to delete action' }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Actions DELETE error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
