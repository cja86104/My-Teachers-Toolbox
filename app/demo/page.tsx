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

          <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            This is the real My Teachers Toolbox
          </h1>

          <p className="mt-3 max-w-2xl text-base text-slate-600 sm:text-lg">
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
            <span className="text-sm text-slate-500">
              Used by teachers in 46 countries
            </span>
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

        <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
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
                className="flex h-full flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-[#f97316] hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f97316]"
              >
                <span
                  aria-hidden="true"
                  className="flex h-12 w-12 items-center justify-center rounded-xl text-2xl"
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
                      className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
                    >
                      {tag}
                    </span>
                  ))}
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <footer className="mt-12 border-t border-slate-200 pt-6">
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
