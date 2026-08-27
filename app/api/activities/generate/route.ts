export const maxDuration = 300

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server"
import { requireActiveSubscription } from "@/lib/supabase/subscription";
import { parseRequestBody } from "@/lib/validation/request";
import { parseAndValidateAIResponse } from "@/lib/validation/ai-response";
import {
  ACTIVITY_LIMITS,
  ActivitySchema,
  AIActivityContentSchema,
  DURATION_SUFFIX,
} from "@/lib/validation/activity";
import { generateSimple } from "@/lib/ai/deepseek";
import { recordAIUsage } from "@/lib/ai/usage";
import { toSSEResponse } from "@/lib/ai/sse";

/**
 * Bounds come from lib/validation/activity.ts rather than being written out
 * here, because three of these values end up inside the generated Activity and
 * POST /api/activities enforces its own limits on them. When the two lists were
 * independent they disagreed — `subject` was accepted up to 500 characters here
 * and rejected above 200 there — which is a generation the teacher could not
 * save. `duration` reserves room for the suffix appended below for the same
 * reason.
 */
const POSTRequestSchema = z.object({
  grade_level: z.string().min(1).max(100),
  subject: z.string().min(1).max(ACTIVITY_LIMITS.subject),
  duration: z
    .string()
    .min(1)
    .max(ACTIVITY_LIMITS.duration - DURATION_SUFFIX.length),
  activity_type: z.string().min(1).max(ACTIVITY_LIMITS.activity_type),
  materials: z.string().max(5_000).optional().default(''),
  topic: z.string().max(500).optional(),
});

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
    const { grade_level, subject, duration, activity_type, materials, topic } =
      body;

    const prompt = `You are an experienced elementary teacher creating engaging classroom activities.

Generate a ${duration}-minute ${activity_type} activity for grade ${grade_level} ${subject}.
${topic ? `Focus on: ${topic}` : ""}
Materials available: ${materials}

Provide:
1. Activity Title (creative and engaging)
2. Step-by-step Instructions (clear and detailed)
3. Materials List (specific items needed)
4. Assessment Strategy (how to check understanding)
5. Differentiation Ideas (support for struggling students and extensions for advanced)

Format as JSON:
{
  "title": "...",
  "subject": "${subject}",
  "duration": "${duration} min",
  "activity_type": "${activity_type}",
  "instructions": "...",
  "materials": "...",
  "assessment": "...",
  "differentiation": "..."
}

Every value must be a single plain string. Do not use arrays or nested objects
anywhere in the response — a multi-item list belongs in one string with each
item on its own line.

Keep it practical, classroom-tested, and age-appropriate for grade ${grade_level}.`;

    // Not streamed. The browser's readSSEStream() accumulates the whole body
    // before parsing it, so streaming never produced a progressive render here
    // — it only meant the model's raw JSON reached the client with nothing
    // having checked its shape. Generating in one call lets the validation
    // below run server-side, where it can refuse a bad response instead of
    // handing the teacher an activity that cannot be saved or refined. The
    // system prompt is identical to the one generateStreamSimple used.
    const response = await generateSimple(prompt, 1500, undefined, { tier: 'pro', json: true });

    // Logged before validation on purpose: OpenRouter has already billed for
    // this call, and a response we go on to reject must not disappear from
    // api_usage. recordAIUsage never throws.
    await recordAIUsage({
      userId: user.id,
      actionType: "activity",
      usage: response.usage,
      model: response.model,
      route: "/api/activities/generate",
    });

    // Coerces the model's answer into the strings the Activity type promises.
    // A list where a paragraph was asked for is flattened rather than refused;
    // a section the model skipped entirely is a 502, because an empty field is
    // an activity the teacher cannot save and we will not invent one for them.
    const { data: content, response: aiInvalid } = parseAndValidateAIResponse(
      response.content || "",
      AIActivityContentSchema,
      "activities/generate",
    );
    if (aiInvalid) return aiInvalid;

    const activity = {
      title: content.title,
      // The request's own values, not the model's echo of them. The client
      // feeds these back into its Subject / Duration / Activity Type selects,
      // so they have to be exactly what was asked for.
      subject,
      duration: `${duration}${DURATION_SUFFIX}`,
      activity_type,
      instructions: content.instructions,
      materials: content.materials,
      assessment: content.assessment,
      differentiation: content.differentiation,
    };

    // The invariant this route now owns: anything it returns is something POST
    // /api/activities accepts. Both sides check the same ActivitySchema, so
    // this cannot fail today — it is here to fail loudly in the logs if someone
    // later changes one of the two schemas and not the other, which is exactly
    // how the original bug reached production.
    const saveable = ActivitySchema.safeParse(activity);
    if (!saveable.success) {
      console.error(
        "[activities/generate] built an activity that POST /api/activities would reject:",
        saveable.error.flatten().fieldErrors,
      );
      return NextResponse.json(
        {
          error:
            "The generated activity was incomplete. Please try generating again.",
        },
        { status: 502 },
      );
    }

    return toSSEResponse(JSON.stringify(saveable.data));
  } catch (error) {
    console.error("Activity generation error:", error);
    return NextResponse.json(
      { error: "Failed to generate activity" },
      { status: 500 },
    );
  }
}
