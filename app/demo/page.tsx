import type { Metadata } from 'next'
import Link from 'next/link'
import { DEMO_SECTIONS } from '@/lib/demo/sections'

/**
 * Public live-demo hub (§9).
 *
 * One card per section in lib/demo/sections.ts — the same list the middleware
 * allowlist is built from, so a card can never point somewhere the demo
 * account is not allowed to go, and an allowlisted section can never be
 * missing a card.
 *
 * Cards link to /api/demo/start?section=<slug>, which signs the visitor into
 * the shared Demo Teacher account and forwards them into the real production
 * page. This page itself is public and costs no auth call — a session is only
 * minted when someone commits to opening a tool, which is the main lever on
 * Supabase's per-IP token endpoint limit.
 *
 * Every title, description and tool tag for the seven emergency categories is
 * copied verbatim from the `categories` array a signed-in teacher sees in
 * app/(dashboard)/emergency/emergency-client.tsx. No invented tool names, and
 * no flat "40+ tools" claim: the hub promises exactly what the demo delivers.
 */

const BASE_URL = 'https://myteacherstoolbox.com'

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: 'Live Demo — My Teachers Toolbox',
  description:
    'Try the real My Teachers Toolbox. Generate sub plans, parent emails, ' +
    'rubrics and a full week of lesson plans with no signup and no card.',
  alternates: { canonical: '/demo' },
  openGraph: {
    title: 'Live Demo — My Teachers Toolbox',
    description:
      'Try the real tools K-5 teachers use every day. No signup, no card.',
    url: `${BASE_URL}/demo`,
    type: 'website',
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
  robots: { index: true, follow: true },
}

/**
 * Status messages surfaced by /api/demo/start when it cannot mint a session.
 *
 * `capacity` is the §7 wording: the catalog stays visible and the trial CTA
 * stays offered. Hiding the tools at the moment someone hits the cap would
 * waste the visit — they came to see what the product does.
 */
const STATUS_MESSAGES: Record<string, { title: string; body: string }> = {
  capacity: {
    title: 'Live demo capacity has been reached for this week',
    body:
      'You can still explore all the tools below, or start your free trial to ' +
      'create, save, and use the full Teacher Toolbox right now.',
  },
  unavailable: {
    title: 'The live demo is temporarily unavailable',
    body:
      'Something on our side is not responding. Your free trial is unaffected ' +
      'and takes about a minute to start.',
  },
}

/**
 * Parts of the product the demo does not reach.
 *
 * Every entry corresponds to a real destination in the signed-in sidebar
 * (components/dashboard/sidebar.tsx) or to an Emergency category present in
 * app/(dashboard)/emergency/emergency-client.tsx but absent from
 * lib/demo/sections.ts. Descriptions are taken from what each feature
 * actually does, not from marketing copy — the same rule the section cards
 * follow. Adding a section to the demo means removing it from here.
 */
const NOT_IN_DEMO: ReadonlyArray<{ title: string; body: string }> = [
  {
    title: 'Dashboard & AI Reflection Coach',
    body:
      'Talk or type through how the day went and get it turned into concrete ' +
      'things to try tomorrow, tracked against goals you set.',
  },
  {
    title: 'Grade team sharing',
    body:
      'Share resources with your grade-level team, comment on them, and copy ' +
      'a colleague’s plan straight into your own planner.',
  },
  {
    title: 'Curriculum Map & document upload',
    body:
      'Upload your district’s standards and pacing guides so everything ' +
      'generated afterwards is aligned to them.',
  },
  {
    title: 'Full parent communication',
    body:
      'Newsletter generator, conference prep, a running communication log, ' +
      'and a parent portal.',
  },
  {
    title: 'Tech Tutorials',
    body: 'Find video walkthroughs for the classroom technology you use.',
  },
  {
    title: 'Three more Emergency categories',
    body: 'Student Safety & Medical, Logistics & Materials, and Time Savers.',
  },
]

interface DemoHubPageProps {
  readonly searchParams: Promise<{ status?: string }>
}

export default async function DemoHubPage({ searchParams }: DemoHubPageProps) {
  const { status } = await searchParams
  const notice = status ? STATUS_MESSAGES[status] : undefined

  return (
    <div className="min-h-screen bg-[#e2ebf5]">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <header className="mb-10">
          <span className="inline-flex items-center gap-2 rounded-full bg-[#f97316] px-3 py-1 text-xs font-semibold uppercase tracking-wide text-white">
            <span className="h-2 w-2 rounded-full bg-white" />
            Live demo
          </span>

          <h1 className="mt-5 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
            This is the real My Teachers Toolbox
          </h1>

          <p className="mt-4 max-w-2xl text-base text-slate-700 sm:text-lg">
            Not a video, not a mock-up. Pick any tool below and you land in the
            actual app, generating real output with real AI. No signup, no card.
            Saving, exporting and printing are the only things turned off.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              href="/signup"
              className="inline-flex items-center rounded-lg bg-[#f97316] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#ea580c]"
            >
              Start your 14-day free trial
            </Link>
          </div>
        </header>

        {notice && (
          <div
            role="status"
            className="mb-8 rounded-xl border border-amber-300 bg-amber-50 p-5"
          >
            <h2 className="text-sm font-semibold text-amber-900">
              {notice.title}
            </h2>
            <p className="mt-1 text-sm text-amber-800">{notice.body}</p>
          </div>
        )}

        <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {DEMO_SECTIONS.map((section) => (
            <li key={section.slug}>
              {/*
                A plain link, not a button with an onClick. The entry point is a
                GET route handler, so this works with no JavaScript at all —
                which matters on a public marketing surface where a hydration
                failure must not make the demo unreachable.
              */}
              <Link
                href={`/api/demo/start?section=${section.slug}`}
                prefetch={false}
                className="flex h-full flex-col rounded-xl border border-[#1e3a5f] bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-[#f97316] hover:shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f97316] focus-visible:ring-offset-2"
              >
                <span
                  aria-hidden="true"
                  className="flex h-12 w-12 items-center justify-center rounded-xl text-2xl ring-1 ring-inset ring-black/10"
                  style={{ backgroundColor: section.accent }}
                >
                  {section.icon}
                </span>

                <h2 className="mt-4 text-lg font-semibold text-slate-900">
                  {section.title}
                </h2>

                <p className="mt-1 flex-1 text-sm text-slate-600">
                  {section.description}
                </p>

                <span className="mt-4 flex flex-wrap gap-1.5">
                  {section.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-[#1e3a5f] bg-[#f8fafc] px-2.5 py-1 text-xs font-medium text-slate-900"
                    >
                      {tag}
                    </span>
                  ))}
                </span>
              </Link>
            </li>
          ))}
          {/*
            The grid leaves two empty cells on desktop (10 sections across three
            columns). Rather than leave a hole, this panel answers the question
            the demo itself creates: a visitor who has only seen these ten cards
            has no way to know what the paid product also contains, and may
            reasonably assume the demo IS the product.

            Every feature named here is real and reachable from the signed-in
            sidebar — Dashboard, Curriculum Map, Documents, Communication, Team
            and Tutorials — plus the three Emergency categories the demo
            allowlist deliberately excludes. No counts, no invented tools.
          */}
          <li className="sm:col-span-2">
            <div className="flex h-full flex-col rounded-xl border border-[#1e3a5f] bg-[#1e3a5f] p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-white">
                This is a slice of the app, not all of it
              </h2>

              <p className="mt-2 text-sm text-white/75">
                The ten tools above are real and fully working. These are
                part of the product too, and are not in the demo:
              </p>

              <ul className="mt-4 grid flex-1 gap-x-6 gap-y-3 sm:grid-cols-2">
                {NOT_IN_DEMO.map((item) => (
                  <li key={item.title} className="flex gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#f97316]"
                    />
                    <span className="text-sm text-white/85">
                      <strong className="font-semibold text-white">
                        {item.title}
                      </strong>{' '}
                      — {item.body}
                    </span>
                  </li>
                ))}
              </ul>

              <p className="mt-5 border-t border-white/20 pt-4 text-sm text-white/85">
                In here, saving, exporting, printing and regenerating are
                switched off.{' '}
                <strong className="font-semibold text-white">
                  On the free trial every one of them is on
                </strong>{' '}
                — 14 days, no card.
              </p>

              <Link
                href="/signup"
                className="mt-4 inline-flex w-fit items-center rounded-lg bg-[#f97316] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#ea580c] focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#1e3a5f]"
              >
                Start your 14-day free trial
              </Link>
            </div>
          </li>
        </ul>

        <footer className="mt-14 border-t border-[#1e3a5f]/30 pt-6">
          <p className="text-sm text-slate-600">
            Everything you generate in the demo is yours to copy. To save,
            export or print it,{' '}
            <Link
              href="/signup"
              className="font-semibold text-[#f97316] underline underline-offset-2 hover:text-[#ea580c]"
            >
              start your free trial
            </Link>
            .
          </p>
        </footer>
      </div>
    </div>
  )
}
