export const maxDuration = 120

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { generateWithAI } from "@/lib/ai/deepseek";
import { recordAIUsage } from "@/lib/ai/usage";
import { handleAPIError, parseAIResponse } from "@/lib/api-utils";
import { requireActiveSubscription } from '@/lib/supabase/subscription'
import { parseRequestBody } from '@/lib/validation/request'

const POSTRequestSchema = z.object({
  text: z.string().min(1).max(50_000),
  target_language: z.string().min(1).max(100),
  context: z.string().max(5_000).optional(),
  formality: z.string().max(100).optional(),
})

const SYSTEM_PROMPT = `You are a professional translator specializing in educational communications between teachers and families.

Your role is to provide translations that:
1. Are accurate and culturally appropriate
2. Maintain the professional yet warm tone of education communications
3. Use appropriate formality levels for parent communication
4. Preserve the meaning and intent of the original message
5. Are easy for parents to understand (avoid educational jargon)

Output format: Return ONLY valid JSON with this structure:
{
  "translation": {
    "targetLanguage": "Language translated to",
    "translatedText": "The full translated text",
    "formality": "formal|semi-formal|informal"
  },
  "culturalNotes": [
    "Any cultural considerations for this communication"
  ],
  "alternativePhrases": [
    {
      "original": "Phrase from original",
      "alternative": "Alternative translation option",
      "context": "When to use this alternative"
    }
  ],
  "keyTerms": [
    {
      "english": "Educational term in English",
      "translated": "How it's translated",
      "explanation": "Brief explanation of the term"
    }
  ],
  "readabilityCheck": {
    "level": "Easy to understand|Moderate|Complex",
    "suggestion": "Any simplification suggestions"
  }
}

Be ACCURATE and CULTURALLY SENSITIVE. These translations help families engage with their children's education.`;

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
    const { text, target_language, context, formality } = body;

    const userMessage = `Translate this educational communication:

Text to Translate:
${text}

Target Language: ${target_language}
${context ? `Context: ${context}` : "Context: General parent communication"}
${formality ? `Formality Level: ${formality}` : "Formality Level: Semi-formal (professional but warm)"}

Provide an accurate, culturally appropriate translation.`;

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
      route: "/api/emergency/translate",
    });
    const translation = parseAIResponse(response.content);

    return NextResponse.json({
      translation,
      usage: response.usage,
      model: response.model,
    });
  } catch (error) {
    return handleAPIError(error);
  }
}
