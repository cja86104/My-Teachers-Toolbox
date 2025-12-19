import Anthropic from "@anthropic-ai/sdk";

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

interface ClaudeResponse {
  content: Array<{
    type: string;
    text?: string;
  }>;
  usage: {
    input_tokens: number;
    output_tokens: number;
    cache_creation_input_tokens?: number;
    cache_read_input_tokens?: number;
  };
}

export async function generateWithClaude(
  prompt: string,
  userId: string,
): Promise<ClaudeResponse> {
  const response = await anthropic.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 8000, // Reduced from 32000 - plenty for concise lesson plans
    temperature: 1,
    system: [
      {
        type: "text",
        text: `You are an expert elementary education curriculum designer creating CONCISE, practical lesson plans for grades K-5.

Create plans that are:
1. BRIEF - Each description is 1-3 sentences maximum
2. ACTIONABLE - Teachers can implement immediately  
3. REALISTIC - Include time for transitions and real classroom flow
4. PRACTICAL - Use common classroom materials
5. STANDARDS-ALIGNED - Clear connection to standards
6. DIFFERENTIATED - Quick strategies for all learners

CRITICAL: Keep all text concise. No lengthy paragraphs. Use bullet points where appropriate.

Always respond with valid JSON only, no markdown formatting, no code blocks, no preamble.`,
        cache_control: { type: "ephemeral" },
      },
    ],
    messages: [
      {
        role: "user",
        content: prompt,
      },
    ],
  });

  return response as ClaudeResponse;
}

export async function generateWithHaiku(
  prompt: string,
): Promise<ClaudeResponse> {
  const response = await anthropic.messages.create({
    model: "claude-haiku-4-20250514",
    max_tokens: 1000,
    temperature: 1,
    messages: [
      {
        role: "user",
        content: prompt,
      },
    ],
  });

  return response as ClaudeResponse;
}

export async function checkBudget(
  userId: string,
  supabase: any,
): Promise<number> {
  const { data: apiUsage } = await supabase
    .from("api_usage")
    .select("cost_usd")
    .eq("user_id", userId)
    .gte(
      "created_at",
      new Date(
        new Date().getFullYear(),
        new Date().getMonth(),
        1,
      ).toISOString(),
    );

  const totalCost =
    apiUsage?.reduce(
      (sum: number, record: any) => sum + Number(record.cost_usd),
      0,
    ) || 0;
  return totalCost;
}
