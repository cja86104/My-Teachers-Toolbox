import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { requireActiveSubscription } from '@/lib/supabase/subscription'

// Shape of a row from the grade_team_members → profiles join below. The
// generated Supabase types model the `profiles:user_id` join as an array on
// some versions of the client, so we narrow via `unknown` to the actual
// single-profile shape we rely on at runtime. Matches the same type declared
// in the sibling comments routes — duplicated here because the Phase 1 Zod
// pattern rules out shared validation/type files.
type TeamMemberWithProfile = {
  user_id: string
  profiles: {
    id: string
    full_name: string | null
    email: string
  } | null
}

// GET - Fetch single resource with comments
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

    // Fetch the resource
    const { data: resource, error: resourceError } = await adminClient
      .from('shared_resources')
      .select(`
        id,
        team_id,
        resource_type,
        title,
        description,
        subject,
        standards,
        content,
        shared_by,
        shared_at,
        profiles:shared_by (
          id,
          full_name,
          email
        )
      `)
      .eq('id', resourceId)
      .eq('team_id', teamId)
      .single()

    if (resourceError || !resource) {
      return NextResponse.json({ error: 'Resource not found' }, { status: 404 })
    }

    // Fetch comments with author info
    const { data: comments, error: commentsError } = await adminClient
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

    if (commentsError) {
      console.error('Error fetching comments:', commentsError)
    }

    // Fetch team members for @mention autocomplete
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

    return NextResponse.json({
      resource,
      comments: comments || [],
      teamMembers: teamMembersTyped.map((m) => ({
        id: m.user_id,
        name: m.profiles?.full_name || m.profiles?.email || 'Unknown',
        email: m.profiles?.email,
      })),
      currentUserId: user.id,
    })
  } catch (error) {
    console.error('Resource GET error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// DELETE - Delete a resource (only by creator or team owner)
export async function DELETE(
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

    // Check if user is the resource creator or team owner
    const { data: resource } = await adminClient
      .from('shared_resources')
      .select('shared_by')
      .eq('id', resourceId)
      .eq('team_id', teamId)
      .single()

    if (!resource) {
      return NextResponse.json({ error: 'Resource not found' }, { status: 404 })
    }

    const { data: membership } = await adminClient
      .from('grade_team_members')
      .select('role')
      .eq('team_id', teamId)
      .eq('user_id', user.id)
      .single()

    const canDelete = resource.shared_by === user.id || membership?.role === 'owner'

    if (!canDelete) {
      return NextResponse.json({ error: 'Not authorized to delete this resource' }, { status: 403 })
    }

    // Delete all comments first (cascade should handle this but being explicit)
    await adminClient
      .from('resource_comments')
      .delete()
      .eq('resource_id', resourceId)

    // Delete the resource
    const { error: deleteError } = await adminClient
      .from('shared_resources')
      .delete()
      .eq('id', resourceId)

    if (deleteError) {
      console.error('Error deleting resource:', deleteError)
      return NextResponse.json({ error: 'Failed to delete resource' }, { status: 500 })
    }

    // Log activity
    await adminClient.from('team_activity').insert({
      team_id: teamId,
      user_id: user.id,
      activity_type: 'deleted_resource',
      activity_data: { resource_id: resourceId },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Resource DELETE error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}