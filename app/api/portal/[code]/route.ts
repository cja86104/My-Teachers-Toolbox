import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await params
    const adminClient = createAdminClient()

    // Find portal by access code
    const { data: portal, error: portalError } = await adminClient
      .from('class_portals')
      .select('*')
      .eq('access_code', code.toUpperCase())
      .eq('is_active', true)
      .single()

    if (portalError || !portal) {
      return NextResponse.json({ error: 'Portal not found' }, { status: 404 })
    }

    // Get posts based on portal settings
    let query = adminClient
      .from('portal_posts')
      .select('*')
      .eq('portal_id', portal.id)
      .eq('is_published', true)
      .order('is_pinned', { ascending: false })
      .order('created_at', { ascending: false })

    // Filter by type based on settings
    const allowedTypes: string[] = []
    if (portal.show_newsletters) allowedTypes.push('newsletter', 'announcement')
    if (portal.show_homework) allowedTypes.push('homework')
    if (portal.show_events) allowedTypes.push('event')

    if (allowedTypes.length > 0) {
      query = query.in('post_type', allowedTypes)
    }

    const { data: posts, error: postsError } = await query.limit(50)

    if (postsError) {
      console.error('Error fetching posts:', postsError)
    }

    // Get teacher name
    const { data: teacher } = await adminClient
      .from('profiles')
      .select('full_name')
      .eq('id', portal.user_id)
      .single()

    return NextResponse.json({
      portal: {
        name: portal.name,
        grade_level: portal.grade_level,
        welcome_message: portal.welcome_message,
        theme_color: portal.theme_color,
        show_newsletters: portal.show_newsletters,
        show_homework: portal.show_homework,
        show_events: portal.show_events,
      },
      teacher_name: teacher?.full_name || 'Teacher',
      posts: posts || [],
    })
  } catch (error) {
    console.error('Public portal GET error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
