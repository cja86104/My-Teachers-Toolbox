import { NextResponse, type NextRequest } from 'next/server'
import { timingSafeEqual } from 'node:crypto'
import { createAdminClient } from '@/lib/supabase/admin'
import { requireDemoAccountId } from '@/lib/supabase/demo'
import type { Database } from '@/lib/types/database'

/**
 * GET /api/cron/demo-wipe — nightly cleanup of the shared demo account (§8).
 *
 * Defence in depth, not the primary control. The primary control is the
 * server-side write block in lib/demo/policy.ts, which refuses every save,
 * edit and export for the demo account. This exists because that block is a
 * list, and a list can be wrong: if a future route persists something nobody
 * remembered to gate, this is what stops it accumulating forever in an account
 * the public can reach.
 *
 * ── What actually accrues today ──────────────────────────────────────────────
 * One thing: lesson plans. /api/planner/generate is the single write the demo
 * is allowed to perform, because generating a week plan IS persisting it and
 * the planner is too central to fake. Those rows are already invisible to other
 * visitors (lib/demo/plan-ownership.ts scopes them to the generating browser),
 * so this job is about not letting them pile up rather than about privacy.
 *
 * Every other table below is currently unreachable for the demo account. They
 * are wiped anyway — that is the entire point of a backstop.
 *
 * ── What is deliberately NOT wiped ───────────────────────────────────────────
 *   demo_usage_log  — clearing it would reset the rolling 7-day budget every
 *                     night, silently turning the weekly cap into a daily one
 *                     and multiplying the spend ceiling by seven. It prunes
 *                     itself inside check_demo_usage().
 *   api_usage,      — these are the record of what the demo cost. Deleting
 *   api_usage_logs,   them would destroy the only data you have for sizing
 *   usage_tracking    DEMO_WEEKLY_LIMIT against reality.
 *   rate_limit_log  — self-pruning to a 60-second window (migration 008).
 *   profiles        — the demo account's own row. Deleting it would break the
 *                     demo entirely.
 *
 * ── Auth ─────────────────────────────────────────────────────────────────────
 * Vercel Cron sends `Authorization: Bearer $CRON_SECRET` automatically once
 * CRON_SECRET is set on the project. This route is otherwise public — it has to
 * be, since a cron has no session — so that bearer check is the only thing
 * standing in front of a destructive operation. It fails closed when the secret
 * is unset rather than running unauthenticated.
 */

// Deletes rows and reads env; must never be cached or statically evaluated.
export const dynamic = 'force-dynamic'

/**
 * Tables wiped by user_id.
 *
 * Names verified against lib/types/database.ts rather than inferred from route
 * names — `/api/sub-readiness` writes `sub_readiness_settings`, and
 * `/api/emergency/coverage-settings` writes `coverage_settings`, neither of
 * which you would guess correctly from the URL.
 *
 * If sample content is ever seeded onto the demo account, it will be deleted by
 * this job. Seeded rows would need an exemption here first.
 *
 * TYPING: `as const satisfies readonly PublicTableName[]`, not
 * `readonly string[]`. The generated Supabase client types `.from()` to the
 * union of real table names, so a widened `string` does not compile. `as const`
 * keeps the literals so `.eq('user_id', ...)` can be checked against the actual
 * columns, and `satisfies` makes a typo here a build error rather than a
 * runtime failure at 3am when nobody is watching the cron log.
 */
type PublicTableName = keyof Database['public']['Tables']

const USER_SCOPED_TABLES = [
  'activities',
  'sub_feedback',
  'sub_readiness_settings',
  'coverage_settings',
  'schedule_changes',
  'parent_contacts',
  'communication_logs',
  'incidents',
] as const satisfies readonly PublicTableName[]

interface WipeResult {
  table: string
  deleted: number | null
  error?: string
}

/**
 * Constant-time bearer comparison.
 *
 * `timingSafeEqual` throws on a length mismatch rather than returning false,
 * and the supplied header can be any length, so the length check comes first.
 */
function isAuthorised(request: NextRequest): boolean {
  const secret = process.env.CRON_SECRET
  if (!secret) {
    console.error(
      '[cron/demo-wipe] CRON_SECRET is not set. Refusing to run: this route ' +
        'deletes rows and that secret is the only thing authenticating it.',
    )
    return false
  }

  const header = request.headers.get('authorization') ?? ''
  const expected = `Bearer ${secret}`

  if (header.length !== expected.length) return false

  try {
    return timingSafeEqual(Buffer.from(header), Buffer.from(expected))
  } catch {
    return false
  }
}

export async function GET(request: NextRequest) {
  if (!isAuthorised(request)) {
    // 401 with no detail — an unauthorised caller learns nothing about whether
    // the secret is set, wrong, or the route exists for a different purpose.
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  let demoUserId: string
  try {
    demoUserId = requireDemoAccountId()
  } catch (err) {
    console.error('[cron/demo-wipe]', err)
    return NextResponse.json(
      { error: 'Demo account is not configured' },
      { status: 503 },
    )
  }

  const admin = createAdminClient()
  const results: WipeResult[] = []

  // ── Lesson plans, children first ──────────────────────────────────────────
  // daily_lessons and subject_lessons have no user_id; they are reached only
  // through lesson_plan_id. Deleted deepest-first so this works whether or not
  // the foreign keys were declared ON DELETE CASCADE — relying on a cascade
  // that may not exist would leave orphans behind silently.
  const { data: plans, error: plansError } = await admin
    .from('lesson_plans')
    .select('id')
    .eq('user_id', demoUserId)

  if (plansError) {
    console.error('[cron/demo-wipe] could not list lesson plans:', plansError.message)
    results.push({ table: 'lesson_plans', deleted: null, error: plansError.message })
  } else {
    const planIds = (plans ?? []).map((row) => row.id)

    if (planIds.length > 0) {
      const { data: days, error: daysError } = await admin
        .from('daily_lessons')
        .select('id')
        .in('lesson_plan_id', planIds)

      if (daysError) {
        results.push({ table: 'daily_lessons', deleted: null, error: daysError.message })
      } else {
        const dayIds = (days ?? []).map((row) => row.id)

        if (dayIds.length > 0) {
          const { count, error } = await admin
            .from('subject_lessons')
            .delete({ count: 'exact' })
            .in('daily_lesson_id', dayIds)
          results.push({
            table: 'subject_lessons',
            deleted: count ?? null,
            ...(error ? { error: error.message } : {}),
          })
        }

        const { count, error } = await admin
          .from('daily_lessons')
          .delete({ count: 'exact' })
          .in('lesson_plan_id', planIds)
        results.push({
          table: 'daily_lessons',
          deleted: count ?? null,
          ...(error ? { error: error.message } : {}),
        })
      }
    }

    const { count, error } = await admin
      .from('lesson_plans')
      .delete({ count: 'exact' })
      .eq('user_id', demoUserId)
    results.push({
      table: 'lesson_plans',
      deleted: count ?? null,
      ...(error ? { error: error.message } : {}),
    })
  }

  // ── Everything else, keyed on user_id ─────────────────────────────────────
  // One table failing does not stop the rest: a missing table or a changed
  // column should not leave the other seven uncleaned. Each outcome is
  // reported so a persistent failure is visible in the cron log rather than
  // silently skipped.
  for (const table of USER_SCOPED_TABLES) {
    const { count, error } = await admin
      .from(table)
      .delete({ count: 'exact' })
      .eq('user_id', demoUserId)

    if (error) {
      console.error(`[cron/demo-wipe] ${table}:`, error.message)
      results.push({ table, deleted: null, error: error.message })
    } else {
      results.push({ table, deleted: count ?? null })
    }
  }

  const totalDeleted = results.reduce((sum, r) => sum + (r.deleted ?? 0), 0)
  const failures = results.filter((r) => r.error !== undefined)

  console.log(
    `[cron/demo-wipe] removed ${totalDeleted} rows across ${results.length} ` +
      `tables, ${failures.length} failure(s)`,
  )

  // 200 even with partial failures: the job did run, and returning 500 would
  // make Vercel's cron log show a hard failure for what may be one absent
  // table. The body carries the detail.
  return NextResponse.json({
    ok: failures.length === 0,
    totalDeleted,
    results,
  })
}
