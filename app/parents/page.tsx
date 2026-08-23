import type { Metadata } from 'next'
import ParentsLandingPage from './parents-landing-page'
import { BILLING_OPTIONS } from '@/lib/stripe/plan'

const BASE_URL = 'https://myteacherstoolbox.com'
const PAGE_URL = `${BASE_URL}/parents`

/**
 * SEO metadata for the parent-facing landing page.
 *
 * This page is a separate audience entry point from the teacher landing page.
 * It targets parents searching for summer learning tools, home education
 * resources, and structured learning support for their K–5 children.
 *
 * The canonical URL is /parents — separate from the root landing page —
 * so both pages can rank independently for their respective audiences.
 *
 * JSON-LD structured data declares this as an EducationalApplication
 * with a parent/guardian audience, helping Google surface this page
 * in education and parenting-vertical searches.
 */
export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: 'My Teachers Toolbox for Parents — The Tool Teachers Use, Now in Your Hands',
  description:
    'The same AI-powered planning and learning tools real teachers use every day — now available to parents. Build structured routines, support your child\'s learning, and never run out of ideas. 14-day free trial, no credit card needed.',
  keywords: [
    'learning tools for parents',
    'summer learning activities',
    'educational tools for kids',
    'homeschool planning tools',
    'AI lesson plans for parents',
    'structured learning at home',
    'elementary learning at home',
    'summer slide prevention',
    'parent education tools',
    'kids learning planner',
    'at home learning K-5',
    'teacher tools for parents',
  ],
  authors: [{ name: 'My Teachers Toolbox' }],
  creator: 'My Teachers Toolbox',
  publisher: 'My Teachers Toolbox',
  alternates: {
    canonical: PAGE_URL,
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: PAGE_URL,
    siteName: 'My Teachers Toolbox',
    title: 'My Teachers Toolbox for Parents — The Tool Teachers Use, Now in Your Hands',
    description:
      'The same AI-powered tools real K–5 teachers use every day — now available for parents. Keep learning structured, keep kids engaged, and feel confident doing it.',
    // Explicit, not inferred — see app/page.tsx for why this is needed even
    // though app/opengraph-image.tsx already generates the image itself.
    images: [
      {
        url: `${BASE_URL}/opengraph-image`,
        width: 1200,
        height: 630,
        alt: 'My Teachers Toolbox — AI Lesson Plans & Survival System for Teachers',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'My Teachers Toolbox for Parents',
    description:
      'The tool your child\'s teacher uses every day. Now you can have it too. 14-day free trial.',
    images: [`${BASE_URL}/opengraph-image`],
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
 * JSON-LD structured data for the parent-facing landing page.
 *
 * Audience is declared as parent/guardian to help Google differentiate
 * this page from the teacher-focused root landing page and surface it
 * in family/parenting education searches.
 */
const structuredData = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'My Teachers Toolbox',
  description:
    'AI-powered learning planning platform used by K–5 teachers — now available to parents for structured at-home education, summer learning, and educational support.',
  url: PAGE_URL,
  applicationCategory: 'EducationalApplication',
  operatingSystem: 'Web',
  audience: {
    '@type': 'PeopleAudience',
    audienceType: 'Parents and Guardians of K–5 Students',
  },
  publisher: {
    '@type': 'Organization',
    name: 'My Teachers Toolbox',
    url: BASE_URL,
  },
  // One plan sold at two billing intervals, so schema.org gets two Offer
  // entries rather than one. Amounts are derived from the shared plan module
  // so the structured data can never drift from what Stripe actually charges.
  offers: [
    {
      '@type': 'Offer',
      price: (BILLING_OPTIONS.monthly.amountCents / 100).toFixed(2),
      priceCurrency: 'USD',
      priceValidUntil: '2027-12-31',
      availability: 'https://schema.org/InStock',
      description: `14-day free trial, then ${BILLING_OPTIONS.monthly.price}/month. No credit card required to start.`,
    },
    {
      '@type': 'Offer',
      price: (BILLING_OPTIONS.yearly.amountCents / 100).toFixed(2),
      priceCurrency: 'USD',
      priceValidUntil: '2027-12-31',
      availability: 'https://schema.org/InStock',
      description: `14-day free trial, then ${BILLING_OPTIONS.yearly.price}/year for the same full access. No credit card required to start.`,
    },
  ],
}

export default function ParentsPage() {
  return (
    <>
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger -- JSON-LD structured data is a documented Next.js pattern; payload is a static, server-controlled object literal with no user input. See https://nextjs.org/docs/app/guides/json-ld
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <ParentsLandingPage />
    </>
  )
}
