import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server"
import { requireActiveSubscription } from "@/lib/supabase/subscription";
import { generateWithClaude } from "@/lib/ai/deepseek";
import { handleAPIError, parseAIResponse } from "@/lib/api-utils";

const SYSTEM_PROMPT = `You are an expert at teacher-parent communication, helping teachers write professional, effective emails to parents.

Your role is to create emails that:
1. Are warm yet professional in tone
2. Clearly communicate the purpose
3. Include specific details and examples
4. Invite partnership and collaboration
5. End with clear next steps or calls to action

Email types you handle:
- Positive news and celebrations
- Behavior concerns (constructive, solution-focused)
- Academic concerns (supportive, specific)
- Event invitations and reminders
- Progress updates
- Meeting requests
- General communications

Output format: Return ONLY valid JSON with this structure:
{
  "email": {
    "subject": "Clear, specific subject line",
    "greeting": "Appropriate greeting",
    "body": "Full email body with proper formatting and paragraphs",
    "closing": "Professional closing",
    "signature": "[Teacher Name]"
  },
  "alternativeSubjects": ["Option 2", "Option 3"],
  "toneCheck": {
    "intended": "The tone this email conveys",
    "tips": "Tips for maintaining appropriate tone"
  },
  "followUpReminder": "When to follow up if no response",
  "documentationNote": "What to record about this communication"
}

Be PROFESSIONAL, WARM, and PARTNERSHIP-FOCUSED. Parents are partners in education.`;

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
      grade_level,
      email_type,
      student_name,
      situation,
      tone,
      specific_details,
    } = body;

    if (!email_type || !situation) {
      return NextResponse.json(
        { error: "Email type and situation are required" },
        { status: 400 },
      );
    }

    const userMessage = `Write a parent email:

Grade Level: ${grade_level}
Email Type: ${email_type}
${student_name ? `Student: ${student_name}` : ""}
Situation: ${situation}
${tone ? `Desired Tone: ${tone}` : ""}
${specific_details ? `Specific Details to Include: ${specific_details}` : ""}

Create a professional, ready-to-send email.`;

    const response = await generateWithClaude(SYSTEM_PROMPT, userMessage, 2500);
    const email = parseAIResponse(response.content);

    return NextResponse.json({
      email,
      usage: response.usage,
    });
  } catch (error) {
    return handleAPIError(error);
  }
}
