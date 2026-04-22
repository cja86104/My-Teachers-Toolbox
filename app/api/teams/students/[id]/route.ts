import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import {
  checkStudentAccess,
  checkStudentLeadAccess,
} from '@/lib/supabase/student-access'
import { requireActiveSubscription } from '@/lib/supabase/subscription'
import { parseRequestBody } from '@/lib/validation/request'
import type { TablesUpdate } from '@/lib/types/database'

const PUTSchema = z
  .object({
    first_name: z.string().trim().min(1).max(100).optional(),
    last_name: z.string().trim().min(1).max(100).optional(),
    student_id: z.string().trim().max(100).nullable().optional(),
    grade_level: z.string().trim().max(100).nullable().optional(),
    photo_url: z.string().trim().max(2_000).nullable().optional(),
  })
  .strict()

// GET /api/teams/students/[id]
// Any confirmed team member or creator may read the student record.
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    const subscriptionBlock = await requireActiveSubscription(supabase, user.id)
    if (subscriptionBlock) return subscriptionBlock

    const hasAccess = await checkStudentAccess(id, user.id)
    if (!hasAccess) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { data: student, error } = await supabase
      .from('students')
      .select('*')
      .eq('id', id)
      .single()

    if (error) {
      console.error('Error fetching student:', error)
      return NextResponse.json(
        { error: 'Failed to fetch student' },
        { status: 500 },
      )
    }

    if (!student) {
      return NextResponse.json({ error: 'Student not found' }, { status: 404 })
    }

    return NextResponse.json(student)
  } catch (error) {
    console.error('Student GET error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    )
  }
}

// PUT /api/teams/students/[id]
// Only lead teachers, admins, and the original creator may update student
// profile fields (name, grade level, photo). Observers and standard team
// members are read-only for this resource.
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    const subscriptionBlock = await requireActiveSubscription(supabase, user.id)
    if (subscriptionBlock) return subscriptionBlock

    const hasLeadAccess = await checkStudentLeadAccess(id, user.id)
    if (!hasLeadAccess) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { data: body, response: invalid } = await parseRequestBody(request, PUTSchema)
    if (invalid) return invalid
    const { first_name, last_name, student_id, grade_level, photo_url } = body

    const updates: TablesUpdate<'students'> = {}
    if (first_name !== undefined) updates.first_name = first_name
    if (last_name !== undefined) updates.last_name = last_name
    if (student_id !== undefined) updates.student_id = student_id
    if (grade_level !== undefined) updates.grade_level = grade_level
    if (photo_url !== undefined) updates.photo_url = photo_url

    if (Object.keys(updates).length === 0) {
      return NextResponse.json(
        { error: 'No valid fields provided for update' },
        { status: 400 },
      )
    }

    const { data: student, error } = await supabase
      .from('students')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) {
      console.error('Error updating student:', error)
      return NextResponse.json(
        { error: 'Failed to update student' },
        { status: 500 },
      )
    }

    return NextResponse.json(student)
  } catch (error) {
    console.error('Student PUT error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    )
  }
}

// DELETE /api/teams/students/[id]
// Restricted to lead teachers, admins, and the original creator.
// A confirmed lead-access check is performed before deletion.
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    const subscriptionBlock = await requireActiveSubscription(supabase, user.id)
    if (subscriptionBlock) return subscriptionBlock

    const hasLeadAccess = await checkStudentLeadAccess(id, user.id)
    if (!hasLeadAccess) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { error } = await supabase
      .from('students')
      .delete()
      .eq('id', id)

    if (error) {
      console.error('Error deleting student:', error)
      return NextResponse.json(
        { error: 'Failed to delete student' },
        { status: 500 },
      )
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Student DELETE error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    )
  }
}
