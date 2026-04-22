import { createClient } from '@/lib/supabase/server'
import { requireActiveSubscription } from '@/lib/supabase/subscription'
import { parseRequestBody } from '@/lib/validation/request'
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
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
    students: jsonSchema.optional(),
  })
  .strict()

// GET - Load saved allergy card students
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const subscriptionBlock = await requireActiveSubscription(supabase, user.id)
    if (subscriptionBlock) return subscriptionBlock

    const { data, error } = await supabase
      .from('safety_settings')
      .select('allergy_students')
      .eq('user_id', user.id)
      .single()

    if (error && error.code !== 'PGRST116') {
      console.error('Error fetching allergy students:', error)
    }

    return NextResponse.json({
      students: data?.allergy_students || null
    })
  } catch (error) {
    console.error('Allergy cards GET error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST - Save allergy card students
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
    const { students } = body

    // Check if record exists
    const { data: existing } = await supabase
      .from('safety_settings')
      .select('id')
      .eq('user_id', user.id)
      .single()

    if (existing) {
      // Update existing
      const { error } = await supabase
        .from('safety_settings')
        .update({
          allergy_students: students,
          updated_at: new Date().toISOString()
        })
        .eq('user_id', user.id)

      if (error) throw error
    } else {
      // Insert new
      const { error } = await supabase
        .from('safety_settings')
        .insert({
          user_id: user.id,
          allergy_students: students
        })

      if (error) throw error
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Allergy cards POST error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
