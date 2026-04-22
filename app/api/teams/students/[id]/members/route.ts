import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { requireActiveSubscription } from '@/lib/supabase/subscription'
import { checkStudentAccess, checkStudentLeadAccess } from '@/lib/supabase/student-access'
import { createNotification, notifyTeamMembers } from '@/lib/notifications'
import { parseRequestBody } from '@/lib/validation/request'
import type { Json, TablesUpdate } from '@/lib/types/database'

const STUDENT_MEMBER_ROLES = [
  'lead_teacher',
  'co_teacher',
  'specialist',
  'interventionist',
  'therapist',
  'team_member',
] as const

const POSTSchema = z
  .object({
    user_id: z.string().uuid().max(100).optional(),
    email: z.string().trim().toLowerCase().email().max(320).optional(),
    role: z.enum(STUDENT_MEMBER_ROLES).optional(),
    specialty: z.string().trim().max(200).nullable().optional(),
  })
  .strict()

const PUTSchema = z
  .object({
    memberId: z.string().uuid().max(100),
    role: z.enum(STUDENT_MEMBER_ROLES).optional(),
    specialty: z.string().trim().max(200).nullable().optional(),
  })
  .strict()

const DeleteQuerySchema = z.object({
  memberId: z.string().uuid().max(100),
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

    const { data: members, error } = await adminClient
      .from('student_team_members')
      .select(`
        id,
        user_id,
        role,
        specialty,
        added_at
      `)
      .eq('student_id', id)
      .order('added_at', { ascending: true })

    if (error) {
      console.error('Error fetching members:', error)
      return NextResponse.json({ error: 'Failed to fetch team members' }, { status: 500 })
    }

    // Get user profiles for each member
    const memberIds = (members || []).map(m => m.user_id)

    const { data: profiles } = await adminClient
      .from('profiles')
      .select('id, full_name, email')
      .in('id', memberIds)

    const profileMap = new Map((profiles || []).map(p => [p.id, p]))

    const membersWithProfiles = (members || []).map(member => ({
      ...member,
      profile: profileMap.get(member.user_id) || null,
    }))

    return NextResponse.json(membersWithProfiles)
  } catch (error) {
    console.error('Members GET error:', error)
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

    // Verify lead/admin access to add members
    const hasLeadAccess = await checkStudentLeadAccess(id, user.id)
    if (!hasLeadAccess) {
      return NextResponse.json({ error: 'Only lead teachers can add team members' }, { status: 403 })
    }

    const { data: body, response: invalid } = await parseRequestBody(request, POSTSchema)
    if (invalid) return invalid
    const { user_id, email, role, specialty } = body

    if (!user_id && !email) {
      return NextResponse.json(
        { error: 'Either user_id or email is required' },
        { status: 400 }
      )
    }

    const adminClient = createAdminClient()

    let targetUserId = user_id

    // If email provided, look up user
    if (!targetUserId && email) {
      const { data: profile } = await adminClient
        .from('profiles')
        .select('id')
        .eq('email', email)
        .single()

      if (!profile) {
        return NextResponse.json(
          { error: 'User not found with that email' },
          { status: 404 }
        )
      }
      targetUserId = profile.id
    }

    // Check if user is already a member
    const { data: existingMember } = await adminClient
      .from('student_team_members')
      .select('id')
      .eq('student_id', id)
      .eq('user_id', targetUserId!)
      .single()

    if (existingMember) {
      return NextResponse.json(
        { error: 'User is already a team member' },
        { status: 400 }
      )
    }

    const { data: member, error } = await adminClient
      .from('student_team_members')
      .insert({
        student_id: id,
        user_id: targetUserId!,
        role: role || 'team_member',
        specialty,
        added_by: user.id,
      })
      .select()
      .single()

    if (error) {
      console.error('Error adding team member:', error)
      return NextResponse.json({ error: 'Failed to add team member' }, { status: 500 })
    }

    // Create activity log
    Promise.resolve(adminClient.from('team_activity').insert({
      student_id: id,
      user_id: user.id,
      activity_type: 'member_added',
      activity_data: {
        member_id: member.id,
        member_user_id: targetUserId,
        role,
      } as Json,
    })).then(() => {}).catch((err: unknown) => console.error('Error logging activity:', err))

    // Get student info for notification
    const { data: student } = await adminClient
      .from('students')
      .select('first_name, last_name')
      .eq('id', id)
      .single()

    const studentName = student ? `${student.first_name} ${student.last_name}` : 'a student'

    // Get adder's profile
    const { data: adderProfile } = await adminClient
      .from('profiles')
      .select('full_name')
      .eq('id', user.id)
      .single()

    const adderName = adderProfile?.full_name || 'A team member'

    // Notify the added user
    await createNotification({
      userId: targetUserId!,
      type: 'team_invite',
      title: 'Added to Student Team',
      message: `${adderName} added you to ${studentName}'s support team as ${role || 'team member'}.`,
      link: `/team/students/${id}`,
      metadata: { studentId: id, role },
    }).catch((err: unknown) => console.error('Error creating notification:', err))

    // Notify other team members
    await notifyTeamMembers(id, user.id, {
      type: 'team_join',
      title: 'New Team Member',
      message: `A new ${role || 'team member'} was added to ${studentName}'s support team.`,
      link: `/team/students/${id}`,
      metadata: { studentId: id, newMemberId: targetUserId },
    }).catch((err: unknown) => console.error('Error notifying team:', err))

    return NextResponse.json(member)
  } catch (error) {
    console.error('Members POST error:', error)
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

    // Verify lead/admin access
    const hasLeadAccess = await checkStudentLeadAccess(id, user.id)
    if (!hasLeadAccess) {
      return NextResponse.json({ error: 'Only lead teachers can update team members' }, { status: 403 })
    }

    const { data: body, response: invalid } = await parseRequestBody(request, PUTSchema)
    if (invalid) return invalid
    const { memberId, role, specialty } = body

    const adminClient = createAdminClient()

    const updates: TablesUpdate<'student_team_members'> = {}
    if (role) updates.role = role
    if (specialty !== undefined) updates.specialty = specialty

    const { data: member, error } = await adminClient
      .from('student_team_members')
      .update(updates)
      .eq('id', memberId)
      .select()
      .single()

    if (error) {
      console.error('Error updating team member:', error)
      return NextResponse.json({ error: 'Failed to update team member' }, { status: 500 })
    }

    return NextResponse.json(member)
  } catch (error) {
    console.error('Members PUT error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(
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

    const { searchParams } = new URL(request.url)
    const queryResult = DeleteQuerySchema.safeParse({
      memberId: searchParams.get('memberId'),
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
    const { memberId } = queryResult.data

    const adminClient = createAdminClient()

    // Get the member to check permissions
    const { data: member } = await adminClient
      .from('student_team_members')
      .select('user_id, role')
      .eq('id', memberId)
      .single()

    if (!member) {
      return NextResponse.json({ error: 'Member not found' }, { status: 404 })
    }

    // Users can remove themselves, or lead/admin can remove others
    const isSelf = member.user_id === user.id
    const hasLeadAccess = await checkStudentLeadAccess(id, user.id)

    if (!isSelf && !hasLeadAccess) {
      return NextResponse.json({ error: 'Not authorized to remove this member' }, { status: 403 })
    }

    // Prevent removing the last lead teacher
    if (member.role === 'lead_teacher') {
      const { count } = await adminClient
        .from('student_team_members')
        .select('*', { count: 'exact', head: true })
        .eq('student_id', id)
        .eq('role', 'lead_teacher')

      if (count && count <= 1) {
        return NextResponse.json(
          { error: 'Cannot remove the last lead teacher' },
          { status: 400 }
        )
      }
    }

    const { error } = await adminClient
      .from('student_team_members')
      .delete()
      .eq('id', memberId)

    if (error) {
      console.error('Error removing team member:', error)
      return NextResponse.json({ error: 'Failed to remove team member' }, { status: 500 })
    }

    // Log activity
    Promise.resolve(adminClient.from('team_activity').insert({
      student_id: id,
      user_id: user.id,
      activity_type: 'removed_team_member',
      activity_data: {
        member_id: memberId,
        removed_user_id: member.user_id,
      } as Json,
    })).then(() => {}).catch((err: unknown) => console.error('Error logging activity:', err))

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Members DELETE error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
