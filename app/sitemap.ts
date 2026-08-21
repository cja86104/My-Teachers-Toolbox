import { MetadataRoute } from 'next'

/**
 * MTT public sitemap.
 *
 * INCLUDED
 *   Marketing surface that Google should crawl and rank:
 *     - landing (priority 1.0, highest signal)
 *     - signup (priority 0.9, primary conversion path)
 *     - blog hub + every blog post (priority 0.8 / 0.7, content marketing)
 *     - faq, contact, terms, privacy (priority 0.6 / 0.5 / 0.3)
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
 * BLOG POST LIST
 *   Keep the blogPosts array in sync with actual page files under
 *   app/blog/. New post → add slug here, otherwise Google may take
 *   longer to discover it via internal linking alone.
 */

// Keep this list in sync with actual blog page files under app/blog/
const blogPosts = [
  'first-two-weeks-of-school-checklist-elementary',
  'how-to-email-parents-about-behavior',
  'parent-teacher-conference-prep-checklist',
  'what-to-do-when-a-lesson-falls-apart',
  'free-weekly-lesson-plan-template-elementary',
  'how-to-write-sub-plans-fast',
  'classroom-management-strategies-elementary',
  'indoor-recess-ideas-no-prep',
]

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://myteacherstoolbox.com'
  const now = new Date()

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/signup`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/student-data`,
      lastModified: now,
      changeFrequency: 'yearly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/our-story`,
      lastModified: now,
      changeFrequency: 'yearly',
      priority: 0.6,
    },
    {
      url: `${baseUrl}/accessibility`,
      lastModified: now,
      changeFrequency: 'yearly',
      priority: 0.4,
    },
    {
      url: `${baseUrl}/blog`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/faq`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: now,
      changeFrequency: 'yearly',
      priority: 0.5,
    },
    {
      url: `${baseUrl}/privacy`,
      lastModified: now,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
    {
      url: `${baseUrl}/terms`,
      lastModified: now,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
  ]

  const blogPages: MetadataRoute.Sitemap = blogPosts.map((slug) => ({
    url: `${baseUrl}/blog/${slug}`,
    lastModified: now,
    changeFrequency: 'monthly',
    priority: 0.7,
  }))

  return [...staticPages, ...blogPages]
}
