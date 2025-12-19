import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateWithClaude } from "@/lib/ai/anthropic";
import { handleAPIError, parseAIResponse } from "@/lib/api-utils";

const SYSTEM_PROMPT = `You are a special education referral specialist helping teachers document student concerns for formal referrals.

Your role is to create referral documentation that:
1. Is objective and data-based
2. Describes observable behaviors and academic performance
3. Documents interventions already tried
4. Provides clear rationale for referral
5. Meets legal and district requirements

Types of referrals you assist with:
- Special Education evaluation
- 504 Plan consideration
- RTI/MTSS tier movement
- Counseling services
- Speech/Language services
- Occupational therapy
- Gifted services
- Behavior intervention

Output format: Return ONLY valid JSON with this structure:
{
  "referralType": "Type of referral",
  "studentProfile": {
    "gradeLevel": "Grade",
    "referralReason": "Primary concern summary",
    "durationOfConcern": "How long this has been observed"
  },
  "areasOfConcern": [
    {
      "area": "Academic/Behavioral/Social-Emotional/Speech/Motor/etc.",
      "specificConcerns": ["Observable concern 1", "Observable concern 2"],
      "impactOnLearning": "How this affects the student's education"
    }
  ],
  "currentPerformance": {
    "academicLevels": "Current performance data",
    "behavioralObservations": "Objective behavioral data",
    "comparedToPeers": "How student compares to grade-level expectations"
  },
  "interventionsTried": [
    {
      "intervention": "What was tried",
      "duration": "How long it was implemented",
      "fidelity": "How consistently it was used",
      "result": "Outcome/effectiveness"
    }
  ],
  "dataCollected": [
    {
      "type": "Type of data",
      "summary": "What the data shows",
      "attachmentNeeded": "Yes/No - what to attach"
    }
  ],
  "strengthsAndInterests": ["Student strength 1", "Student interest 1"],
  "parentInput": {
    "contactMade": "When parent was contacted",
    "parentConcerns": "What parent has shared",
    "parentConsent": "Status of consent for evaluation"
  },
  "referralNarrative": "Complete written narrative for the referral form",
  "supportingDocuments": ["Document to include 1", "Document to include 2"],
  "nextSteps": ["Immediate next step 1", "Immediate next step 2"],
  "timeline": "Expected timeline for referral process"
}

Be OBJECTIVE and DATA-DRIVEN. Referrals must be factual and well-documented.`;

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
      referral_type,
      concerns,
      interventions_tried,
      data_collected,
      student_strengths,
    } = body;

    if (!referral_type || !concerns) {
      return NextResponse.json(
        { error: "Referral type and concerns are required" },
        { status: 400 },
      );
    }

    const userMessage = `Help me prepare a student referral:

Grade Level: ${grade_level}
Referral Type: ${referral_type}
Concerns: ${concerns}
${interventions_tried ? `Interventions Already Tried: ${interventions_tried}` : ""}
${data_collected ? `Data Collected: ${data_collected}` : ""}
${student_strengths ? `Student Strengths: ${student_strengths}` : ""}

Create a comprehensive referral documentation package.`;

    const response = await generateWithClaude(SYSTEM_PROMPT, userMessage, 4000);
    const referral = parseAIResponse(response.content);

    return NextResponse.json({
      referral,
      usage: response.usage,
    });
  } catch (error) {
    return handleAPIError(error);
  }
}
