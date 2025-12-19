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
  // Try to extract JSON from the response
  let jsonText = text.trim();

  // Remove markdown code blocks if present
  if (jsonText.startsWith("```json")) {
    jsonText = jsonText.slice(7);
  } else if (jsonText.startsWith("```")) {
    jsonText = jsonText.slice(3);
  }

  if (jsonText.endsWith("```")) {
    jsonText = jsonText.slice(0, -3);
  }

  jsonText = jsonText.trim();

  try {
    return JSON.parse(jsonText) as T;
  } catch (e) {
    console.error("Failed to parse AI response:", text);
    throw new SyntaxError("Failed to parse AI response as JSON");
  }
}
