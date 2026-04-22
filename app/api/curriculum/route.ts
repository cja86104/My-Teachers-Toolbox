import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { requireActiveSubscription } from '@/lib/supabase/subscription'
import { parseRequestBody } from '@/lib/validation/request'

const POSTSchema = z
  .object({
    name: z.string().trim().min(1).max(200),
    description: z.string().trim().max(5_000).optional(),
    grade_level: z.string().trim().min(1).max(100),
    subject: z.string().trim().min(1).max(200),
    school_year: z.string().trim().min(1).max(50),
  })
  .strict()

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

    const { data: body, response: invalid } = await parseRequestBody(request, POSTSchema)
    if (invalid) return invalid
    const { name, description, grade_level, subject, school_year } = body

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
