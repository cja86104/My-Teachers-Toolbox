import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export class APIError extends Error {
  constructor(
    message: string,
    public statusCode: number = 500,
    public code?: string,
  ) {
    super(message);
    this.name = "APIError";
  }
}

export async function withAuth<T>(
  handler: (
    userId: string,
    supabase: Awaited<ReturnType<typeof createClient>>,
  ) => Promise<T>,
): Promise<T | NextResponse> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      return NextResponse.json(
        { error: "Unauthorized", code: "AUTH_REQUIRED" },
        { status: 401 },
      );
    }

    return await handler(user.id, supabase);
  } catch (error) {
    console.error("Auth wrapper error:", error);
    return NextResponse.json(
      { error: "Authentication failed", code: "AUTH_ERROR" },
      { status: 401 },
    );
  }
}

export function handleAPIError(error: unknown): NextResponse {
  console.error("API Error:", error);

  if (error instanceof APIError) {
    return NextResponse.json(
      { error: error.message, code: error.code },
      { status: error.statusCode },
    );
  }

  if (error instanceof SyntaxError) {
    return NextResponse.json(
      { error: "Invalid JSON response from AI", code: "PARSE_ERROR" },
      { status: 500 },
    );
  }

  const message =
    error instanceof Error ? error.message : "An unexpected error occurred";

  return NextResponse.json(
    { error: message, code: "INTERNAL_ERROR" },
    { status: 500 },
  );
}

export function parseAIResponse<T>(text: string): T {
  let jsonText = text.trim();

  // 1. Strip markdown code fences (anywhere in the string, not just the start)
  const fenceMatch = jsonText.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
  if (fenceMatch) {
    jsonText = fenceMatch[1].trim();
  } else {
    // 2. No fences — find the outermost JSON object or array
    const firstBrace = jsonText.indexOf('{');
    const firstBracket = jsonText.indexOf('[');
    let start = -1;
    if (firstBrace !== -1 && (firstBracket === -1 || firstBrace < firstBracket)) {
      start = firstBrace;
    } else if (firstBracket !== -1) {
      start = firstBracket;
    }

    if (start > 0) {
      // There's preamble text before the JSON — strip it
      jsonText = jsonText.slice(start);
    }

    // Trim any trailing text after the final closing brace/bracket
    const lastBrace = jsonText.lastIndexOf('}');
    const lastBracket = jsonText.lastIndexOf(']');
    const end = Math.max(lastBrace, lastBracket);
    if (end !== -1 && end < jsonText.length - 1) {
      jsonText = jsonText.slice(0, end + 1);
    }
  }

  try {
    return JSON.parse(jsonText) as T;
  } catch (e) {
    console.error("Failed to parse AI response:", text.slice(0, 500));
    throw new SyntaxError("Failed to parse AI response as JSON");
  }
}
