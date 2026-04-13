import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { requireActiveSubscription } from '@/lib/supabase/subscription'

function generateAccessCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let result = ''
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return result
}

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    const subscriptionBlock = await requireActiveSubscription(supabase, user.id)
    if (subscriptionBlock) return subscriptionBlock

    const adminClient = createAdminClient()

    const { data: portals, error } = await adminClient
      .from('class_portals')
      .select(`
        *,
        portal_posts (count)
      `)
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching portals:', error)
      return NextResponse.json({ error: 'Failed to fetch portals' }, { status: 500 })
    }

    return NextResponse.json(portals || [])
  } catch (error) {
    console.error('Portal GET error:', error)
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

    const body = await request.json()
    const { name, grade_level, welcome_message } = body

    if (!name || !grade_level) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const adminClient = createAdminClient()

    // Generate unique access code
    let accessCode = generateAccessCode()
    let attempts = 0
    while (attempts < 10) {
      const { data: existing } = await adminClient
        .from('class_portals')
        .select('id')
        .eq('access_code', accessCode)
        .single()

      if (!existing) break
      accessCode = generateAccessCode()
      attempts++
    }

    const { data: portal, error } = await adminClient
      .from('class_portals')
      .insert({
        user_id: user.id,
        name,
        grade_level,
        access_code: accessCode,
        welcome_message,
      })
      .select()
      .single()

    if (error) {
      console.error('Error creating portal:', error)
      return NextResponse.json({ error: 'Failed to create portal' }, { status: 500 })
    }

    return NextResponse.json(portal)
  } catch (error) {
    console.error('Portal POST error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    const subscriptionBlock = await requireActiveSubscription(supabase, user.id)
    if (subscriptionBlock) return subscriptionBlock

    const body = await request.json()
    const { portalId, ...updates } = body

    if (!portalId) {
      return NextResponse.json({ error: 'Missing portal ID' }, { status: 400 })
    }

    const adminClient = createAdminClient()

    // Verify the portal belongs to the authenticated user before any write.
    // Without this check an authenticated user can add or delete posts on any
    // portal by supplying an arbitrary portalId or postId (IDOR).
    const { data: portalOwner, error: ownerError } = await adminClient
      .from('class_portals')
      .select('id')
      .eq('id', portalId)
      .eq('user_id', user.id)
      .single()

    if (ownerError || !portalOwner) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }

    // Handle post operations
    if (updates.action === 'add_post') {
      const { post } = updates
      const { data: newPost, error } = await adminClient
        .from('portal_posts')
        .insert({
          portal_id: portalId,
          post_type: post.post_type,
          title: post.title,
          content: post.content,
          event_date: post.event_date || null,
          due_date: post.due_date || null,
          is_pinned: post.is_pinned || false,
        })
        .select()
        .single()

      if (error) {
        console.error('Error adding post:', error)
        return NextResponse.json({ error: 'Failed to add post' }, { status: 500 })
      }

      return NextResponse.json(newPost)
    }

    if (updates.action === 'delete_post') {
      const { postId } = updates
      const { error } = await adminClient
        .from('portal_posts')
        .delete()
        .eq('id', postId)

      if (error) {
        console.error('Error deleting post:', error)
        return NextResponse.json({ error: 'Failed to delete post' }, { status: 500 })
      }

      return NextResponse.json({ success: true })
    }

    // Update portal settings
    const { data: portal, error } = await adminClient
      .from('class_portals')
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq('id', portalId)
      .eq('user_id', user.id)
      .select()
      .single()

    if (error) {
      console.error('Error updating portal:', error)
      return NextResponse.json({ error: 'Failed to update portal' }, { status: 500 })
    }

    return NextResponse.json(portal)
  } catch (error) {
    console.error('Portal PATCH error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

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
    const portalId = searchParams.get('id')

    if (!portalId) {
      return NextResponse.json({ error: 'Missing portal ID' }, { status: 400 })
    }

    const adminClient = createAdminClient()

    const { error } = await adminClient
      .from('class_portals')
      .delete()
      .eq('id', portalId)
      .eq('user_id', user.id)

    if (error) {
      console.error('Error deleting portal:', error)
      return NextResponse.json({ error: 'Failed to delete portal' }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Portal DELETE error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
