export interface TokenUsage {
  input_tokens: number;
  output_tokens: number;
  cache_creation_tokens?: number;
  cache_read_tokens?: number;
}

export interface CostBreakdown {
  input_cost: number;
  output_cost: number;
  cache_creation_cost: number;
  cache_read_cost: number;
  total_cost: number;
}

// DeepSeek V3 via OpenRouter (model id: deepseek/deepseek-chat)
// Source: https://openrouter.ai/deepseek/deepseek-chat
// Pricing: $0.32/M input, $0.89/M output. No prompt-cache pricing offered on this route.
const PRICING = {
  INPUT_PER_MILLION: 0.32,
  OUTPUT_PER_MILLION: 0.89,
  CACHE_WRITE_PER_MILLION: 0.0,
  CACHE_READ_PER_MILLION: 0.0,
};

export function calculateCost(usage: TokenUsage): CostBreakdown {
  const input_cost =
    (usage.input_tokens / 1_000_000) * PRICING.INPUT_PER_MILLION;
  const output_cost =
    (usage.output_tokens / 1_000_000) * PRICING.OUTPUT_PER_MILLION;
  const cache_creation_cost =
    ((usage.cache_creation_tokens || 0) / 1_000_000) *
    PRICING.CACHE_WRITE_PER_MILLION;
  const cache_read_cost =
    ((usage.cache_read_tokens || 0) / 1_000_000) *
    PRICING.CACHE_READ_PER_MILLION;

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

export function formatCost(cost: number): string {
  return `$${cost.toFixed(4)}`;
}

export function estimateMonthlyCost(
  plansPerMonth: number,
  avgTokensPerPlan: number = 4000,
): number {
  const totalTokens = plansPerMonth * avgTokensPerPlan;
  return (
    (totalTokens / 1_000_000) *
    (PRICING.INPUT_PER_MILLION + PRICING.OUTPUT_PER_MILLION)
  );
}
