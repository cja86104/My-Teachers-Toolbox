import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { requireActiveSubscription } from '@/lib/supabase/subscription'
import { parseRequestBody } from '@/lib/validation/request'

const PATCHSchema = z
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

// DELETE - Delete a comment
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; resourceId: string; commentId: string }> }
) {
  try {
    const { id: teamId, resourceId, commentId } = await params
    void resourceId
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const subscriptionBlock = await requireActiveSubscription(supabase, user.id)
    if (subscriptionBlock) return subscriptionBlock

    const adminClient = createAdminClient()

    // Verify the comment exists and check permissions
    const { data: comment } = await adminClient
      .from('resource_comments')
      .select('user_id, resource_id')
      .eq('id', commentId)
      .single()

    if (!comment) {
      return NextResponse.json({ error: 'Comment not found' }, { status: 404 })
    }

    // Check if user is comment author or team owner
    const { data: membership } = await adminClient
      .from('grade_team_members')
      .select('role')
      .eq('team_id', teamId)
      .eq('user_id', user.id)
      .single()

    const canDelete = comment.user_id === user.id || membership?.role === 'owner'

    if (!canDelete) {
      return NextResponse.json({ error: 'Not authorized to delete this comment' }, { status: 403 })
    }

    // Delete the comment
    const { error: deleteError } = await adminClient
      .from('resource_comments')
      .delete()
      .eq('id', commentId)

    if (deleteError) {
      console.error('Error deleting comment:', deleteError)
      return NextResponse.json({ error: 'Failed to delete comment' }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Comment DELETE error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// PATCH - Edit a comment
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; resourceId: string; commentId: string }> }
) {
  try {
    const { id: teamId, resourceId, commentId } = await params
    void resourceId
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const subscriptionBlock = await requireActiveSubscription(supabase, user.id)
    if (subscriptionBlock) return subscriptionBlock

    const { data: body, response: invalid } = await parseRequestBody(request, PATCHSchema)
    if (invalid) return invalid
    const { comment: newCommentText } = body

    const adminClient = createAdminClient()

    // Verify the comment exists and user is the author
    const { data: existingComment } = await adminClient
      .from('resource_comments')
      .select('user_id')
      .eq('id', commentId)
      .single()

    if (!existingComment) {
      return NextResponse.json({ error: 'Comment not found' }, { status: 404 })
    }

    if (existingComment.user_id !== user.id) {
      return NextResponse.json({ error: 'Can only edit your own comments' }, { status: 403 })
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

    // Extract new mentions
    const mentionRegex = /@(\w+(?:\s+\w+)?)/g
    const newMentions: string[] = []
    let match

    while ((match = mentionRegex.exec(newCommentText)) !== null) {
      const mentionedName = match[1].toLowerCase()
      const member = membersList.find(m => {
        const memberName = m.name.toLowerCase()
        return memberName === mentionedName ||
               memberName.startsWith(mentionedName) ||
               memberName.split(' ')[0] === mentionedName
      })

      if (member && !newMentions.includes(member.id)) {
        newMentions.push(member.id)
      }
    }

    // Update the comment
    const { data: updatedComment, error: updateError } = await adminClient
      .from('resource_comments')
      .update({
        comment: newCommentText.trim(),
        mentions: newMentions,
        edited_at: new Date().toISOString(),
      })
      .eq('id', commentId)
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

    if (updateError) {
      console.error('Error updating comment:', updateError)
      return NextResponse.json({ error: 'Failed to update comment' }, { status: 500 })
    }

    return NextResponse.json(updatedComment)
  } catch (error) {
    console.error('Comment PATCH error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
