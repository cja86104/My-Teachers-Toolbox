import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { requireActiveSubscription } from '@/lib/supabase/subscription'
import { parseRequestBody } from '@/lib/validation/request'

const UnitInsertSchema = z
  .object({
    name: z.string().trim().min(1).max(200),
    description: z.string().trim().max(5_000).nullable().optional(),
    start_week: z.number().int().min(1).max(52),
    end_week: z.number().int().min(1).max(52),
    standards: z.array(z.string().trim().min(1).max(500)).max(200).optional(),
    essential_questions: z.array(z.string().trim().min(1).max(1_000)).max(100).optional(),
    resources: z.array(z.string().trim().min(1).max(500)).max(200).optional(),
    sort_order: z.number().int().min(0).max(10_000).optional(),
    color: z.string().trim().min(1).max(20).optional(),
  })
  .strict()

const UnitUpdateSchema = z
  .object({
    name: z.string().trim().min(1).max(200).optional(),
    description: z.string().trim().max(5_000).nullable().optional(),
    start_week: z.number().int().min(1).max(52).optional(),
    end_week: z.number().int().min(1).max(52).optional(),
    standards: z.array(z.string().trim().min(1).max(500)).max(200).optional(),
    essential_questions: z.array(z.string().trim().min(1).max(1_000)).max(100).optional(),
    resources: z.array(z.string().trim().min(1).max(500)).max(200).optional(),
    sort_order: z.number().int().min(0).max(10_000).optional(),
    color: z.string().trim().min(1).max(20).optional(),
  })
  .strict()

const MapUpdateSchema = z
  .object({
    name: z.string().trim().min(1).max(200).optional(),
    description: z.string().trim().max(5_000).nullable().optional(),
    grade_level: z.string().trim().min(1).max(100).optional(),
    subject: z.string().trim().min(1).max(200).optional(),
    school_year: z.string().trim().min(1).max(50).optional(),
    is_shared: z.boolean().optional(),
  })
  .strict()

const PATCHSchema = z.union([
  z
    .object({
      action: z.literal('add_unit'),
      unit: UnitInsertSchema,
    })
    .strict(),
  z
    .object({
      action: z.literal('update_unit'),
      unitId: z.string().uuid().max(100),
      updates: UnitUpdateSchema,
    })
    .strict(),
  z
    .object({
      action: z.literal('delete_unit'),
      unitId: z.string().uuid().max(100),
    })
    .strict(),
  MapUpdateSchema,
])

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const subscriptionBlock = await requireActiveSubscription(supabase, user.id)
    if (subscriptionBlock) return subscriptionBlock

    const adminClient = createAdminClient()

    const { data: map, error } = await adminClient
      .from('curriculum_maps')
      .select(`
        *,
        curriculum_units (
          id,
          name,
          description,
          start_week,
          end_week,
          standards,
          essential_questions,
          resources,
          sort_order,
          color
        )
      `)
      .eq('id', id)
      .eq('user_id', user.id)
      .single()

    if (error || !map) {
      return NextResponse.json({ error: 'Curriculum map not found' }, { status: 404 })
    }

    // Sort units by sort_order
    if (map.curriculum_units) {
      map.curriculum_units.sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
    }

    return NextResponse.json(map)
  } catch (error) {
    console.error('Curriculum GET error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const subscriptionBlock = await requireActiveSubscription(supabase, user.id)
    if (subscriptionBlock) return subscriptionBlock

    const { data: body, response: invalid } = await parseRequestBody(request, PATCHSchema)
    if (invalid) return invalid

    const adminClient = createAdminClient()

    // Handle unit operations
    if ('action' in body && body.action === 'add_unit') {
      const { unit } = body
      const { data: newUnit, error } = await adminClient
        .from('curriculum_units')
        .insert({
          curriculum_id: id,
          name: unit.name,
          description: unit.description,
          start_week: unit.start_week,
          end_week: unit.end_week,
          standards: unit.standards || [],
          essential_questions: unit.essential_questions || [],
          resources: unit.resources || [],
          sort_order: unit.sort_order || 0,
          color: unit.color || '#3b82f6',
        })
        .select()
        .single()

      if (error) {
        console.error('Error adding unit:', error)
        return NextResponse.json({ error: 'Failed to add unit' }, { status: 500 })
      }

      return NextResponse.json(newUnit)
    }

    if ('action' in body && body.action === 'update_unit') {
      const { unitId, updates } = body
      const { data: updatedUnit, error } = await adminClient
        .from('curriculum_units')
        .update(updates)
        .eq('id', unitId)
        .eq('curriculum_id', id)
        .select()
        .single()

      if (error) {
        console.error('Error updating unit:', error)
        return NextResponse.json({ error: 'Failed to update unit' }, { status: 500 })
      }

      return NextResponse.json(updatedUnit)
    }

    if ('action' in body && body.action === 'delete_unit') {
      const { unitId } = body
      const { error } = await adminClient
        .from('curriculum_units')
        .delete()
        .eq('id', unitId)
        .eq('curriculum_id', id)

      if (error) {
        console.error('Error deleting unit:', error)
        return NextResponse.json({ error: 'Failed to delete unit' }, { status: 500 })
      }

      return NextResponse.json({ success: true })
    }

    // Update curriculum map itself
    const { data: map, error } = await adminClient
      .from('curriculum_maps')
      .update({
        ...body,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .eq('user_id', user.id)
      .select()
      .single()

    if (error) {
      console.error('Error updating curriculum map:', error)
      return NextResponse.json({ error: 'Failed to update curriculum map' }, { status: 500 })
    }

    return NextResponse.json(map)
  } catch (error) {
    console.error('Curriculum PATCH error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const subscriptionBlock = await requireActiveSubscription(supabase, user.id)
    if (subscriptionBlock) return subscriptionBlock

    const adminClient = createAdminClient()

    const { error } = await adminClient
      .from('curriculum_maps')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id)

    if (error) {
      console.error('Error deleting curriculum map:', error)
      return NextResponse.json({ error: 'Failed to delete curriculum map' }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Curriculum DELETE error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
