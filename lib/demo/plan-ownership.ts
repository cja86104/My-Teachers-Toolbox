import 'server-only'
import { createHmac, timingSafeEqual } from 'node:crypto'
import { cookies } from 'next/headers'

/**
 * Per-visitor ownership of lesson plans generated inside the public demo.
 *
 * ── The problem this solves ──────────────────────────────────────────────────
 * Every demo visitor is the same Supabase user. /api/planner/generate is the
 * one tool in the demo that genuinely must write — generating a week plan IS
 * persisting it, there is no ephemeral render path, and the planner is too
 * central to fake. So demo visitors really do insert rows into lesson_plans,
 * daily_lessons and subject_lessons under the shared account.
 *
 * Without something in between, the next visitor's /planner list would show
 * every plan every previous visitor generated, and could open any of them.
 * That is the cross-visitor data leak that blocking Save buttons alone does
 * not close.
 *
 * ── The mechanism ────────────────────────────────────────────────────────────
 * When a demo visitor generates a plan, its id is appended to a signed,
 * httpOnly cookie held by that browser. The /planner list, the /planner/[id]
 * page and the regenerate routes all consult this cookie: a plan the browser
 * did not create does not exist as far as that visitor is concerned.
 *
 * This is the capability model — you can reach a thing if you hold its
 * unguessable identifier — which this app already uses for /portal/[code].
 * Two properties carry it:
 *
 *   - Plan ids are UUIDv4. Enumerating them is not feasible, so the only way
 *     to learn another visitor's id is to already have it.
 *   - The cookie is httpOnly, so page script cannot read or extend it, and
 *     signed, so a visitor who does learn an id cannot paste it in.
 *
 * The signature is what makes the second point true. Without it the cookie is
 * a client-controlled list of "plans I may open", which is not an access
 * control at all.
 *
 * ── Key material ─────────────────────────────────────────────────────────────
 * DEMO_IP_HASH_SALT is reused rather than adding another required secret for
 * every environment to keep in sync. That is safe because the HMAC input is
 * domain-separated: this module's messages are prefixed with a constant that
 * lib/supabase/anon-rate-limit.ts never produces, so signatures from one
 * cannot be replayed as signatures for the other.
 *
 * Missing key fails closed and loud — an unsigned cookie would be worse than
 * a broken planner.
 */

const COOKIE_NAME = 'mtt_demo_plans'

/**
 * How many plan ids one browser may accumulate. A demo visitor generates a
 * handful; the cap exists so the cookie cannot grow toward the 4KB header
 * limit and start silently truncating, which would look like a visitor's own
 * plans disappearing. Oldest ids are dropped first.
 */
const MAX_TRACKED_PLANS = 20

/** Matches the demo session's useful life; the nightly wipe removes the rows. */
const COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24

/**
 * Domain separation constant. Any change here invalidates every outstanding
 * cookie, which is a safe failure (visitors lose sight of plans they generated
 * before the change) but not a silent one.
 */
const SIGNING_CONTEXT = 'mtt-demo-plan-ownership:v1:'

function getSigningKey(): string {
  const salt = process.env.DEMO_IP_HASH_SALT
  if (!salt) {
    throw new Error(
      'DEMO_IP_HASH_SALT is not set. It signs the demo planner ownership ' +
        'cookie, which is what stops one demo visitor from opening another ' +
        "visitor's generated lesson plan. Refusing to issue an unsigned cookie.",
    )
  }
  return salt
}

function sign(encodedPayload: string): string {
  return createHmac('sha256', getSigningKey())
    .update(`${SIGNING_CONTEXT}${encodedPayload}`)
    .digest('hex')
}

/**
 * Constant-time signature comparison.
 *
 * `timingSafeEqual` throws on length mismatch rather than returning false, and
 * a forged cookie can carry any length, so the length check comes first and
 * the call is guarded.
 */
function signatureMatches(expected: string, actual: string): boolean {
  if (expected.length !== actual.length) return false
  try {
    return timingSafeEqual(Buffer.from(expected, 'utf8'), Buffer.from(actual, 'utf8'))
  } catch {
    return false
  }
}

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/**
 * Reads the plan ids this browser is allowed to see.
 *
 * Returns an empty list for every failure — no cookie, malformed cookie, bad
 * signature, unparseable ids. A demo visitor with no valid cookie simply has
 * no plans, which is the correct and safe reading of "we cannot prove this
 * browser created anything".
 */
export async function readOwnedPlanIds(): Promise<readonly string[]> {
  const store = await cookies()
  const raw = store.get(COOKIE_NAME)?.value
  if (!raw) return []

  const separator = raw.lastIndexOf('.')
  if (separator <= 0) return []

  const encodedPayload = raw.slice(0, separator)
  const providedSignature = raw.slice(separator + 1)

  let expectedSignature: string
  try {
    expectedSignature = sign(encodedPayload)
  } catch (err) {
    console.error('[demo/plan-ownership] cannot verify cookie:', err)
    return []
  }

  if (!signatureMatches(expectedSignature, providedSignature)) {
    // Either tampering or a rotated key. Both mean "trust nothing here".
    return []
  }

  let payload: string
  try {
    payload = Buffer.from(encodedPayload, 'base64url').toString('utf8')
  } catch {
    return []
  }

  return payload
    .split(',')
    .filter((id) => UUID_PATTERN.test(id))
    .slice(-MAX_TRACKED_PLANS)
}

/**
 * Records that this browser created `planId`.
 *
 * Throws if the signing key is absent. The caller — /api/planner/generate —
 * must let that surface rather than swallow it: a plan recorded under an
 * unsigned or missing cookie is a plan the visitor cannot open, and silently
 * returning success would show them a spinner that never resolves.
 */
export async function recordOwnedPlanId(planId: string): Promise<void> {
  if (!UUID_PATTERN.test(planId)) {
    throw new Error(`[demo/plan-ownership] refusing to record non-UUID id: ${planId}`)
  }

  const existing = await readOwnedPlanIds()
  // De-duplicate, keep insertion order, drop oldest beyond the cap.
  const next = [...existing.filter((id) => id !== planId), planId].slice(
    -MAX_TRACKED_PLANS,
  )

  const encodedPayload = Buffer.from(next.join(','), 'utf8').toString('base64url')
  const value = `${encodedPayload}.${sign(encodedPayload)}`

  const store = await cookies()
  store.set(COOKIE_NAME, value, {
    httpOnly: true,
    // Off on localhost so the demo is testable in `npm run dev` over http.
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: COOKIE_MAX_AGE_SECONDS,
  })
}

/** True when this browser generated the plan. */
export async function demoOwnsPlan(planId: string): Promise<boolean> {
  const owned = await readOwnedPlanIds()
  return owned.includes(planId)
}

/**
 * Narrows a list of the demo account's lesson plans to the ones this browser
 * generated.
 *
 * Used by the /planner list page. Filtering in application code rather than in
 * the query keeps the demo branch to one line at the call site and leaves the
 * normal user's query completely untouched.
 */
export async function filterToOwnedPlans<T extends { id: string }>(
  plans: readonly T[],
): Promise<T[]> {
  const owned = await readOwnedPlanIds()
  if (owned.length === 0) return []
  return plans.filter((plan) => owned.includes(plan.id))
}
