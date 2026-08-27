export interface TokenUsage {
  input_tokens: number;
  output_tokens: number;
  cache_creation_tokens?: number;
  cache_read_tokens?: number;
  /**
   * The dollar cost OpenRouter reported for this call, when it reported one.
   *
   * Null or absent means "not reported" — which is NOT the same as zero, and
   * is why this is nullable rather than defaulted. See resolveCostUsd.
   */
  cost_usd?: number | null;
}

export interface CostBreakdown {
  input_cost: number;
  output_cost: number;
  cache_creation_cost: number;
  cache_read_cost: number;
  total_cost: number;
}

interface ModelRate {
  /** USD per million input tokens. */
  input: number;
  /** USD per million output tokens. */
  output: number;
  /** USD per million tokens written to prompt cache. 0 where not offered. */
  cacheWrite: number;
  /** USD per million tokens read from prompt cache. 0 where not offered. */
  cacheRead: number;
}

/**
 * Per-model rates, keyed by the exact model id sent to OpenRouter.
 *
 * These are fallbacks. OpenRouter reports the real charge for each call when
 * usage accounting is enabled (see lib/ai/deepseek.ts), and resolveCostUsd
 * prefers that number — it accounts for provider fallback and any discount
 * actually applied, which a static table cannot.
 *
 * Rates below were read from GET https://openrouter.ai/api/v1/models on
 * 27 Aug 2026 and converted from per-token to per-million-token. The three
 * tier models correspond to AITier in lib/ai/deepseek.ts; see
 * claude/ai-model-routing-plan.md.
 *
 * perplexity/sonar-pro is not part of tier routing — /api/standards/search
 * calls it through its own client — but it is priced here because
 * recordAIUsage prices every route from this one table.
 *
 * A cacheWrite of 0 means the provider reported no separate write rate, which
 * for these models means cache writes are billed at the ordinary input rate
 * rather than being free. That understates cost only on the first call of a
 * cached prompt, and only when OpenRouter also failed to report a real charge.
 */
export const MODEL_PRICING = {
  // Untiered/legacy default. 0.32/0.89 here until 27 Aug 2026; the live
  // catalog now reports a lower input and a higher output rate.
  "deepseek/deepseek-chat": {
    input: 0.2574,
    output: 1.0287,
    cacheWrite: 0.0,
    cacheRead: 0.0,
  },
  // AITier "pro" — final authoring. Roughly 4.4x the legacy input rate and
  // 3.3x the output rate, which is the deliberate cost of the quality move.
  "deepseek/deepseek-v4-pro-0813": {
    input: 1.122,
    output: 3.366,
    cacheWrite: 0.0,
    cacheRead: 0.0374,
  },
  // AITier "lite" — high-volume single-shot. Cheaper than the model it
  // replaces on both sides.
  "deepseek/deepseek-v4-flash": {
    input: 0.078,
    output: 0.156,
    cacheWrite: 0.0,
    cacheRead: 0.0156,
  },
  // AITier "bilingual" — per-family content. The most expensive text tier, so
  // it stays scoped to content actually addressed to a family.
  "qwen/qwen3.8-max": {
    input: 2.0,
    output: 6.0,
    cacheWrite: 2.5,
    cacheRead: 0.25,
  },
  "perplexity/sonar-pro": {
    input: 3.0,
    output: 15.0,
    cacheWrite: 0.0,
    cacheRead: 0.0,
  },
} as const satisfies Record<string, ModelRate>;

export type PricedModel = keyof typeof MODEL_PRICING;

/**
 * The model every route uses unless it names another one. Keeping this as the
 * default preserves the original single-model calculateCost(usage) signature,
 * so existing callers keep working unchanged.
 */
export const DEFAULT_MODEL: PricedModel = "deepseek/deepseek-chat";

function rateFor(model: string): ModelRate {
  const known = (MODEL_PRICING as Record<string, ModelRate>)[model];
  if (known) return known;

  // An unknown model is a real problem — it means a route started calling
  // something this table does not price, and every call it makes would be
  // silently recorded at DeepSeek rates. Log it loudly and fall back to the
  // default rather than throwing, because a pricing gap must never break a
  // generation the user already paid for.
  console.error(
    `[cost-calculator] No pricing entry for model "${model}". ` +
      `Falling back to ${DEFAULT_MODEL} rates — recorded cost will be wrong. ` +
      `Add the model to MODEL_PRICING in lib/utils/cost-calculator.ts.`,
  );
  return MODEL_PRICING[DEFAULT_MODEL];
}

export function calculateCost(
  usage: TokenUsage,
  model: string = DEFAULT_MODEL,
): CostBreakdown {
  const rate = rateFor(model);

  const input_cost = (usage.input_tokens / 1_000_000) * rate.input;
  const output_cost = (usage.output_tokens / 1_000_000) * rate.output;
  const cache_creation_cost =
    ((usage.cache_creation_tokens || 0) / 1_000_000) * rate.cacheWrite;
  const cache_read_cost =
    ((usage.cache_read_tokens || 0) / 1_000_000) * rate.cacheRead;

  const total_cost =
    input_cost + output_cost + cache_creation_cost + cache_read_cost;

  return {
    input_cost,
    output_cost,
    cache_creation_cost,
    cache_read_cost,
    total_cost,
  };
}

/**
 * The single number to write to api_usage.cost_usd.
 *
 * Prefers the amount OpenRouter actually charged. Falls back to the rate table
 * only when accounting was absent from the response.
 *
 * The explicit null/undefined check matters: a genuinely free call reports 0,
 * and `usage.cost_usd || calculateCost(...)` would throw that away and
 * substitute an estimate. Zero is a real answer.
 */
export function resolveCostUsd(
  usage: TokenUsage,
  model: string = DEFAULT_MODEL,
): number {
  if (typeof usage.cost_usd === "number" && Number.isFinite(usage.cost_usd)) {
    return usage.cost_usd;
  }
  return calculateCost(usage, model).total_cost;
}

export function formatCost(cost: number): string {
  return `$${cost.toFixed(4)}`;
}

export function estimateMonthlyCost(
  plansPerMonth: number,
  avgTokensPerPlan: number = 4000,
  model: string = DEFAULT_MODEL,
): number {
  const rate = rateFor(model);
  const totalTokens = plansPerMonth * avgTokensPerPlan;
  return (totalTokens / 1_000_000) * (rate.input + rate.output);
}
