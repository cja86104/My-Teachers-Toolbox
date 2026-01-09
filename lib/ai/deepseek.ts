import OpenAI from "openai";

// Using OpenRouter to access Qwen3 Coder 30B A3B Instruct
// Cost: ~$0.07/M input, ~$0.30/M output via Novita
const openrouter = new OpenAI({
  apiKey: process.env.OPENROUTER_API_KEY!,
  baseURL: "https://openrouter.ai/api/v1",
  defaultHeaders: {
    "HTTP-Referer": process.env.NEXT_PUBLIC_SITE_URL || "https://myteacherstoolbox.com",
    "X-Title": "My Teachers Toolbox",
  },
});

// Qwen3 Coder 30B A3B Instruct - MoE model optimized for structured output
export const MODEL = "qwen/qwen3-coder-30b-a3b-instruct";

export interface AIResponse {
  content: string;
  usage: {
    input_tokens: number;
    output_tokens: number;
    cache_creation_input_tokens: number;
    cache_read_input_tokens: number;
  };
}

export async function generateWithAI(
  systemPrompt: string,
  userMessage: string,
  maxTokens: number = 4000
): Promise<AIResponse> {
  try {
    const response = await openrouter.chat.completions.create({
      model: MODEL,
      max_tokens: maxTokens,
      messages: [
        {
          role: "system",
          content: systemPrompt,
        },
        {
          role: "user",
          content: userMessage,
        },
      ],
    });

    const content = response.choices[0]?.message?.content || "";

    return {
      content,
      usage: {
        input_tokens: response.usage?.prompt_tokens || 0,
        output_tokens: response.usage?.completion_tokens || 0,
        cache_creation_input_tokens: 0,
        cache_read_input_tokens: 0,
      },
    };
  } catch (error) {
    console.error("OpenRouter/DeepSeek API error:", error);
    throw new Error("Failed to generate content with DeepSeek via OpenRouter");
  }
}

export async function generateStreamWithAI(
  systemPrompt: string,
  userMessage: string,
  maxTokens: number = 4000
): Promise<ReadableStream> {
  try {
    const stream = await openrouter.chat.completions.create({
      model: MODEL,
      max_tokens: maxTokens,
      stream: true,
      messages: [
        {
          role: "system",
          content: systemPrompt,
        },
        {
          role: "user",
          content: userMessage,
        },
      ],
    });

    return new ReadableStream({
      async start(controller) {
        for await (const chunk of stream) {
          const content = chunk.choices[0]?.delta?.content;
          if (content) {
            controller.enqueue(content);
          }
        }
        controller.close();
      },
    });
  } catch (error) {
    console.error("OpenRouter/DeepSeek streaming error:", error);
    throw new Error("Failed to stream content with DeepSeek via OpenRouter");
  }
}

// For JSON responses - adds instruction to return valid JSON
export async function generateJSONWithAI(
  systemPrompt: string,
  userMessage: string,
  maxTokens: number = 4000
): Promise<AIResponse> {
  const jsonSystemPrompt = `${systemPrompt}

CRITICAL: Always respond with valid JSON only. No markdown formatting, no code blocks, no preamble or explanation. Just the raw JSON object.`;

  return generateWithAI(jsonSystemPrompt, userMessage, maxTokens);
}

// Backward compatibility aliases
export const generateWithClaude = generateWithAI;
export const generateStreamWithClaude = generateStreamWithAI;

// Simple generation with just a user message (for simpler API routes)
export async function generateSimple(
  userMessage: string,
  maxTokens: number = 4000
): Promise<AIResponse> {
  return generateWithAI(
    "You are a helpful assistant. Always respond with valid JSON when the user requests JSON format.",
    userMessage,
    maxTokens
  );
}
