import { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft, Mail, ShieldCheck, BookOpen, Users, Award } from 'lucide-react'

const BASE_URL = 'https://myteacherstoolbox.com'
const PAGE_URL = `${BASE_URL}/schools`

/**
 * SEO metadata for the school-administrator / purchasing-committee page.
 *
 * Brought up to the same level as the home and /parents pages on
 * 2026-08-23 — it previously had only a bare title + description, with no
 * canonical URL, Open Graph, Twitter card, robots directive, or structured
 * data, despite being a real audience-specific entry point (B2B searches
 * like "school lesson planning software recommendation letter").
 */
export const metadata: Metadata = {
  title: 'For School Administrators | My Teachers Toolbox',
  description:
    'Considering My Teachers Toolbox for your school or district? Request a formal recommendation letter for your purchasing committee.',
  alternates: {
    canonical: PAGE_URL,
  },
  openGraph: {
    type: 'website',
    url: PAGE_URL,
    title: 'For School Administrators | My Teachers Toolbox',
    description:
      'Considering My Teachers Toolbox for your school or district? Request a formal recommendation letter for your purchasing committee.',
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
    title: 'For School Administrators | My Teachers Toolbox',
    description:
      'A formal recommendation letter for your purchasing committee, plus what administrators need to know about data privacy and standards alignment.',
    images: [`${BASE_URL}/opengraph-image`],
  },
  robots: {
    index: true,
    follow: true,
  },
}

/**
 * JSON-LD structured data for the schools page.
 *
 * WebPage rather than a product/offer type — this page's job is to get an
 * administrator to email for a recommendation letter, not to sell
 * directly, so there is no `offers` block here (that would misrepresent
 * this as a purchasable listing).
 */
const structuredData = {
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  name: 'For School Administrators | My Teachers Toolbox',
  description:
    'Considering My Teachers Toolbox for your school or district? Request a formal recommendation letter for your purchasing committee.',
  url: PAGE_URL,
  isPartOf: {
    '@type': 'WebSite',
    name: 'My Teachers Toolbox',
    url: BASE_URL,
  },
  about: {
    '@type': 'SoftwareApplication',
    name: 'My Teachers Toolbox',
    applicationCategory: 'EducationalApplication',
  },
}

const POINTS = [
  {
    icon: ShieldCheck,
    title: 'Student data privacy',
    body: 'We never train AI models on student data or teacher content. Nothing is sold or shared — ever. FERPA-aligned by design.',
  },
  {
    icon: BookOpen,
    title: 'Standards-aligned output',
    body: 'Common Core, TEKS, NGSS, National Curriculum (England), Australian Curriculum, and Ontario are all built in. Teachers select their framework once.',
  },
  {
    icon: Users,
    title: 'Built for your classroom reality',
    body: 'Every tool was designed by a working K–5 classroom teacher with 20+ years of experience. This isn’t a tech product that guessed at what teachers need.',
  },
  {
    icon: Award,
    title: 'Immediate measurable impact',
    body: 'Most teachers report saving 3–5 hours per week within the first two weeks. Lesson plans, parent communication, sub plans, and emergency tools — in one place.',
  },
]

export default function SchoolsPage() {
  return (
    <>
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger -- JSON-LD structured data is a documented Next.js pattern; payload is a static, server-controlled object literal with no user input. See https://nextjs.org/docs/app/guides/json-ld
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-sky-50 to-blue-100">
      <div className="mx-auto max-w-4xl px-4 py-12">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-[14px] text-slate-600 hover:text-slate-900 mb-8"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to home
        </Link>

        {/* Hero */}
        <div className="rounded-2xl bg-white border border-slate-100 shadow-sm px-8 py-10 mb-8">
          <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-blue-500 mb-3">
            For School Administrators
          </p>
          <h1 className="text-4xl font-bold text-slate-900 leading-tight">
            Need a formal recommendation for your purchasing committee?
          </h1>
          <p className="mt-4 text-[17px] leading-relaxed text-slate-600 max-w-[60ch]">
            I’m Chris Allen, the developer behind My Teachers Toolbox. I built this with my wife
            Criste, who taught K–5 for over 20 years. If your school or district is
            considering a subscription and you need a formal letter of recommendation to present
            to your purchasing team, I’ll write one for you personally.
          </p>
          <a
            href="mailto:chris@allencodeco.com?subject=School%20Recommendation%20Letter%20Request"
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-blue-500 px-7 py-3.5 text-[15px] font-semibold text-white shadow hover:bg-blue-600 transition-colors"
          >
            <Mail className="h-4 w-4" />
            Request a recommendation letter
          </a>
          <p className="mt-3 text-[13px] text-slate-400">
            Email chris@allencodeco.com — I respond to every school inquiry personally, usually within 24 hours.
          </p>
        </div>

        {/* What the letter covers */}
        <div className="rounded-2xl bg-white border border-slate-100 shadow-sm px-8 py-10 mb-8">
          <h2 className="text-[22px] font-bold text-slate-900 mb-2">What the letter covers</h2>
          <p className="text-slate-500 mb-8 text-[15px]">
            A recommendation letter for a purchasing committee typically addresses:
          </p>
          <div className="grid md:grid-cols-2 gap-5">
            {[
              'Product overview and intended use case',
              'Student data privacy and security practices',
              'Standards alignment and curriculum fit',
              'Per-teacher pricing and volume options',
              'Implementation timeline and onboarding',
              'Refund and cancellation terms',
              'Contact information for follow-up questions',
              'Developer background and product history',
            ].map((item) => (
              <div
                key={item}
                className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50 px-5 py-4"
              >
                <span className="mt-0.5 h-2 w-2 shrink-0 rounded-full bg-blue-400" />
                <span className="text-[14.5px] text-slate-700">{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Key facts */}
        <div className="rounded-2xl bg-white border border-slate-100 shadow-sm px-8 py-10 mb-8">
          <h2 className="text-[22px] font-bold text-slate-900 mb-8">
            What administrators need to know
          </h2>
          <div className="grid md:grid-cols-2 gap-6">
            {POINTS.map((p) => {
              const Icon = p.icon
              return (
                <div key={p.title} className="flex gap-4">
                  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-blue-50">
                    <Icon className="h-5 w-5 text-blue-500" />
                  </div>
                  <div>
                    <h3 className="text-[15px] font-bold text-slate-900">{p.title}</h3>
                    <p className="mt-1 text-[14px] leading-relaxed text-slate-600">{p.body}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Pricing callout */}
        <div className="rounded-2xl bg-white border border-slate-100 shadow-sm px-8 py-10 mb-8">
          <h2 className="text-[22px] font-bold text-slate-900 mb-2">Pricing</h2>
          <p className="text-slate-600 text-[15px] mb-6">
            Individual teacher subscriptions are one plan: $10/month or $69/year for the
            same full access — there are no tiers and nothing is held back on either.
            Both include a 14-day free trial with no credit card required.
          </p>
          <p className="text-slate-600 text-[15px]">
            For school-wide or district licensing, contact me directly. Volume pricing is available
            and I handle every school inquiry personally.
          </p>
          <a
            href="mailto:chris@allencodeco.com?subject=School%20Licensing%20Inquiry"
            className="mt-6 inline-flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-6 py-3 text-[14px] font-semibold text-blue-700 hover:bg-blue-100 transition-colors"
          >
            <Mail className="h-4 w-4" />
            Inquire about school licensing
          </a>
        </div>

        {/* CTA */}
        <div className="rounded-2xl bg-blue-500 px-8 py-10 text-center">
          <h2 className="text-[22px] font-bold text-white">Ready to move forward?</h2>
          <p className="mt-2 text-blue-100 max-w-[52ch] mx-auto">
            Send me a note with your school name, district, and what your committee needs. I’ll have a
            letter back to you within one business day.
          </p>
          <a
            href="mailto:chris@allencodeco.com?subject=School%20Recommendation%20Letter%20Request"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-[14px] font-semibold text-blue-600 shadow hover:bg-blue-50 transition-colors"
          >
            <Mail className="h-4 w-4" />
            chris@allencodeco.com
          </a>
        </div>
      </div>
    </div>
    </>
  )
}
