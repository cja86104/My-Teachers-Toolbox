import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { requireActiveSubscription } from '@/lib/supabase/subscription'
import { parseRequestBody } from '@/lib/validation/request'

const POSTSchema = z
  .object({
    comment: z.string().trim().min(1).max(10_000),
  })
  .strict()

// Shape of a row from the grade_team_members → profiles join below. The
// generated Supabase types model the `profiles:user_id` join as an array on
// some versions of the client, so we narrow via `unknown` to the actual
// single-profile shape we rely on at runtime.
type TeamMemberWithProfile = {
  user_id: string
  profiles: {
    id: string
    full_name: string | null
    email: string
  } | null
}

// Helper to extract @mentions from comment text
function extractMentions(text: string, teamMembers: { id: string; name: string }[]): string[] {
  const mentionRegex = /@(\w+(?:\s+\w+)?)/g
  const mentions: string[] = []
  let match

  while ((match = mentionRegex.exec(text)) !== null) {
    const mentionedName = match[1].toLowerCase()

    // Find matching team member
    const member = teamMembers.find(m => {
      const memberName = m.name.toLowerCase()
      return memberName === mentionedName ||
             memberName.startsWith(mentionedName) ||
             memberName.split(' ')[0] === mentionedName
    })

    if (member && !mentions.includes(member.id)) {
      mentions.push(member.id)
    }
  }

  return mentions
}

// POST - Add a comment
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; resourceId: string }> }
) {
  try {
    const { id: teamId, resourceId } = await params
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const subscriptionBlock = await requireActiveSubscription(supabase, user.id)
    if (subscriptionBlock) return subscriptionBlock

    const { data: body, response: invalid } = await parseRequestBody(request, POSTSchema)
    if (invalid) return invalid
    const { comment } = body

    const adminClient = createAdminClient()

    // Verify user is a member of this team
    const { data: membership } = await adminClient
      .from('grade_team_members')
      .select('id')
      .eq('team_id', teamId)
      .eq('user_id', user.id)
      .single()

    if (!membership) {
      return NextResponse.json({ error: 'Not a member of this team' }, { status: 403 })
    }

    // Verify resource exists in this team
    const { data: resource } = await adminClient
      .from('shared_resources')
      .select('id, title, shared_by')
      .eq('id', resourceId)
      .eq('team_id', teamId)
      .single()

    if (!resource) {
      return NextResponse.json({ error: 'Resource not found' }, { status: 404 })
    }

    // Get team members for mention resolution
    const { data: teamMembers } = await adminClient
      .from('grade_team_members')
      .select(`
        user_id,
        profiles:user_id (
          id,
          full_name,
          email
        )
      `)
      .eq('team_id', teamId)

    const teamMembersTyped = (teamMembers ?? []) as unknown as TeamMemberWithProfile[]
    const membersList = teamMembersTyped.map((m) => ({
      id: m.user_id,
      name: m.profiles?.full_name || m.profiles?.email || '',
    }))

    // Extract mentions from comment
    const mentionedUserIds = extractMentions(comment, membersList)

    // Get user profile for activity logging
    const { data: userProfile } = await adminClient
      .from('profiles')
      .select('full_name')
      .eq('id', user.id)
      .single()

    const userName = userProfile?.full_name || 'Someone'

    // Create the comment
    const { data: newComment, error: commentError } = await adminClient
      .from('resource_comments')
      .insert({
        resource_id: resourceId,
        user_id: user.id,
        comment: comment.trim(),
        mentions: mentionedUserIds,
      })
      .select(`
        id,
        comment,
        mentions,
        created_at,
        edited_at,
        user_id,
        profiles:user_id (
          id,
          full_name,
          email
        )
      `)
      .single()

    if (commentError) {
      console.error('Error creating comment:', commentError)
      return NextResponse.json({ error: 'Failed to create comment' }, { status: 500 })
    }

    // Log activity
    await adminClient.from('team_activity').insert({
      team_id: teamId,
      user_id: user.id,
      activity_type: 'comment_added',
      activity_data: {
        resource_id: resourceId,
        resource_title: resource.title,
        comment_id: newComment.id,
        comment_preview: comment.substring(0, 100),
      },
    })

    // Create notification for resource owner (if not self)
    if (resource.shared_by !== user.id) {
      await adminClient.from('notifications').insert({
        user_id: resource.shared_by,
        type: 'comment_added',
        title: 'New Comment',
        message: `${userName} commented on your resource "${resource.title}"`,
        link: `/team/grade/${teamId}/resources/${resourceId}`,
        metadata: {
          resource_id: resourceId,
          comment_id: newComment.id,
          commenter_id: user.id,
          commenter_name: userName,
        },
      })
    }

    // Create notifications for mentioned users
    for (const mentionedUserId of mentionedUserIds) {
      // Don't notify self or resource owner (they already got notified)
      if (mentionedUserId === user.id || mentionedUserId === resource.shared_by) {
        continue
      }

      await adminClient.from('notifications').insert({
        user_id: mentionedUserId,
        type: 'mention',
        title: 'You were mentioned',
        message: `${userName} mentioned you in a comment on "${resource.title}"`,
        link: `/team/grade/${teamId}/resources/${resourceId}`,
        metadata: {
          resource_id: resourceId,
          comment_id: newComment.id,
          mentioner_id: user.id,
          mentioner_name: userName,
        },
      })
    }

    return NextResponse.json(newComment)
  } catch (error) {
    console.error('Comment POST error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// GET - Get all comments for a resource
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; resourceId: string }> }
) {
  try {
    const { id: teamId, resourceId } = await params
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const subscriptionBlock = await requireActiveSubscription(supabase, user.id)
    if (subscriptionBlock) return subscriptionBlock

    const adminClient = createAdminClient()

    // Verify user is a member of this team
    const { data: membership } = await adminClient
      .from('grade_team_members')
      .select('id')
      .eq('team_id', teamId)
      .eq('user_id', user.id)
      .single()

    if (!membership) {
      return NextResponse.json({ error: 'Not a member of this team' }, { status: 403 })
    }

    // Fetch comments
    const { data: comments, error } = await adminClient
      .from('resource_comments')
      .select(`
        id,
        comment,
        mentions,
        created_at,
        edited_at,
        user_id,
        profiles:user_id (
          id,
          full_name,
          email
        )
      `)
      .eq('resource_id', resourceId)
      .order('created_at', { ascending: true })

    if (error) {
      console.error('Error fetching comments:', error)
      return NextResponse.json({ error: 'Failed to fetch comments' }, { status: 500 })
    }

    return NextResponse.json(comments || [])
  } catch (error) {
    console.error('Comments GET error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
