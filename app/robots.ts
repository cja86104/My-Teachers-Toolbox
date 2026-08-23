import { MetadataRoute } from 'next'

/**
 * MTT robots.txt.
 *
 * AI CRAWLER POLICY — decided 2026-08-23, explicit by choice
 *   `userAgent: '*'` with `allow: '/'` covers every bot that doesn't have
 *   its own rule block, which includes every AI crawler in both categories
 *   below. This is intentional, not an oversight:
 *
 *     - Answer/live-browsing bots (fetch a page on demand to answer a
 *       user's question right now): PerplexityBot, Perplexity-User,
 *       ChatGPT-User, OAI-SearchBot, Claude-User, Claude-SearchBot.
 *     - Training-data bots (crawl broadly to build/update a model):
 *       GPTBot, ClaudeBot, Google-Extended, CCBot, Bytespider, Amazonbot,
 *       Applebot-Extended, meta-externalagent.
 *
 *   Every page on this domain is public marketing/content — nothing behind
 *   the disallow list below is reachable by any crawler anyway — so there
 *   is no content here to protect from either category, and blocking
 *   training bots would only reduce how often the product shows up when
 *   someone asks an AI assistant for teacher tools. If that calculus ever
 *   changes, split `userAgent: '*'` into named blocks per bot and disallow
 *   the training-only ones individually; do not block the whole group.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [
        '/api/',
        '/dashboard/',
        '/planner/',
        '/settings/',
        '/onboarding/',
      ],
    },
    sitemap: 'https://myteacherstoolbox.com/sitemap.xml',
  }
}
