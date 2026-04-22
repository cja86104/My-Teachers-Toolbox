import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { requireActiveSubscription } from '@/lib/supabase/subscription'
import { parseRequestBody } from '@/lib/validation/request'

const PortalPostInsertSchema = z
  .object({
    post_type: z.enum(['newsletter', 'homework', 'event', 'announcement']),
    title: z.string().trim().min(1).max(500),
    content: z.string().trim().min(1).max(10_000),
    event_date: z.string().trim().max(50).nullable().optional(),
    due_date: z.string().trim().max(50).nullable().optional(),
    is_pinned: z.boolean().optional(),
  })
  .strict()

const PortalSettingsUpdateSchema = z
  .object({
    portalId: z.string().uuid().max(100),
    name: z.string().trim().min(1).max(200).optional(),
    grade_level: z.string().trim().min(1).max(100).optional(),
    welcome_message: z.string().trim().max(5_000).nullable().optional(),
    theme_color: z.string().trim().max(50).nullable().optional(),
    is_active: z.boolean().optional(),
    show_events: z.boolean().optional(),
    show_homework: z.boolean().optional(),
    show_newsletters: z.boolean().optional(),
  })
  .strict()

const POSTSchema = z
  .object({
    name: z.string().trim().min(1).max(200),
    grade_level: z.string().trim().min(1).max(100),
    welcome_message: z.string().trim().max(5_000).nullable().optional(),
  })
  .strict()

const PATCHSchema = z.union([
  z
    .object({
      portalId: z.string().uuid().max(100),
      action: z.literal('add_post'),
      post: PortalPostInsertSchema,
    })
    .strict(),
  z
    .object({
      portalId: z.string().uuid().max(100),
      action: z.literal('delete_post'),
      postId: z.string().uuid().max(100),
    })
    .strict(),
  PortalSettingsUpdateSchema,
])

const DeleteQuerySchema = z.object({
  id: z.string().uuid().max(100),
})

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

    const { data: body, response: invalid } = await parseRequestBody(request, POSTSchema)
    if (invalid) return invalid
    const { name, grade_level, welcome_message } = body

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

    const { data: body, response: invalid } = await parseRequestBody(request, PATCHSchema)
    if (invalid) return invalid

    const { portalId } = body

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
    if ('action' in body && body.action === 'add_post') {
      const { post } = body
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

    if ('action' in body && body.action === 'delete_post') {
      const { postId } = body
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

    // Update portal settings — body is narrowed to PortalSettingsUpdateSchema
    const { portalId: _portalId, ...updates } = body
    void _portalId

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
    const { id: portalId } = queryResult.data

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
