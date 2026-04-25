import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import LandingPage from './landing-page'

const BASE_URL = 'https://myteacherstoolbox.com'

/**
 * Landing page SEO metadata.
 *
 * WHY THIS EXISTS
 *   Without per-page metadata, the landing page inherited only the bare
 *   defaults from app/layout.tsx — a single title and one-line description.
 *   That left Google with weak ranking signal for the homepage compared to
 *   the (then-indexed) /login page, which had its own focused title.
 *   Result: a Google search for "my teachers toolbox" was returning the
 *   login form as the top result rather than the marketing landing page.
 *
 *   This metadata block fixes that by giving the landing page strong,
 *   focused signal: keyword-rich title, full description, OpenGraph for
 *   social sharing, Twitter card, explicit canonical URL, explicit
 *   index/follow directive, and JSON-LD structured data declaring the
 *   page as a SoftwareApplication for educators.
 *
 * SEPARATELY
 *   The /login page now has `robots: { index: false, follow: true }` set
 *   in its own metadata, so it is removed from Google's index entirely.
 *   That, combined with this stronger landing-page metadata, makes the
 *   landing page the only canonical search result for branded queries.
 *
 * STRUCTURED DATA
 *   The JSON-LD block emits SoftwareApplication schema. This is what
 *   Google uses to render rich snippets (app category, audience, etc.)
 *   and to power Knowledge Graph entries for the brand. It is rendered
 *   inline in the page body via a <script type="application/ld+json">
 *   tag — not in metadata — because Next.js metadata API does not yet
 *   support arbitrary JSON-LD output. The script is server-rendered, so
 *   crawlers see it on first request without JavaScript execution.
 */
export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: 'My Teachers Toolbox — AI Lesson Planner & Survival System for New Teachers',
  description:
    'AI-powered lesson plans, sub plans, parent communication, and emergency teaching tools — built for new elementary teachers. Save 5+ hours every week with the all-in-one toolbox that makes Monday mornings manageable.',
  keywords: [
    'lesson planner for teachers',
    'AI lesson plans',
    'new teacher resources',
    'elementary teacher toolkit',
    'sub plan generator',
    'parent email templates',
    'classroom management tools',
    'teacher survival kit',
    'first year teacher help',
    'standards aligned lesson plans',
  ],
  authors: [{ name: 'My Teachers Toolbox' }],
  creator: 'My Teachers Toolbox',
  publisher: 'My Teachers Toolbox',
  alternates: {
    canonical: BASE_URL,
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: BASE_URL,
    siteName: 'My Teachers Toolbox',
    title: 'My Teachers Toolbox — AI Lesson Planner & Survival System for New Teachers',
    description:
      'AI-powered lesson plans, sub plans, parent communication, and emergency teaching tools — built for new elementary teachers. Save 5+ hours every week.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'My Teachers Toolbox — AI Lesson Planner for New Teachers',
    description:
      'Lesson plans, sub plans, parent emails — drafted in seconds. Built for new elementary teachers.',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  category: 'Education',
}

/**
 * JSON-LD structured data emitted in the page body.
 *
 * Schema.org SoftwareApplication is the closest match for an AI-powered
 * SaaS product targeting educators. The audience block declares this as
 * an educator-facing tool, which Google uses for category placement and
 * to surface the brand in education-vertical searches.
 *
 * If a public pricing page or trial offer ever exists, add an `offers`
 * block here with price/priceCurrency/availability. Without that block
 * Google will not display price-related rich snippets, which is the
 * correct behavior until pricing is publicly published.
 */
const structuredData = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'My Teachers Toolbox',
  description:
    'AI-powered lesson planning and classroom management platform built for new elementary teachers. Generate lesson plans, sub plans, parent communications, and assessment tools.',
  url: BASE_URL,
  applicationCategory: 'EducationalApplication',
  operatingSystem: 'Web',
  audience: {
    '@type': 'EducationalAudience',
    educationalRole: 'teacher',
  },
  publisher: {
    '@type': 'Organization',
    name: 'My Teachers Toolbox',
    url: BASE_URL,
  },
}

export default async function HomePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (user) {
    redirect('/dashboard')
  }

  return (
    <>
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger -- JSON-LD structured data is a documented Next.js pattern; payload is a static, server-controlled object literal with no user input. See https://nextjs.org/docs/app/guides/json-ld
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <LandingPage />
    </>
  )
}
