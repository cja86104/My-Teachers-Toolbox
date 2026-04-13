import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { requireActiveSubscription } from '@/lib/supabase/subscription'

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

    const { data: maps, error } = await adminClient
      .from('curriculum_maps')
      .select(`
        id,
        name,
        description,
        grade_level,
        subject,
        school_year,
        is_shared,
        created_at,
        updated_at,
        curriculum_units (count)
      `)
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching curriculum maps:', error)
      return NextResponse.json({ error: 'Failed to fetch curriculum maps' }, { status: 500 })
    }

    return NextResponse.json(maps || [])
  } catch (error) {
    console.error('Curriculum GET error:', error)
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
    const { name, description, grade_level, subject, school_year } = body

    if (!name || !grade_level || !subject || !school_year) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const adminClient = createAdminClient()

    const { data: map, error } = await adminClient
      .from('curriculum_maps')
      .insert({
        user_id: user.id,
        name,
        description,
        grade_level,
        subject,
        school_year,
      })
      .select()
      .single()

    if (error) {
      console.error('Error creating curriculum map:', error)
      return NextResponse.json({ error: 'Failed to create curriculum map' }, { status: 500 })
    }

    return NextResponse.json(map)
  } catch (error) {
    console.error('Curriculum POST error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
