import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateWithClaude } from "@/lib/ai/deepseek";
import { handleAPIError, parseAIResponse } from "@/lib/api-utils";
import { requireActiveSubscription } from '@/lib/supabase/subscription'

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

IMPORTANT: Set fields to null if no relevant information was provided. Do NOT invent content.`;

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const subscriptionBlock = await requireActiveSubscription(supabase, user.id)
    if (subscriptionBlock) return subscriptionBlock

    const body = await request.json();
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
      
      // Legacy support (for old form)
      grade_level,
      notes,
    } = body;

    // Support both new and old form field names
    const finalGradeLevel = gradeLevel || grade_level || "Elementary";
    const finalSubjects = subjects || "";

    if (!finalSubjects) {
      return NextResponse.json(
        { error: "Subjects are required" },
        { status: 400 },
      );
    }

    // Build comprehensive prompt with all available information
    let userMessage = `Create substitute teacher plans for:

=== BASIC INFO ===
${teacherName ? `Teacher: ${teacherName}` : ""}
Grade Level: ${finalGradeLevel}
${date ? `Date(s): ${date}` : ""}
Duration: ${duration || "Full Day"}
School Hours: ${startTime || "8:00"} - ${endTime || "3:00"}

=== SCHEDULE & SUBJECTS ===
Subjects to Cover: ${finalSubjects}
${specials ? `Specials: ${specials}${specialsTime ? ` at ${specialsTime}` : ""}` : ""}
${lunchTime ? `Lunch: ${lunchTime}` : ""}
${recessTime ? `Recess: ${recessTime}` : ""}`;

    // Add classroom management if provided
    if (behaviorSystem || rewards || consequences || helperStudents) {
      userMessage += `

=== CLASSROOM MANAGEMENT ===`;
      if (behaviorSystem) userMessage += `\nBehavior System: ${behaviorSystem}`;
      if (rewards) userMessage += `\nRewards: ${rewards}`;
      if (consequences) userMessage += `\nConsequences: ${consequences}`;
      if (helperStudents) userMessage += `\nHelper Students: ${helperStudents}`;
    }

    // Add student needs if provided
    if (medicalAlerts || allergies || iepAccommodations || behaviorPlans || studentsWhoLeave) {
      userMessage += `

=== CRITICAL STUDENT NEEDS (MUST BE INCLUDED IN SUB TIPS) ===`;
      if (medicalAlerts) userMessage += `\n⚠️ MEDICAL ALERTS: ${medicalAlerts}`;
      if (allergies) userMessage += `\n⚠️ ALLERGIES: ${allergies}`;
      if (iepAccommodations) userMessage += `\nIEP/504 Accommodations: ${iepAccommodations}`;
      if (behaviorPlans) userMessage += `\nBehavior Plans: ${behaviorPlans}`;
      if (studentsWhoLeave) userMessage += `\nStudents Who Leave for Services: ${studentsWhoLeave}`;
    }

    // Add procedures if provided
    if (bathroomPolicy || lunchProcedure || dismissalProcedure || morningArrival) {
      userMessage += `

=== ROUTINES & PROCEDURES ===`;
      if (morningArrival) userMessage += `\nMorning Arrival: ${morningArrival}`;
      if (bathroomPolicy) userMessage += `\nBathroom Policy: ${bathroomPolicy}`;
      if (lunchProcedure) userMessage += `\nLunch Procedure: ${lunchProcedure}`;
      if (dismissalProcedure) userMessage += `\nDismissal Procedure: ${dismissalProcedure}`;
    }

    // Add emergency info if provided
    if (neighboringTeacher || officeExtension || nurseLocation || emergencyProcedures) {
      userMessage += `

=== EMERGENCY CONTACTS (MUST BE IN SUB TIPS) ===`;
      if (neighboringTeacher) userMessage += `\nNeighboring Teacher for Help: ${neighboringTeacher}`;
      if (officeExtension) userMessage += `\nOffice: ${officeExtension}`;
      if (nurseLocation) userMessage += `\nNurse: ${nurseLocation}`;
      if (emergencyProcedures) userMessage += `\nEmergency Procedures: ${emergencyProcedures}`;
    }

    // Add technology if provided
    if (computerPassword || projectorInstructions || appsAndSites) {
      userMessage += `

=== TECHNOLOGY ===`;
      if (computerPassword) userMessage += `\nComputer Login: ${computerPassword}`;
      if (projectorInstructions) userMessage += `\nProjector: ${projectorInstructions}`;
      if (appsAndSites) userMessage += `\nApps/Websites: ${appsAndSites}`;
    }

    // Add duties if provided
    if (morningDuty || lunchDuty || recessDuty || dismissalDuty) {
      userMessage += `

=== DUTY ASSIGNMENTS (MUST BE IN SUB TIPS) ===`;
      if (morningDuty) userMessage += `\nMorning Duty: ${morningDuty}`;
      if (lunchDuty) userMessage += `\nLunch Duty: ${lunchDuty}`;
      if (recessDuty) userMessage += `\nRecess Duty: ${recessDuty}`;
      if (dismissalDuty) userMessage += `\nDismissal Duty: ${dismissalDuty}`;
    }

    // Add additional notes if provided
    const finalNotes = additionalNotes || notes;
    if (finalNotes && finalNotes.trim()) {
      userMessage += `

=== ADDITIONAL NOTES FROM TEACHER ===
${finalNotes}`;
    }

    userMessage += `

=== INSTRUCTIONS ===
Generate complete lesson plans for the subjects listed.
- Use the EXACT times, names, and details provided above
- ONLY include sections where I provided information
- Set sections to null if I didn't provide that info
- Do NOT make up routines, procedures, or details I didn't give you
- Keep medical alerts, emergency contacts, duties, etc. in their SEPARATE sections`;

    const response = await generateWithClaude(SYSTEM_PROMPT, userMessage, 4500);
    const plans = parseAIResponse(response.content);

    return NextResponse.json({
      plans,
      usage: response.usage,
    });
  } catch (error) {
    return handleAPIError(error);
  }
}
