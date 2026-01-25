export const CACHE_TTL_MINUTES = 5;

export function shouldUseCache(lastUsed: Date | null): boolean {
  if (!lastUsed) return false;

  const now = new Date();
  const diffMinutes = (now.getTime() - lastUsed.getTime()) / (1000 * 60);

  return diffMinutes < CACHE_TTL_MINUTES;
}

export function getCacheKey(userId: string, action: string): string {
  return `cache:${userId}:${action}`;
}

export interface CacheMetadata {
  userId: string;
  action: string;
  lastUsed: Date;
  hitCount: number;
}

export function estimateCacheSavings(
  totalTokens: number,
  cacheHitRate: number,
): number {
  const regularCost = (totalTokens / 1_000_000) * 3.0;
  const cacheCost = (totalTokens / 1_000_000) * 0.3;
  const savings =
    regularCost - (regularCost * (1 - cacheHitRate) + cacheCost * cacheHitRate);

  return savings;
}
