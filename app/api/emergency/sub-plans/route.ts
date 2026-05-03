// app/api/emergency/sub-plans/route.ts

export const maxDuration = 120

import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { parseAIResponse } from '@/lib/api-utils'

import { createClient } from '@/lib/supabase/server'
import { requireActiveSubscription } from '@/lib/supabase/subscription'
import { parseRequestBody } from '@/lib/validation/request'

import { generateSimple } from '@/lib/ai/deepseek'

const SYSTEM_PROMPT = `You are an expert substitute teacher plan creator for elementary classrooms.

CRITICAL RULES:
1. ONLY include sections where the teacher provided information. If no morning arrival info was given, set morningRoutine to null.
2. NEVER make up procedures, routines, or details that weren't provided.
3. For lesson plans, create detailed plans based on the subjects provided.
4. Keep each section SEPARATE - do not combine unrelated info.

Output format: Return ONLY valid JSON with this structure:
{
  "morningRoutine": "string or null - ONLY if teacher provided morning arrival info",
  "lessonPlans": [
    {
      "subject": "subject name",
      "objective": "what students will learn/do",
      "instructions": "step by step detailed instructions",
      "materials": "list of materials needed",
      "duration": "time needed",
      "assessment": "how to check completion"
    }
  ],
  "transitions": "string or null - ONLY if teacher provided behavior system or transition info",
  "lunchInfo": "string or null - ONLY if teacher provided lunch time/procedure",
  "recessInfo": "string or null - ONLY if teacher provided recess info",
  "specialsInfo": "string or null - ONLY if teacher provided specials info",
  "afternoonRoutine": "string or null - ONLY if teacher provided dismissal procedure",
  "emergencyContacts": "string or null - ONLY if teacher provided emergency contact info",
  "medicalAlerts": "string or null - ONLY if teacher provided medical/allergy info",
  "studentNeeds": "string or null - ONLY if teacher provided IEP/504/behavior plan info",
  "classroomManagement": "string or null - ONLY if teacher provided behavior system/rewards/consequences",
  "technology": "string or null - ONLY if teacher provided tech info",
  "dutyAssignments": "string or null - ONLY if teacher provided duty info",
  "additionalNotes": "string or null - any other important info the teacher provided"
}

IMPORTANT: Set fields to null if no relevant information was provided. Do NOT invent content.`

interface LessonPlan {
  subject: string
  objective: string
  instructions: string
  materials: string
  duration: string
  assessment: string
}

interface SubPlans {
  morningRoutine: string | null
  lessonPlans: LessonPlan[]
  transitions: string | null
  lunchInfo: string | null
  recessInfo: string | null
  specialsInfo: string | null
  afternoonRoutine: string | null
  emergencyContacts: string | null
  medicalAlerts: string | null
  studentNeeds: string | null
  classroomManagement: string | null
  technology: string | null
  dutyAssignments: string | null
  additionalNotes: string | null
}

const POSTRequestSchema = z.object({
  // Basic Info
  gradeLevel: z.string().max(100).optional().default(''),
  duration: z.string().max(100).optional().default(''),
  date: z.string().max(200).optional().default(''),
  teacherName: z.string().max(500).optional().default(''),

  // Schedule
  startTime: z.string().max(50).optional().default(''),
  endTime: z.string().max(50).optional().default(''),
  subjects: z.string().min(1).max(2_000),
  specials: z.string().max(2_000).optional().default(''),
  specialsTime: z.string().max(100).optional().default(''),
  lunchTime: z.string().max(100).optional().default(''),
  recessTime: z.string().max(100).optional().default(''),

  // Classroom Management
  behaviorSystem: z.string().max(2_000).optional().default(''),
  rewards: z.string().max(2_000).optional().default(''),
  consequences: z.string().max(2_000).optional().default(''),
  helperStudents: z.string().max(2_000).optional().default(''),

  // Student Needs
  medicalAlerts: z.string().max(5_000).optional().default(''),
  allergies: z.string().max(5_000).optional().default(''),
  iepAccommodations: z.string().max(5_000).optional().default(''),
  behaviorPlans: z.string().max(5_000).optional().default(''),
  studentsWhoLeave: z.string().max(2_000).optional().default(''),

  // Procedures
  bathroomPolicy: z.string().max(1_000).optional().default(''),
  lunchProcedure: z.string().max(1_000).optional().default(''),
  dismissalProcedure: z.string().max(1_000).optional().default(''),
  morningArrival: z.string().max(1_000).optional().default(''),

  // Emergency Info
  neighboringTeacher: z.string().max(500).optional().default(''),
  officeExtension: z.string().max(200).optional().default(''),
  nurseLocation: z.string().max(500).optional().default(''),
  emergencyProcedures: z.string().max(5_000).optional().default(''),

  // Technology
  computerPassword: z.string().max(200).optional().default(''),
  projectorInstructions: z.string().max(5_000).optional().default(''),
  appsAndSites: z.string().max(5_000).optional().default(''),

  // Duties
  morningDuty: z.string().max(500).optional().default(''),
  lunchDuty: z.string().max(500).optional().default(''),
  recessDuty: z.string().max(500).optional().default(''),
  dismissalDuty: z.string().max(500).optional().default(''),

  // Additional
  additionalNotes: z.string().max(5_000).optional().default(''),

  // Legacy field names — preserved for /api/emergency/sub-plans callers in
  // app/(dashboard)/emergency/planning/planning-client.tsx (Quick Lesson feature).
  // The main sub-plans-generator.tsx uses gradeLevel / additionalNotes; this
  // shorthand caller uses the older snake_case grade_level / notes shape.
  grade_level: z.string().max(100).optional(),
  notes: z.string().max(5_000).optional(),
})

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const subscriptionBlock = await requireActiveSubscription(supabase, user.id)
    if (subscriptionBlock) return subscriptionBlock

    const { data: body, response: invalid } = await parseRequestBody(
      request,
      POSTRequestSchema,
    )
    if (invalid) return invalid

    const {
      // Basic Info
      gradeLevel,
      duration,
      date,
      teacherName,

      // Schedule
      startTime,
      endTime,
      subjects,
      specials,
      specialsTime,
      lunchTime,
      recessTime,

      // Classroom Management
      behaviorSystem,
      rewards,
      consequences,
      helperStudents,

      // Student Needs
      medicalAlerts,
      allergies,
      iepAccommodations,
      behaviorPlans,
      studentsWhoLeave,

      // Procedures
      bathroomPolicy,
      lunchProcedure,
      dismissalProcedure,
      morningArrival,

      // Emergency Info
      neighboringTeacher,
      officeExtension,
      nurseLocation,
      emergencyProcedures,

      // Technology
      computerPassword,
      projectorInstructions,
      appsAndSites,

      // Duties
      morningDuty,
      lunchDuty,
      recessDuty,
      dismissalDuty,

      // Additional
      additionalNotes,

      // Legacy support (planning-client.tsx Quick Lesson)
      grade_level,
      notes,
    } = body

    const finalGradeLevel = gradeLevel || grade_level || 'Elementary'
    const finalNotes = additionalNotes || notes || ''

    let userMessage = `Create substitute teacher plans for:

=== BASIC INFO ===
${teacherName ? `Teacher: ${teacherName}` : ''}
Grade Level: ${finalGradeLevel}
${date ? `Date(s): ${date}` : ''}
Duration: ${duration || 'Full Day'}
School Hours: ${startTime || '8:00'} - ${endTime || '3:00'}

=== SCHEDULE & SUBJECTS ===
Subjects to Cover: ${subjects}
${specials ? `Specials: ${specials}${specialsTime ? ` at ${specialsTime}` : ''}` : ''}
${lunchTime ? `Lunch: ${lunchTime}` : ''}
${recessTime ? `Recess: ${recessTime}` : ''}`

    if (behaviorSystem || rewards || consequences || helperStudents) {
      userMessage += `

=== CLASSROOM MANAGEMENT ===`
      if (behaviorSystem) userMessage += `\nBehavior System: ${behaviorSystem}`
      if (rewards) userMessage += `\nRewards: ${rewards}`
      if (consequences) userMessage += `\nConsequences: ${consequences}`
      if (helperStudents) userMessage += `\nHelper Students: ${helperStudents}`
    }

    if (medicalAlerts || allergies || iepAccommodations || behaviorPlans || studentsWhoLeave) {
      userMessage += `

=== CRITICAL STUDENT NEEDS (MUST BE INCLUDED IN SUB TIPS) ===`
      if (medicalAlerts) userMessage += `\n⚠️ MEDICAL ALERTS: ${medicalAlerts}`
      if (allergies) userMessage += `\n⚠️ ALLERGIES: ${allergies}`
      if (iepAccommodations) userMessage += `\nIEP/504 Accommodations: ${iepAccommodations}`
      if (behaviorPlans) userMessage += `\nBehavior Plans: ${behaviorPlans}`
      if (studentsWhoLeave) userMessage += `\nStudents Who Leave for Services: ${studentsWhoLeave}`
    }

    if (bathroomPolicy || lunchProcedure || dismissalProcedure || morningArrival) {
      userMessage += `

=== ROUTINES & PROCEDURES ===`
      if (morningArrival) userMessage += `\nMorning Arrival: ${morningArrival}`
      if (bathroomPolicy) userMessage += `\nBathroom Policy: ${bathroomPolicy}`
      if (lunchProcedure) userMessage += `\nLunch Procedure: ${lunchProcedure}`
      if (dismissalProcedure) userMessage += `\nDismissal Procedure: ${dismissalProcedure}`
    }

    if (neighboringTeacher || officeExtension || nurseLocation || emergencyProcedures) {
      userMessage += `

=== EMERGENCY CONTACTS (MUST BE IN SUB TIPS) ===`
      if (neighboringTeacher) userMessage += `\nNeighboring Teacher for Help: ${neighboringTeacher}`
      if (officeExtension) userMessage += `\nOffice: ${officeExtension}`
      if (nurseLocation) userMessage += `\nNurse: ${nurseLocation}`
      if (emergencyProcedures) userMessage += `\nEmergency Procedures: ${emergencyProcedures}`
    }

    if (computerPassword || projectorInstructions || appsAndSites) {
      userMessage += `

=== TECHNOLOGY ===`
      if (computerPassword) userMessage += `\nComputer Login: ${computerPassword}`
      if (projectorInstructions) userMessage += `\nProjector: ${projectorInstructions}`
      if (appsAndSites) userMessage += `\nApps/Websites: ${appsAndSites}`
    }

    if (morningDuty || lunchDuty || recessDuty || dismissalDuty) {
      userMessage += `

=== DUTY ASSIGNMENTS (MUST BE IN SUB TIPS) ===`
      if (morningDuty) userMessage += `\nMorning Duty: ${morningDuty}`
      if (lunchDuty) userMessage += `\nLunch Duty: ${lunchDuty}`
      if (recessDuty) userMessage += `\nRecess Duty: ${recessDuty}`
      if (dismissalDuty) userMessage += `\nDismissal Duty: ${dismissalDuty}`
    }

    if (finalNotes && finalNotes.trim()) {
      userMessage += `

=== ADDITIONAL NOTES FROM TEACHER ===
${finalNotes}`
    }

    userMessage += `

=== INSTRUCTIONS ===
Generate complete lesson plans for the subjects listed.
- Use the EXACT times, names, and details provided above
- ONLY include sections where I provided information
- Set sections to null if I didn't provide that info
- Do NOT make up routines, procedures, or details I didn't give you
- Keep medical alerts, emergency contacts, duties, etc. in their SEPARATE sections`

    const prompt = `${SYSTEM_PROMPT}\n\n${userMessage}`

    const message = await generateSimple(prompt, 4500)

    const content = message.content
    if (!content) {
      throw new Error('Unexpected response type')
    }

    const plans = parseAIResponse<SubPlans>(content)
    return NextResponse.json({ plans })
  } catch (error) {
    console.error('Sub plans error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
