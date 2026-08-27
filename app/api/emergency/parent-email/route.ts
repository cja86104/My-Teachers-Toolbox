export const maxDuration = 120

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server"
import { requireActiveSubscription } from "@/lib/supabase/subscription";
import { generateWithAI } from "@/lib/ai/deepseek";
import { recordAIUsage } from "@/lib/ai/usage";
import { handleAPIError, parseAIResponse } from "@/lib/api-utils";
import { parseRequestBody } from "@/lib/validation/request";

const POSTRequestSchema = z.object({
  grade_level: z.string().max(100).optional().default(''),
  email_type: z.string().min(1).max(100),
  student_name: z.string().max(500).optional(),
  situation: z.string().max(5_000).optional(),
  tone: z.string().max(100).optional(),
  specific_details: z.string().max(5_000).optional(),
});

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

    const { data: body, response: invalid } = await parseRequestBody(
      request,
      POSTRequestSchema,
    );
    if (invalid) return invalid;
    const {
      grade_level,
      email_type,
      student_name,
      situation,
      tone,
      specific_details,
    } = body;

    // Accept either 'situation' or 'specific_details' — the component sends specific_details
    const resolvedSituation = (situation || specific_details || '').trim();

    if (!resolvedSituation) {
      return NextResponse.json(
        { error: "Email type and situation details are required" },
        { status: 400 },
      );
    }

    const userMessage = `Write a parent email:

Grade Level: ${grade_level}
Email Type: ${email_type}
${student_name ? `Student: ${student_name}` : ""}
Situation: ${resolvedSituation}
${tone ? `Desired Tone: ${tone}` : ""}

Create a professional, ready-to-send email.`;

    const response = await generateWithAI(SYSTEM_PROMPT, userMessage, 2500, undefined, { tier: 'bilingual', json: true });

    // Cost/usage audit trail. Recorded immediately after the call because
    // the OpenRouter bill is incurred here — a parse failure further down
    // does not make the spend disappear, and must not hide it from
    // api_usage. recordAIUsage never throws.
    await recordAIUsage({
      userId: user.id,
      actionType: "document_generation",
      usage: response.usage,
      model: response.model,
      route: "/api/emergency/parent-email",
    });

    type EmailObj = {
      email?: {
        subject?: string;
        greeting?: string;
        body?: string;
        closing?: string;
        signature?: string;
      };
    };

    const emailObj = parseAIResponse<EmailObj>(response.content);

    // Build a formatted plain-text email string for direct display in the component
    const e = emailObj?.email ?? {};
    const emailText = [
      e.subject ? `Subject: ${e.subject}` : '',
      '',
      e.greeting ?? '',
      '',
      e.body ?? '',
      '',
      e.closing ?? '',
      e.signature ?? '[Teacher Name]',
    ].join('\n').trim();

    return NextResponse.json({
      email: emailText,
      usage: response.usage,
      model: response.model,
    });
  } catch (error) {
    return handleAPIError(error);
  }
}
