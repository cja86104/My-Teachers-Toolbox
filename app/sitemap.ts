import { MetadataRoute } from 'next'

/**
 * MTT public sitemap.
 *
 * INCLUDED
 *   Marketing surface that Google should crawl and rank:
 *     - landing (priority 1.0, highest signal)
 *     - parents landing (priority 0.8, second primary entry point — has its
 *       own full SEO metadata treatment in app/parents/page.tsx and targets
 *       a distinct audience, so it earns near-homepage priority)
 *     - signup (priority 0.9, primary conversion path)
 *     - demo (priority 0.7, the highest-intent public page after signup —
 *       explicitly set to `robots: { index: true }` in app/demo/page.tsx)
 *     - schools (priority 0.6, B2B/purchasing-committee entry point)
 *     - blog hub + every blog post (priority 0.8 / 0.7, content marketing)
 *     - faq, help, contact, student-data, accessibility, our-story
 *       (priority 0.4–0.6, informational/trust pages)
 *     - terms, privacy, refund (priority 0.3, legal boilerplate — low
 *       ranking value but still fine to hint at)
 *
 *   /parents, /schools and /demo were previously missing from this file
 *   entirely despite each having full title/description/canonical metadata
 *   of its own — meaning Google had no crawl hint for three fully-built
 *   pages and had to discover them purely through internal links. Fixed
 *   2026-08-23. Same for /refund and /help, which existed and were
 *   publicly indexable but were never added here.
 *
 * REMOVED
 *   /login is intentionally absent. The login page sets
 *   `robots: { index: false }` in its metadata (see app/(auth)/login/page.tsx),
 *   so it is not part of the indexable surface. Sitemaps are crawl hints:
 *   listing /login here while telling Google not to index it is
 *   contradictory and wastes crawl budget on a page that will never
 *   rank. Users wanting to bookmark /login can do so directly without
 *   the URL needing to appear in any sitemap.
 *
 * LASTMOD DATES
 *   Every entry used to report `new Date()` — i.e. "right now" — as its
 *   lastModified value, on every single build/request. That's a weak
 *   freshness signal: it tells Google nothing about which pages actually
 *   changed recently vs. which have been stable for months, and repeatedly
 *   reporting "just changed" on unchanged pages can waste crawl budget.
 *
 *   Fixed 2026-08-23 to use real per-page dates instead:
 *     - Blog posts use the `modified` field already carried in each post's
 *       own JSON-LD `dateModified` (see BLOG POST LIST below), so the
 *       sitemap and the on-page structured data always agree.
 *     - Legal/policy pages that print a visible "Last updated" date on the
 *       page itself (student-data, accessibility, privacy, terms, refund)
 *       use that same date, so the sitemap matches what a human reader
 *       actually sees.
 *     - Everything else uses the page file's last real git commit date
 *       (`git log -1 --format=%aI -- <file>`) as the best available proxy
 *       for "last meaningfully changed," captured at the time of this fix.
 *       These are static snapshots, not auto-computed at build time — bump
 *       them by hand next time a given page's content actually changes.
 *
 * BLOG POST LIST
 *   Keep this list in sync with actual blog page files under app/blog/.
 *   New post → add an entry here, otherwise Google may take longer to
 *   discover it via internal linking alone. Keep `modified` in sync with
 *   the `post.modified` value inside that post's own page file.
 */

// Keep this list in sync with actual blog page files under app/blog/
const blogPosts: { slug: string; modified: string }[] = [
  { slug: 'first-two-weeks-of-school-checklist-elementary', modified: '2026-08-20' },
  { slug: 'how-to-email-parents-about-behavior', modified: '2026-08-19' },
  { slug: 'parent-teacher-conference-prep-checklist', modified: '2026-08-18' },
  { slug: 'what-to-do-when-a-lesson-falls-apart', modified: '2026-08-17' },
  { slug: 'free-weekly-lesson-plan-template-elementary', modified: '2026-01-25' },
  { slug: 'how-to-write-sub-plans-fast', modified: '2026-01-24' },
  { slug: 'classroom-management-strategies-elementary', modified: '2026-01-23' },
  { slug: 'indoor-recess-ideas-no-prep', modified: '2026-01-25' },
]

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://myteacherstoolbox.com'

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: new Date('2026-05-28'),
      changeFrequency: 'weekly',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/parents`,
      lastModified: new Date('2026-08-20'),
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/signup`,
      lastModified: new Date('2025-12-18'),
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/demo`,
      lastModified: new Date('2026-08-19'),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/schools`,
      lastModified: new Date('2026-08-20'),
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: `${baseUrl}/blog`,
      lastModified: new Date('2026-08-20'),
      changeFrequency: 'daily',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/faq`,
      lastModified: new Date('2026-08-20'),
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: `${baseUrl}/help`,
      lastModified: new Date('2026-07-26'),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${baseUrl}/student-data`,
      lastModified: new Date('2026-08-22'),
      changeFrequency: 'yearly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/our-story`,
      lastModified: new Date('2026-08-20'),
      changeFrequency: 'yearly',
      priority: 0.6,
    },
    {
      url: `${baseUrl}/accessibility`,
      lastModified: new Date('2026-08-21'),
      changeFrequency: 'yearly',
      priority: 0.4,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: new Date('2026-08-20'),
      changeFrequency: 'yearly',
      priority: 0.5,
    },
    {
      url: `${baseUrl}/privacy`,
      lastModified: new Date('2026-08-22'),
      changeFrequency: 'yearly',
      priority: 0.3,
    },
    {
      url: `${baseUrl}/terms`,
      lastModified: new Date('2024-12-26'),
      changeFrequency: 'yearly',
      priority: 0.3,
    },
    {
      url: `${baseUrl}/refund`,
      lastModified: new Date('2024-12-26'),
      changeFrequency: 'yearly',
      priority: 0.3,
    },
  ]

  const blogPages: MetadataRoute.Sitemap = blogPosts.map(({ slug, modified }) => ({
    url: `${baseUrl}/blog/${slug}`,
    lastModified: new Date(modified),
    changeFrequency: 'monthly',
    priority: 0.7,
  }))

  return [...staticPages, ...blogPages]
}
