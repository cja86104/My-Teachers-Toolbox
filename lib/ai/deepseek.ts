// Shared OpenRouter client for text chat completions.
//
// Callers pick a quality tier, not a model id; this module owns the
// tier -> model and tier -> provider-order mapping. A 90-second per-request
// timeout is applied via AbortController so callers inherit predictable
// latency and a hard ceiling on hung providers.
//
// See claude/ai-model-routing-plan.md for which route belongs to which tier.
// Vision/multimodal calls do NOT belong here: ChatMessage.content below is a
// plain string, not the array-of-parts shape an image or video request needs.

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

// `pro` is final-authoring content, `lite` is high-volume single-shot
// generation, `bilingual` is per-family content routed by a contact's
// preferred_language.
export type AITier = "pro" | "lite" | "bilingual";

// Model ids verified against the live OpenRouter catalog on 2026-08-27.
export const TIER_MODELS: Record<AITier, string> = {
  pro: "deepseek/deepseek-v4-pro-0813",
  lite: "deepseek/deepseek-v4-flash",
  bilingual: "qwen/qwen3.8-max",
};

// Upstream provider preference per tier, read from each model's
// /models/:id/endpoints listing on 2026-08-27.
//
// These cannot be shared across tiers the way a single global order could be:
// qwen3.8-max is carried by Alibaba alone, and deepseek-v4-flash is carried by
// neither DeepSeek nor Fireworks. Naming a provider that does not serve the
// model is not an error — OpenRouter skips it — but it silently reduces the
// order to nothing, which is worth avoiding on a request we pay for.
//
// allow_fallbacks stays true for every tier, so an order that goes stale
// degrades to OpenRouter's own routing instead of failing the call.
const TIER_PROVIDER_ORDER: Record<AITier, readonly string[]> = {
  pro: ["deepseek", "novita", "fireworks"],
  lite: ["deepinfra", "novita", "parasail"],
  bilingual: ["alibaba"],
};

// Whether the tier's endpoint accepts reasoning being turned off.
//
// Alibaba's qwen3.8-max endpoint — the only provider carrying that model —
// rejects reasoning: { enabled: false } outright:
//   400 "Reasoning is mandatory for this endpoint and cannot be disabled."
// So the field is omitted for that tier rather than sent and refused. Its
// reasoning pass is small in practice (~80-180 tokens on a translation), which
// its 1500-4000 token budgets absorb; the two DeepSeek tiers, where reasoning
// consumed over 90% of the budget, are the ones that need it off.
const TIER_CAN_DISABLE_REASONING: Record<AITier, boolean> = {
  pro: true,
  lite: true,
  bilingual: false,
};

// Per-tier request ceiling.
//
// The single 90s limit here was sized for deepseek-chat. The pro model is much
// slower on large structured output: a full 5-day week plan (4,653 completion
// tokens) measured 69.9s end to end, and a production request was seen aborting
// at the 90s mark. A ceiling that close to normal latency turns an ordinary
// slow response into a failed generation the user has already been billed for.
//
// Pro's ceiling must stay under the calling route's maxDuration with room for
// the database writes that follow; the pro routes declare 300.
const TIER_TIMEOUT_MS: Record<AITier, number> = {
  pro: 240_000,
  lite: 90_000,
  bilingual: 90_000,
};

export interface AIRequestOptions {
  // Required, deliberately. Every AI call in the product used to inherit one
  // hardcoded model (deepseek/deepseek-chat, i.e. DeepSeek V3); making the tier
  // mandatory means the compiler, not a convention, is what guarantees no route
  // can quietly fall back to it.
  tier: AITier;
  // Classroom-wide output language, e.g. "Spanish". Appended to the system
  // prompt. This governs the language of the teacher's own working documents
  // and never changes which tier or model handles the call.
  language?: string;
  // Opt back into the model's reasoning pass. Off by default — see
  // ReasoningPreference. Only worth enabling for a route whose max_tokens has
  // headroom to spare, since reasoning competes with the answer for it.
  reasoning?: boolean;
  // Constrain the response to valid JSON. Set this on any route that parses
  // the result; leave it off for prose and streamed text. generateJSONWithAI
  // sets it for you.
  json?: boolean;
}

interface ResolvedRoute {
  model: string;
  providerOrder: readonly string[];
  canDisableReasoning: boolean;
  timeoutMs: number;
}

function resolveRoute(tier: AITier): ResolvedRoute {
  return {
    model: TIER_MODELS[tier],
    providerOrder: TIER_PROVIDER_ORDER[tier],
    canDisableReasoning: TIER_CAN_DISABLE_REASONING[tier],
    timeoutMs: TIER_TIMEOUT_MS[tier],
  };
}

// Appends the output-language instruction, if one was requested.
//
// The JSON caveat is load-bearing: generateJSONWithAI callers parse the result
// against fixed English keys, so a model that helpfully translated the keys
// too would produce valid JSON that every caller then fails to read.
function applyLanguage(
  systemPrompt: string,
  language: string | undefined
): string {
  const target = language?.trim();
  if (!target) return systemPrompt;
  return `${systemPrompt}

Write all human-readable content in ${target}. If your response is JSON, leave every JSON key exactly as specified in English and translate only the values.`;
}

export interface AIResponse {
  content: string;
  usage: AIUsage;
  // The model that actually served the call. Returned so the caller can price
  // it correctly — recordAIUsage defaults to DeepSeek rates, which would
  // understate a pro-tier call by roughly 4x on input.
  model: string;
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

// OpenRouter's reasoning toggle.
//
// All three tier models are reasoning models; deepseek-chat, which they
// replaced, was not. Reasoning tokens are billed as output AND drawn from the
// same max_tokens budget as the answer, so leaving it on silently shrinks the
// usable response. Measured on deepseek-v4-pro-0813 asking for a week plan at
// max_tokens 1500: reasoning on produced 1392 reasoning tokens and 398 chars of
// truncated JSON; reasoning off produced 7203 chars of JSON from the same
// budget. Every prompt and token ceiling in this codebase was sized against a
// non-reasoning model, so the default here restores that assumption rather than
// requiring 30+ routes to re-tune their budgets.
interface ReasoningPreference {
  enabled: boolean;
}

// OpenRouter/OpenAI-style structured output. Constrains decoding so the
// response is guaranteed-parseable JSON.
//
// Prompt-level instructions ("respond with JSON only") are not sufficient on
// these models: measured on deepseek-v4-pro-0813 with the week-planner prompt,
// an untruncated 9,488-token response still failed JSON.parse partway through.
// The same request with response_format set parsed cleanly and used ~24% fewer
// completion tokens. Only set it for callers that actually parse the result —
// the prose and streaming routes must keep returning free text.
interface ResponseFormatPreference {
  type: "json_object";
}

interface ChatCompletionRequestBody {
  model: string;
  max_tokens: number;
  stream?: boolean;
  temperature?: number;
  messages: ChatMessage[];
  provider: ProviderRoutingPreferences;
  usage: UsageAccountingPreference;
  // Omitted entirely for endpoints that mandate reasoning — see
  // TIER_CAN_DISABLE_REASONING.
  reasoning?: ReasoningPreference;
  response_format?: ResponseFormatPreference;
}

interface RequestController {
  signal: AbortSignal;
  cleanup: () => void;
  timedOut: () => boolean;
  timeoutMs: number;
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
  temperature: number | undefined,
  route: ResolvedRoute,
  reasoning: boolean,
  json: boolean
): ChatCompletionRequestBody {
  const body: ChatCompletionRequestBody = {
    model: route.model,
    max_tokens: maxTokens,
    stream,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userMessage },
    ],
    provider: {
      order: route.providerOrder,
      allow_fallbacks: true,
    },
    usage: { include: true },
  };
  if (reasoning) {
    body.reasoning = { enabled: true };
  } else if (route.canDisableReasoning) {
    body.reasoning = { enabled: false };
  }
  if (typeof temperature === "number") {
    body.temperature = temperature;
  }
  if (json) {
    body.response_format = { type: "json_object" };
  }
  return body;
}

function startRequestTimeout(timeoutMs: number): RequestController {
  const controller = new AbortController();
  let timedOut = false;
  const id = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);
  return {
    signal: controller.signal,
    cleanup: () => clearTimeout(id),
    timedOut: () => timedOut,
    timeoutMs,
  };
}

function timeoutError(timeoutMs: number): Error {
  return new Error(
    `AI request timed out after ${Math.round(timeoutMs / 1000)} seconds`
  );
}

function wrapTransportError(
  error: unknown,
  timedOut: boolean,
  timeoutMs: number
): Error {
  if (timedOut) {
    return timeoutError(timeoutMs);
  }
  if (error instanceof Error) {
    if (error.name === "AbortError") {
      return timeoutError(timeoutMs);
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
    throw wrapTransportError(error, ctl.timedOut(), ctl.timeoutMs);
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
  temperature: number | undefined,
  options: AIRequestOptions
): Promise<AIResponse> {
  const route = resolveRoute(options.tier);
  const ctl = startRequestTimeout(route.timeoutMs);
  const body = buildRequestBody(
    applyLanguage(systemPrompt, options.language),
    userMessage,
    maxTokens,
    false,
    temperature,
    route,
    options.reasoning ?? false,
    options.json ?? false
  );
  const response = await postChatCompletion(body, ctl, "request");

  let payload: unknown;
  try {
    payload = await response.json();
  } catch (error) {
    ctl.cleanup();
    // The timeout can fire while the body is still streaming in, which aborts
    // the read and surfaces here rather than at the fetch. Reporting that as
    // invalid JSON blamed the model for a deadline this client set — check the
    // controller before assuming the payload was at fault.
    if (ctl.timedOut() || (error instanceof Error && error.name === "AbortError")) {
      console.error("OpenRouter response aborted by timeout:", error);
      throw timeoutError(ctl.timeoutMs);
    }
    console.error("OpenRouter response parse error:", error);
    throw new Error("AI request returned invalid JSON");
  }
  ctl.cleanup();

  return {
    content: extractMessageContent(payload),
    usage: extractUsage(payload),
    model: route.model,
  };
}

export async function generateJSONWithAI(
  systemPrompt: string,
  userMessage: string,
  maxTokens: number = 4000,
  temperature: number | undefined,
  options: AIRequestOptions
): Promise<AIResponse> {
  const jsonSystemPrompt = `${systemPrompt}

CRITICAL: Always respond with valid JSON only. No markdown formatting, no code blocks, no preamble or explanation. Just the raw JSON object.`;
  // Purpose-built for JSON, so it enables structured output on the caller's
  // behalf. An explicit options.json still wins, for the rare caller that
  // wants the JSON instruction without constrained decoding.
  return generateWithAI(jsonSystemPrompt, userMessage, maxTokens, temperature, {
    ...options,
    json: options.json ?? true,
  });
}

export async function generateSimple(
  userMessage: string,
  maxTokens: number = 4000,
  temperature: number | undefined,
  options: AIRequestOptions
): Promise<AIResponse> {
  return generateWithAI(
    "You are a helpful assistant. Always respond with valid JSON when the user requests JSON format.",
    userMessage,
    maxTokens,
    temperature,
    options
  );
}

// Invoked once, after the last content chunk, with whatever usage OpenRouter
// reported for the call. Awaited before the stream closes so a logging write
// cannot be cut short by the serverless runtime tearing down the invocation
// once the response completes.
// `model` is the id that actually served the stream, passed so the reporter
// can price the call without re-deriving the tier. Existing one-argument
// reporters remain assignable to this type.
export type UsageReporter = (
  usage: AIUsage,
  model: string
) => void | Promise<void>;

export async function generateStreamWithAI(
  systemPrompt: string,
  userMessage: string,
  maxTokens: number = 4000,
  temperature: number | undefined,
  onUsage: UsageReporter | undefined,
  options: AIRequestOptions
): Promise<ReadableStream<string>> {
  const route = resolveRoute(options.tier);
  const ctl = startRequestTimeout(route.timeoutMs);
  const body = buildRequestBody(
    applyLanguage(systemPrompt, options.language),
    userMessage,
    maxTokens,
    true,
    temperature,
    route,
    options.reasoning ?? false,
    options.json ?? false
  );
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
            await onUsage(observedUsage ?? emptyUsage(), route.model);
          } catch (usageError) {
            // Never let logging break a completed generation.
            console.error("OpenRouter stream usage reporter failed:", usageError);
          }
        }

        controller.close();
      } catch (error) {
        console.error("OpenRouter stream read error:", error);
        if (ctl.timedOut() || (error instanceof Error && error.name === "AbortError")) {
          controller.error(timeoutError(ctl.timeoutMs));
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
  temperature: number | undefined,
  onUsage: UsageReporter | undefined,
  options: AIRequestOptions
): Promise<ReadableStream<string>> {
  return generateStreamWithAI(
    "You are a helpful assistant. Always respond with valid JSON when the user requests JSON format.",
    userMessage,
    maxTokens,
    temperature,
    onUsage,
    options
  );
}
