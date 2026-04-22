import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { parseRequestBody } from '@/lib/validation/request'
import type { Json } from '@/lib/types/database'

const jsonSchema: z.ZodType<Json> = z.lazy(() =>
  z.union([
    z.string().max(10_000),
    z.number(),
    z.boolean(),
    z.null(),
    z.array(jsonSchema).max(500),
    z
      .record(z.string().max(200), jsonSchema)
      .refine((r) => Object.keys(r).length <= 100, {
        message: 'nested JSON object has too many keys (max 100)',
      }),
  ])
)

const POSTSchema = z
  .object({
    targetUserId: z.string().uuid().max(100).optional(),
    type: z.enum([
      'team_invite',
      'team_join',
      'resource_shared',
      'comment_added',
      'action_assigned',
      'action_due',
      'goal_updated',
      'mention',
      'system',
    ]),
    title: z.string().trim().min(1).max(200),
    message: z.string().trim().min(1).max(5_000),
    link: z.string().trim().max(500).nullable().optional(),
    metadata: z
      .record(z.string().max(200), jsonSchema)
      .refine((r) => Object.keys(r).length <= 50, {
        message: 'metadata has too many keys (max 50)',
      })
      .optional(),
  })
  .strict()

// GET - Fetch user's notifications
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const limit = parseInt(searchParams.get('limit') || '20')
    const unreadOnly = searchParams.get('unread') === 'true'

    const adminClient = createAdminClient()

    let query = adminClient
      .from('notifications')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(limit)

    if (unreadOnly) {
      query = query.eq('read', false)
    }

    const { data: notifications, error } = await query

    if (error) {
      console.error('Error fetching notifications:', error)
      return NextResponse.json({ error: 'Failed to fetch notifications' }, { status: 500 })
    }

    // Get unread count
    const { count: unreadCount } = await adminClient
      .from('notifications')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .eq('read', false)

    return NextResponse.json({
      notifications: notifications || [],
      unreadCount: unreadCount || 0,
    })
  } catch (error) {
    console.error('Notifications GET error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST - Create a notification (for internal use / other API routes)
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { data: body, response: invalid } = await parseRequestBody(request, POSTSchema)
    if (invalid) return invalid
    const { targetUserId, type, title, message, link, metadata } = body

    const adminClient = createAdminClient()

    // If targetUserId provided, create notification for that user
    // Otherwise create for current user (self-notification)
    const notificationUserId = targetUserId || user.id

    const { data: notification, error } = await adminClient
      .from('notifications')
      .insert({
        user_id: notificationUserId,
        type,
        title,
        message,
        link,
        metadata: metadata || {},
      })
      .select()
      .single()

    if (error) {
      console.error('Error creating notification:', error)
      return NextResponse.json({ error: 'Failed to create notification' }, { status: 500 })
    }

    return NextResponse.json(notification)
  } catch (error) {
    console.error('Notifications POST error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
