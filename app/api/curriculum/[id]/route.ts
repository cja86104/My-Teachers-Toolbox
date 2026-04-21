import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { requireActiveSubscription } from '@/lib/supabase/subscription'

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

    const body = await request.json()
    const adminClient = createAdminClient()

    // Handle unit operations
    if (body.action === 'add_unit') {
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

    if (body.action === 'update_unit') {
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

    if (body.action === 'delete_unit') {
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
