import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import Anthropic from "@anthropic-ai/sdk";

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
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

    const body = await request.json();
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

Keep it practical, classroom-tested, and age-appropriate for grade ${grade_level}.`;

    const message = await anthropic.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 1500,
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
    });

    const responseText =
      message.content[0].type === "text" ? message.content[0].text : "";

    // Parse JSON from response
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error("Failed to parse activity from AI response");
    }

    const activity = JSON.parse(jsonMatch[0]);

    return NextResponse.json({ activity });
  } catch (error) {
    console.error("Activity generation error:", error);
    return NextResponse.json(
      { error: "Failed to generate activity" },
      { status: 500 },
    );
  }
}
