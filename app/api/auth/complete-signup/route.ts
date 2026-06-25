import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { activateTrialForUser } from '@/lib/supabase/activate-trial'
import { parseRequestBody } from '@/lib/validation/request'

/**
 * POST /api/auth/complete-signup
 *
 * Finalises a newly signed-up user account on the server.
 *
 * Why this exists:
 *   With email verification disabled at the Supabase Auth level, the
 *   browser receives a valid session immediately after `supabase.auth.signUp`.
 *   However, the `profiles` table's RLS configuration does not grant
 *   authenticated users a direct INSERT path (profile rows are owned by
 *   the database / triggers / service role). A client-side upsert from
 *   the signup form therefore fails with 42501. This route runs the
 *   profile write server-side with the service-role client, so RLS is
 *   bypassed in a controlled, authenticated context.
 *
 * Security:
 *   - The user identity is taken from the verified session cookie, never
 *     from the request body. A logged-in user can only complete their own
 *     signup.
 *   - The admin client is used solely to write the user's own profile row
 *     and to activate their own trial. No cross-user access is possible.
 *   - Input validation is strict: only `full_name` is accepted from the
 *     body, and it is trimmed and length-bounded before being persisted.
 *     Validation uses the shared `parseRequestBody` + Zod pattern so the
 *     400 response shape matches the rest of the API.
 *
 * Idempotency:
 *   - `profiles.upsert` with `onConflict: 'id'` is safe to call multiple
 *     times for the same user.
 *   - `activateTrialForUser` is documented as idempotent and is wrapped in
 *     a try/catch so a transient failure does not block onboarding.
 */

const FULL_NAME_MAX_LENGTH = 120

/**
 * Zod schema for the request body. `trim()` runs before the length checks
 * so leading/trailing whitespace cannot satisfy `min(1)` or inflate the
 * length toward `max`. Mirrors the bounds previously enforced imperatively.
 */
const CompleteSignupSchema = z.object({
  full_name: z.string().trim().min(1).max(FULL_NAME_MAX_LENGTH),
})

export async function POST(request: NextRequest) {
  // 1) Verify session — only the authenticated user can complete their own signup.
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  if (!user.email) {
    // Defensive: a password-signup user should always have an email.
    console.error(
      '[complete-signup] Authenticated user is missing email:',
      user.id
    )
    return NextResponse.json(
      { error: 'Account is missing an email address — please contact support' },
      { status: 500 }
    )
  }

  // 2) Parse + validate body via the shared helper. Returns a 400 with
  //    structured fieldErrors on malformed JSON or schema violations,
  //    matching every other mutation route in this API.
  const { data, response: invalid } = await parseRequestBody(
    request,
    CompleteSignupSchema
  )
  if (invalid) return invalid

  const fullName = data.full_name

  // 3) Upsert profile with admin client. Writes only the fields the signup
  //    form owns — does NOT touch subscription / billing columns (those are
  //    owned by the Stripe webhook + activate-trial helper, and writes to
  //    them by anyone other than the service role are blocked by the
  //    prevent_profile_tampering trigger).
  const admin = createAdminClient()
  const nowIso = new Date().toISOString()

  const { error: upsertError } = await admin
    .from('profiles')
    .upsert(
      {
        id: user.id,
        email: user.email,
        full_name: fullName,
        terms_accepted_at: nowIso,
      },
      { onConflict: 'id' }
    )

  if (upsertError) {
    console.error(
      '[complete-signup] Profile upsert failed:',
      upsertError.message,
      upsertError.code,
      upsertError.details
    )
    return NextResponse.json(
      { error: 'Failed to save profile' },
      { status: 500 }
    )
  }

  // 4) Activate 14-day trial (idempotent). Non-fatal: if this fails for a
  //    transient reason, the user can still proceed to onboarding and the
  //    trial will be picked up the next time anything calls
  //    activateTrialForUser (e.g. callback route for legacy verification
  //    links, or a manual recovery action).
  try {
    await activateTrialForUser(user.id)
  } catch (trialError) {
    console.error(
      '[complete-signup] Trial activation failed (non-fatal):',
      trialError
    )
  }

  return NextResponse.json({ ok: true })
}
