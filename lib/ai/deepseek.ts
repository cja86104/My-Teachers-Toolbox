import OpenAI from "openai";

const deepseek = new OpenAI({
  apiKey: process.env.DEEPSEEK_API_KEY!,
  baseURL: "https://api.deepseek.com",
});

export const MODEL = "deepseek-chat";

export interface AIResponse {
  content: string;
  usage: {
    input_tokens: number;
    output_tokens: number;
  };
}

export async function generateWithAI(
  systemPrompt: string,
  userMessage: string,
  maxTokens: number = 4000
): Promise<AIResponse> {
  try {
    const response = await deepseek.chat.completions.create({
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
      },
    };
  } catch (error) {
    console.error("DeepSeek API error:", error);
    throw new Error("Failed to generate content with DeepSeek");
  }
}

export async function generateStreamWithAI(
  systemPrompt: string,
  userMessage: string,
  maxTokens: number = 4000
): Promise<ReadableStream> {
  try {
    const stream = await deepseek.chat.completions.create({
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
    console.error("DeepSeek streaming error:", error);
    throw new Error("Failed to stream content with DeepSeek");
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
