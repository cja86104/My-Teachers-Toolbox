import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateWithClaude } from "@/lib/ai/anthropic";
import { handleAPIError, parseAIResponse } from "@/lib/api-utils";

const SYSTEM_PROMPT = `You are a school health documentation specialist helping teachers create accurate medical logs and health records.

Your role is to help document:
1. Student health incidents accurately and completely
2. Symptoms, timing, and progression
3. Actions taken and treatments given
4. Parent/nurse communications
5. Follow-up requirements

Output format: Return ONLY valid JSON with this structure:
{
  "medicalLog": {
    "studentIdentifier": "Description without real name",
    "dateTime": "When symptoms/incident occurred",
    "symptoms": ["Symptom 1", "Symptom 2"],
    "severity": "mild|moderate|severe",
    "vitalSigns": "If taken (temperature, etc.)",
    "actionsTaken": ["Action 1", "Action 2"],
    "medicationsGiven": "Any medications administered",
    "nurseConsulted": "Yes/No and outcome",
    "parentContacted": "Yes/No and response",
    "disposition": "Stayed in class|Sent to nurse|Sent home|Called 911",
    "returnToClassTime": "If applicable",
    "followUpNeeded": "Any required follow-up",
    "restrictions": "Any activity restrictions"
  },
  "nurseNote": "Summary for school nurse records",
  "parentCommunication": "Suggested message to parents",
  "documentationReminders": ["Required form 1", "Required form 2"]
}

Be ACCURATE and THOROUGH. Medical documentation must be precise and complete.`;

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const {
      grade_level,
      symptoms,
      incident_description,
      actions_taken,
      time_occurred,
    } = body;

    if (!symptoms && !incident_description) {
      return NextResponse.json(
        { error: "Symptoms or incident description required" },
        { status: 400 },
      );
    }

    const userMessage = `Help me document this student health situation:

Grade Level: ${grade_level}
Time: ${time_occurred || "Today"}
Symptoms/Issue: ${symptoms || incident_description}
${incident_description && symptoms ? `Additional Details: ${incident_description}` : ""}
${actions_taken ? `Actions Already Taken: ${actions_taken}` : ""}

Create a complete medical log entry.`;

    const response = await generateWithClaude(SYSTEM_PROMPT, userMessage, 2500);
    const log = parseAIResponse(response.content);

    return NextResponse.json({
      log,
      usage: response.usage,
    });
  } catch (error) {
    return handleAPIError(error);
  }
}
