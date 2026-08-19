// Shared OpenRouter client for DeepSeek V3 chat completions.
// Pins the upstream provider order (deepseek -> novita -> fireworks) and
// applies a 90-second per-request timeout via AbortController so callers
// inherit predictable latency and a hard ceiling on hung providers.

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";
const REQUEST_TIMEOUT_MS = 90_000;
const PROVIDER_ORDER: readonly string[] = ["deepseek", "novita", "fireworks"];

export const MODEL = "deepseek/deepseek-chat";

export interface AIResponse {
  content: string;
  usage: AIUsage;
}

// Token counts plus, when OpenRouter reports it, the real dollar amount that
// provider charged for the call.
//
// `cost_usd` is OpenRouter's own figure, not an estimate. It is null when the
// upstream response omitted it (older providers, or a request that failed
// before accounting ran), in which case callers fall back to
// lib/utils/cost-calculator.ts. Preferring the reported number matters because
// the calculator is pinned to one provider's rates while PROVIDER_ORDER can
// fall through to novita or fireworks, which price differently.
export interface AIUsage {
  input_tokens: number;
  output_tokens: number;
  cache_creation_input_tokens: number;
  cache_read_input_tokens: number;
  cost_usd: number | null;
}

interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

interface ProviderRoutingPreferences {
  order: readonly string[];
  allow_fallbacks: boolean;
}

// OpenRouter's usage-accounting opt-in. Without it the API returns no usage
// object on streaming responses at all, which is why streamed routes had no
// cost data to log. See https://openrouter.ai/docs/use-cases/usage-accounting
interface UsageAccountingPreference {
  include: boolean;
}

interface ChatCompletionRequestBody {
  model: string;
  max_tokens: number;
  stream?: boolean;
  temperature?: number;
  messages: ChatMessage[];
  provider: ProviderRoutingPreferences;
  usage: UsageAccountingPreference;
}

interface RequestController {
  signal: AbortSignal;
  cleanup: () => void;
  timedOut: () => boolean;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function readNumber(source: Record<string, unknown>, key: string): number {
  const v = source[key];
  return typeof v === "number" && Number.isFinite(v) ? v : 0;
}

function readString(source: Record<string, unknown>, key: string): string | null {
  const v = source[key];
  return typeof v === "string" ? v : null;
}

function extractMessageContent(payload: unknown): string {
  if (!isRecord(payload)) return "";
  const choices = payload["choices"];
  if (!Array.isArray(choices) || choices.length === 0) return "";
  const first = choices[0];
  if (!isRecord(first)) return "";
  const message = first["message"];
  if (!isRecord(message)) return "";
  return readString(message, "content") ?? "";
}

function emptyUsage(): AIUsage {
  return {
    input_tokens: 0,
    output_tokens: 0,
    cache_creation_input_tokens: 0,
    cache_read_input_tokens: 0,
    cost_usd: null,
  };
}

// Reads OpenRouter's optional numeric fields without coercing a missing value
// to 0 — a cost of 0 and an unreported cost are different facts, and logging
// the second as the first would understate spend silently.
function readOptionalNumber(
  source: Record<string, unknown>,
  key: string
): number | null {
  const v = source[key];
  return typeof v === "number" && Number.isFinite(v) ? v : null;
}

function extractUsage(payload: unknown): AIUsage {
  if (!isRecord(payload)) return emptyUsage();
  const usage = payload["usage"];
  if (!isRecord(usage)) return emptyUsage();

  // OpenRouter nests the cache-hit count under prompt_tokens_details when the
  // provider reports one.
  const details = usage["prompt_tokens_details"];
  const cachedTokens = isRecord(details) ? readNumber(details, "cached_tokens") : 0;

  return {
    input_tokens: readNumber(usage, "prompt_tokens"),
    output_tokens: readNumber(usage, "completion_tokens"),
    cache_creation_input_tokens: 0,
    cache_read_input_tokens: cachedTokens,
    cost_usd: readOptionalNumber(usage, "cost"),
  };
}

// True when an SSE chunk is the trailing usage-accounting message. OpenRouter
// sends it as the last data event before [DONE], with an empty choices array.
function hasUsagePayload(payload: unknown): boolean {
  return isRecord(payload) && isRecord(payload["usage"]);
}

function extractDeltaContent(payload: unknown): string {
  if (!isRecord(payload)) return "";
  const choices = payload["choices"];
  if (!Array.isArray(choices) || choices.length === 0) return "";
  const first = choices[0];
  if (!isRecord(first)) return "";
  const delta = first["delta"];
  if (!isRecord(delta)) return "";
  return readString(delta, "content") ?? "";
}

function buildHeaders(): HeadersInit {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    throw new Error("OPENROUTER_API_KEY is not configured");
  }
  return {
    Authorization: `Bearer ${apiKey}`,
    "Content-Type": "application/json",
    "HTTP-Referer": process.env.NEXT_PUBLIC_APP_URL || "https://myteacherstoolbox.com",
    "X-Title": "My Teachers Toolbox",
  };
}

function buildRequestBody(
  systemPrompt: string,
  userMessage: string,
  maxTokens: number,
  stream: boolean,
  temperature: number | undefined
): ChatCompletionRequestBody {
  const body: ChatCompletionRequestBody = {
    model: MODEL,
    max_tokens: maxTokens,
    stream,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userMessage },
    ],
    provider: {
      order: PROVIDER_ORDER,
      allow_fallbacks: true,
    },
    usage: { include: true },
  };
  if (typeof temperature === "number") {
    body.temperature = temperature;
  }
  return body;
}

function startRequestTimeout(): RequestController {
  const controller = new AbortController();
  let timedOut = false;
  const id = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, REQUEST_TIMEOUT_MS);
  return {
    signal: controller.signal,
    cleanup: () => clearTimeout(id),
    timedOut: () => timedOut,
  };
}

function wrapTransportError(error: unknown, timedOut: boolean): Error {
  if (timedOut) {
    return new Error("AI request timed out after 90 seconds");
  }
  if (error instanceof Error) {
    if (error.name === "AbortError") {
      return new Error("AI request timed out after 90 seconds");
    }
    return new Error(`AI request failed (network): ${error.message}`);
  }
  return new Error("AI request failed (network): unknown error");
}

async function readResponseText(response: Response): Promise<string> {
  try {
    return await response.text();
  } catch {
    return "";
  }
}

async function postChatCompletion(
  body: ChatCompletionRequestBody,
  ctl: RequestController,
  context: "request" | "stream"
): Promise<Response> {
  let response: Response;
  try {
    response = await fetch(OPENROUTER_URL, {
      method: "POST",
      headers: buildHeaders(),
      body: JSON.stringify(body),
      signal: ctl.signal,
    });
  } catch (error) {
    ctl.cleanup();
    console.error(`OpenRouter ${context} transport error:`, error);
    throw wrapTransportError(error, ctl.timedOut());
  }

  if (!response.ok) {
    const errorBody = await readResponseText(response);
    ctl.cleanup();
    console.error(
      `OpenRouter ${context} non-2xx ${response.status} ${response.statusText}:`,
      errorBody
    );
    const detail = errorBody.length > 0 ? `: ${errorBody.slice(0, 500)}` : "";
    throw new Error(
      `AI ${context} failed with status ${response.status} ${response.statusText}${detail}`
    );
  }

  return response;
}

export async function generateWithAI(
  systemPrompt: string,
  userMessage: string,
  maxTokens: number = 4000,
  temperature?: number
): Promise<AIResponse> {
  const ctl = startRequestTimeout();
  const body = buildRequestBody(systemPrompt, userMessage, maxTokens, false, temperature);
  const response = await postChatCompletion(body, ctl, "request");

  let payload: unknown;
  try {
    payload = await response.json();
  } catch (error) {
    ctl.cleanup();
    console.error("OpenRouter response parse error:", error);
    throw new Error("AI request returned invalid JSON");
  }
  ctl.cleanup();

  return {
    content: extractMessageContent(payload),
    usage: extractUsage(payload),
  };
}

export async function generateJSONWithAI(
  systemPrompt: string,
  userMessage: string,
  maxTokens: number = 4000,
  temperature?: number
): Promise<AIResponse> {
  const jsonSystemPrompt = `${systemPrompt}

CRITICAL: Always respond with valid JSON only. No markdown formatting, no code blocks, no preamble or explanation. Just the raw JSON object.`;
  return generateWithAI(jsonSystemPrompt, userMessage, maxTokens, temperature);
}

export async function generateSimple(
  userMessage: string,
  maxTokens: number = 4000,
  temperature?: number
): Promise<AIResponse> {
  return generateWithAI(
    "You are a helpful assistant. Always respond with valid JSON when the user requests JSON format.",
    userMessage,
    maxTokens,
    temperature
  );
}

// Invoked once, after the last content chunk, with whatever usage OpenRouter
// reported for the call. Awaited before the stream closes so a logging write
// cannot be cut short by the serverless runtime tearing down the invocation
// once the response completes.
export type UsageReporter = (usage: AIUsage) => void | Promise<void>;

export async function generateStreamWithAI(
  systemPrompt: string,
  userMessage: string,
  maxTokens: number = 4000,
  temperature?: number,
  onUsage?: UsageReporter
): Promise<ReadableStream<string>> {
  const ctl = startRequestTimeout();
  const body = buildRequestBody(systemPrompt, userMessage, maxTokens, true, temperature);
  const response = await postChatCompletion(body, ctl, "stream");

  const upstream = response.body;
  if (!upstream) {
    ctl.cleanup();
    throw new Error("AI streaming response had no body");
  }

  return new ReadableStream<string>({
    async start(controller) {
      const reader = upstream.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let finished = false;
      let observedUsage: AIUsage | null = null;

      try {
        while (!finished) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          let separatorIndex = buffer.indexOf("\n\n");
          while (separatorIndex !== -1) {
            const eventBlock = buffer.slice(0, separatorIndex);
            buffer = buffer.slice(separatorIndex + 2);

            for (const rawLine of eventBlock.split("\n")) {
              if (!rawLine.startsWith("data:")) continue;
              const data = rawLine.slice(5).trim();
              if (data.length === 0) continue;
              if (data === "[DONE]") {
                finished = true;
                break;
              }
              try {
                const parsed: unknown = JSON.parse(data);

                // The usage-accounting chunk carries an empty choices array,
                // so it yields no delta and is safe to inspect alongside
                // ordinary content chunks rather than in a separate branch.
                if (hasUsagePayload(parsed)) {
                  observedUsage = extractUsage(parsed);
                }

                const piece = extractDeltaContent(parsed);
                if (piece.length > 0) {
                  controller.enqueue(piece);
                }
              } catch (parseError) {
                console.error(
                  "OpenRouter stream chunk parse error:",
                  parseError,
                  data
                );
              }
            }

            if (finished) break;
            separatorIndex = buffer.indexOf("\n\n");
          }
        }

        // Reported before close(), not after. Once the stream closes the
        // response is complete and the platform is free to reclaim the
        // invocation, which would drop an in-flight usage write. The client
        // has already received every content token at this point, so the only
        // cost is one insert's worth of delay on end-of-stream.
        // Called even when the provider reported nothing, passing zeroed
        // counts. A logged row with 0 tokens is a visible signal that
        // accounting was missing for that call; skipping the call entirely
        // would hide the same fact as an absent row, which is exactly the
        // blind spot this change exists to remove.
        if (onUsage) {
          try {
            await onUsage(observedUsage ?? emptyUsage());
          } catch (usageError) {
            // Never let logging break a completed generation.
            console.error("OpenRouter stream usage reporter failed:", usageError);
          }
        }

        controller.close();
      } catch (error) {
        console.error("OpenRouter stream read error:", error);
        if (ctl.timedOut() || (error instanceof Error && error.name === "AbortError")) {
          controller.error(new Error("AI request timed out after 90 seconds"));
        } else if (error instanceof Error) {
          controller.error(new Error(`AI streaming failed: ${error.message}`));
        } else {
          controller.error(new Error("AI streaming failed: unknown error"));
        }
      } finally {
        ctl.cleanup();
        try {
          reader.releaseLock();
        } catch {
          // Reader already released by an upstream cancel — safe to ignore.
        }
      }
    },
    cancel() {
      ctl.cleanup();
    },
  });
}

// Streaming counterpart to generateSimple — same default system prompt,
// yields a ReadableStream<string> of content chunks instead of a single
// awaited AIResponse. Used by routes that stream raw AI output straight
// through to the client with no server-side post-processing.
export async function generateStreamSimple(
  userMessage: string,
  maxTokens: number = 4000,
  temperature?: number,
  onUsage?: UsageReporter
): Promise<ReadableStream<string>> {
  return generateStreamWithAI(
    "You are a helpful assistant. Always respond with valid JSON when the user requests JSON format.",
    userMessage,
    maxTokens,
    temperature,
    onUsage
  );
}
