/**
 * Canonical list of the product sections exposed by the public live demo.
 *
 * This is the single source of truth for "what is in the demo", and three
 * separate things read it:
 *
 *   1. app/api/demo/start/route.ts — resolves the `?section=` slug a hub card
 *      was clicked with into the real application path to land on.
 *   2. lib/supabase/middleware.ts — builds the default-deny path allowlist for
 *      the demo account (§5).
 *   3. The /demo hub UI (§9) — renders one card per entry.
 *
 * Keeping them on one list is what makes the fence auditable: a section that
 * is reachable but not allowlisted, or allowlisted but not reachable, cannot
 * happen by editing only one file.
 *
 * ── Why slugs, not paths, in the URL ─────────────────────────────────────────
 * The entry route takes an opaque `?section=` key and looks it up here, rather
 * than accepting a `?to=/some/path` and validating it. There is no string to
 * sanitise, no `//evil.com` or `/\evil.com` or percent-encoding edge case to
 * get wrong, and no way to reach a path that is not in this file. An unknown
 * slug is simply not found. This removes the open-redirect class entirely
 * instead of defending against it.
 *
 * ── Runtime constraints ──────────────────────────────────────────────────────
 * Imported by middleware, so this must stay Edge-safe: plain data and a Map,
 * no Node built-ins, no `server-only`.
 *
 * Every `path` below was verified against the live app router tree, and every
 * `title` against the component that renders it — app/(dashboard)/emergency/
 * emergency-client.tsx for the seven emergency categories, and
 * components/dashboard/sidebar.tsx for the three standalone tools.
 */

/**
 * `layout` records a real structural difference from §4, not a cosmetic one.
 *
 *   'grid'   — an emergency category hub that already renders three distinct
 *              tools, matching the card → 3-tool pattern the demo mirrors.
 *   'single' — a page that is structurally one tool. These are presented as
 *              what they are; the hub must not fabricate a three-tool split to
 *              make the grid look even.
 */
export interface DemoSection {
  readonly slug: string
  readonly title: string
  readonly path: string
  readonly layout: 'grid' | 'single'
  /** One line, shown under the title on the /demo hub card. */
  readonly description: string
  readonly icon: string
  /** Icon chip colour. Hex rather than a Tailwind class so it survives purge. */
  readonly accent: string
  /**
   * Tool names shown as chips on the card.
   *
   * For the seven emergency categories these are copied verbatim from the
   * `categories` array in app/(dashboard)/emergency/emergency-client.tsx — the
   * same strings a signed-in teacher sees. The hub must not invent tool names;
   * a visitor who clicks through has to find exactly what the card promised.
   */
  readonly tags: readonly string[]
}

/** Public hub page. Also the fallback destination for any unresolved entry. */
export const DEMO_HUB_PATH = '/demo'

export const DEMO_SECTIONS: readonly DemoSection[] = [
  // ── Emergency categories (three real tools each) ──────────────────────────
  {
    slug: 'sub-readiness',
    title: 'Sub Readiness',
    path: '/emergency/sub-readiness',
    layout: 'grid',
    description:
      'Emergency sub plans, seating charts, and quick lesson templates',
    icon: '📋',
    accent: '#3b82f6',
    tags: ['Sub Plans', 'Class Snapshot', 'Day at a Glance'],
  },
  {
    slug: 'communication',
    title: 'Parent Communication',
    path: '/emergency/communication',
    layout: 'grid',
    description:
      'Email templates, conference kits, and translation tools',
    icon: '💬',
    accent: '#f97316',
    tags: ['Email Templates', 'Conference Kit', 'Translation'],
  },
  {
    slug: 'planning',
    title: 'Planning Triage',
    path: '/emergency/planning',
    layout: 'grid',
    description:
      'Pacing guides, curriculum shortcuts, and priority planners',
    icon: '💡',
    accent: '#eab308',
    tags: ['Pacing Guide', 'Priority Planner', 'Standards Filler'],
  },
  {
    slug: 'coverage',
    title: 'Coverage & Schedule',
    path: '/emergency/coverage',
    layout: 'grid',
    description:
      'Schedule swaps, coverage tracking, and daily schedules',
    icon: '📅',
    accent: '#22c55e',
    tags: ['Coverage Request', 'Schedule Board', 'Indoor Recess'],
  },
  {
    slug: 'sel',
    title: 'SEL & Student Support',
    path: '/emergency/sel',
    layout: 'grid',
    description:
      'Check-in tools, calming strategies, and referral templates',
    icon: '🧘',
    accent: '#14b8a6',
    tags: ['Check-In Tools', 'Calming Strategies', 'Referrals'],
  },
  {
    slug: 'management',
    title: 'Classroom Management',
    path: '/emergency/management',
    layout: 'grid',
    description:
      'Reset toolkit, behavior plans, and parent contact tracker',
    icon: '🎯',
    accent: '#ec4899',
    tags: ['Behavior Plans', 'Reset Toolkit', 'Contact Log'],
  },
  {
    slug: 'assessment',
    title: 'Assessment Crunch',
    path: '/emergency/assessment',
    layout: 'grid',
    description:
      'Quick rubrics, grade entry, and data meeting prep',
    icon: '📊',
    accent: '#a855f7',
    tags: ['Rubric Generator', 'Grade Calculator', 'Data Prep'],
  },

  // ── Standalone tools (structurally one tool, not three) ───────────────────
  // NOTE: the sidebar currently labels these "Week Planner" and "Activity
  // Library". The demo titles below follow the build brief. If the product
  // rename lands, both places should move together.
  {
    slug: 'planner',
    title: 'Weekly Planner',
    path: '/planner',
    layout: 'single',
    description:
      'Generate a full week of lesson plans, day by day, across every subject',
    icon: '🗓️',
    accent: '#6366f1',
    tags: ['Week Generator', 'Daily Lessons', 'Materials List'],
  },
  {
    slug: 'activities',
    title: 'Activities Generator',
    path: '/activities',
    layout: 'single',
    description:
      'Classroom-ready activities generated for your grade, subject and time slot',
    icon: '🧩',
    accent: '#06b6d4',
    tags: ['Activity Generator', 'By Grade & Subject', 'Any Duration'],
  },
  {
    slug: 'standards',
    title: 'Standards',
    path: '/standards',
    layout: 'single',
    description:
      'AI-assisted search for your state\u2019s K-5 standards by grade and subject',
    icon: '📖',
    accent: '#ef4444',
    tags: ['State Standards', 'K-5', 'By Subject'],
  },
]

const SECTIONS_BY_SLUG: ReadonlyMap<string, DemoSection> = new Map(
  DEMO_SECTIONS.map((section) => [section.slug, section]),
)

/**
 * Resolves a `?section=` value to a demo section, or null.
 *
 * Null is the only outcome for anything unrecognised — there is deliberately
 * no "closest match" or default-to-first behaviour, because silently landing a
 * visitor somewhere other than the card they clicked would hide a broken link
 * rather than surface it.
 */
export function getDemoSection(slug: string | null | undefined): DemoSection | null {
  if (slug == null || slug === '') return null
  return SECTIONS_BY_SLUG.get(slug) ?? null
}
