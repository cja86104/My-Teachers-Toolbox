import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { requireActiveSubscription } from '@/lib/supabase/subscription'
import { parseRequestBody } from '@/lib/validation/request'
import type { Json, Tables } from '@/lib/types/database'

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

// No UI allowlist found for team_activity activity_type at the time of this pass;
// bounded as a string. Consider tightening to z.enum(...) if an
// allowlist is defined later.
const POSTSchema = z
  .object({
    studentId: z.string().uuid().max(100).optional(),
    teamId: z.string().uuid().max(100).optional(),
    activityType: z.string().trim().min(1).max(100),
    activityData: z
      .record(z.string().max(200), jsonSchema)
      .refine((r) => Object.keys(r).length <= 50, {
        message: 'activityData has too many keys (max 50)',
      })
      .optional(),
  })
  .strict()

// GET - Fetch user's activity feed
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const subscriptionBlock = await requireActiveSubscription(supabase, user.id)
    if (subscriptionBlock) return subscriptionBlock

    const { searchParams } = new URL(request.url)
    const limit = parseInt(searchParams.get('limit') || '10')
    const studentId = searchParams.get('studentId')
    const teamId = searchParams.get('teamId')

    const adminClient = createAdminClient()

    // Get student IDs the user has access to
    const { data: studentMemberships } = await adminClient
      .from('student_team_members')
      .select('student_id')
      .eq('user_id', user.id)

    const studentIds = (studentMemberships || []).map(m => m.student_id)

    // Also get students created by user
    const { data: createdStudents } = await adminClient
      .from('students')
      .select('id')
      .eq('created_by', user.id)

    const createdIds = (createdStudents || []).map(s => s.id)
    const allStudentIds = [...new Set([...studentIds, ...createdIds])]

    // Get grade team IDs the user belongs to
    const { data: teamMemberships } = await adminClient
      .from('grade_team_members')
      .select('team_id')
      .eq('user_id', user.id)

    const teamIds = (teamMemberships || []).map(m => m.team_id)

    // If user has no students and no teams, return empty array
    if (allStudentIds.length === 0 && teamIds.length === 0) {
      return NextResponse.json([])
    }

    // Build query based on filters
    let activities: Tables<'team_activity'>[] = []

    if (studentId) {
      // Specific student activity
      if (!allStudentIds.includes(studentId)) {
        return NextResponse.json({ error: 'Not authorized to view this student' }, { status: 403 })
      }

      const { data, error } = await adminClient
        .from('team_activity')
        .select('*')
        .eq('student_id', studentId)
        .order('created_at', { ascending: false })
        .limit(limit)

      if (error) {
        console.error('Error fetching student activity:', error)
        return NextResponse.json({ error: 'Failed to fetch activity' }, { status: 500 })
      }
      activities = data || []

    } else if (teamId) {
      // Specific team activity
      if (!teamIds.includes(teamId)) {
        return NextResponse.json({ error: 'Not authorized to view this team' }, { status: 403 })
      }

      const { data, error } = await adminClient
        .from('team_activity')
        .select('*')
        .eq('team_id', teamId)
        .order('created_at', { ascending: false })
        .limit(limit)

      if (error) {
        console.error('Error fetching team activity:', error)
        return NextResponse.json({ error: 'Failed to fetch activity' }, { status: 500 })
      }
      activities = data || []

    } else {
      // All accessible activity - query separately to avoid complex OR
      const activityResults: Tables<'team_activity'>[] = []

      if (allStudentIds.length > 0) {
        const { data: studentActivities } = await adminClient
          .from('team_activity')
          .select('*')
          .in('student_id', allStudentIds)
          .order('created_at', { ascending: false })
          .limit(limit)

        if (studentActivities) {
          activityResults.push(...studentActivities)
        }
      }

      if (teamIds.length > 0) {
        const { data: teamActivities } = await adminClient
          .from('team_activity')
          .select('*')
          .in('team_id', teamIds)
          .order('created_at', { ascending: false })
          .limit(limit)

        if (teamActivities) {
          activityResults.push(...teamActivities)
        }
      }

      // Sort combined results by created_at and limit. Rows with a null
      // created_at (shouldn't happen in practice — the column has a DEFAULT —
      // but the type allows it) sort to the bottom by using epoch 0.
      activities = activityResults
        .sort(
          (a, b) =>
            new Date(b.created_at ?? 0).getTime() -
            new Date(a.created_at ?? 0).getTime(),
        )
        .slice(0, limit)
    }

    // Get related data for activities. .filter(Boolean) drops null/undefined
    // at runtime, but the built-in Boolean callable does not carry a type
    // predicate, so the narrow type-predicate form below is used to keep
    // the arrays typed as string[] for the Supabase .in() call below.
    const actorIds = [...new Set(activities.map(a => a.user_id))]
    const activityStudentIds = [
      ...new Set(
        activities
          .map(a => a.student_id)
          .filter((id): id is string => id !== null),
      ),
    ]
    const activityTeamIds = [
      ...new Set(
        activities
          .map(a => a.team_id)
          .filter((id): id is string => id !== null),
      ),
    ]

    // Fetch profiles
    let profileMap = new Map()
    if (actorIds.length > 0) {
      const { data: profiles } = await adminClient
        .from('profiles')
        .select('id, full_name, email')
        .in('id', actorIds)

      profileMap = new Map((profiles || []).map(p => [p.id, p]))
    }

    // Fetch students
    let studentMap = new Map()
    if (activityStudentIds.length > 0) {
      const { data: students } = await adminClient
        .from('students')
        .select('id, first_name, last_name')
        .in('id', activityStudentIds)

      studentMap = new Map((students || []).map(s => [s.id, s]))
    }

    // Fetch teams
    let gradeTeamMap = new Map()
    if (activityTeamIds.length > 0) {
      const { data: teams } = await adminClient
        .from('grade_teams')
        .select('id, name')
        .in('id', activityTeamIds)

      gradeTeamMap = new Map((teams || []).map(t => [t.id, t]))
    }

    // Format activities for display
    const formattedActivities = activities.map(activity => {
      const actor = profileMap.get(activity.user_id)
      const student = studentMap.get(activity.student_id)
      const team = gradeTeamMap.get(activity.team_id)

      return {
        id: activity.id,
        type: activity.activity_type,
        data: activity.activity_data || {},
        createdAt: activity.created_at,
        student: student ? {
          id: student.id,
          name: `${student.first_name} ${student.last_name}`,
        } : null,
        team: team ? {
          id: team.id,
          name: team.name,
        } : null,
        actor: actor ? {
          id: actor.id,
          name: actor.full_name || actor.email,
        } : null,
      }
    })

    return NextResponse.json(formattedActivities)
  } catch (error) {
    console.error('Activity GET error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST - Log activity (for internal use)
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
    const { studentId, teamId, activityType, activityData } = body

    if (!studentId && !teamId) {
      return NextResponse.json(
        { error: 'Must provide either studentId or teamId' },
        { status: 400 }
      )
    }

    const adminClient = createAdminClient()

    const { data: activity, error } = await adminClient
      .from('team_activity')
      .insert({
        student_id: studentId || null,
        team_id: teamId || null,
        user_id: user.id,
        activity_type: activityType,
        activity_data: activityData || {},
      })
      .select()
      .single()

    if (error) {
      console.error('Error logging activity:', error)
      return NextResponse.json({ error: 'Failed to log activity' }, { status: 500 })
    }

    return NextResponse.json(activity)
  } catch (error) {
    console.error('Activity POST error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
