import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { activateTrialForUser } from '@/lib/supabase/activate-trial'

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
 *
 * Idempotency:
 *   - `profiles.upsert` with `onConflict: 'id'` is safe to call multiple
 *     times for the same user.
 *   - `activateTrialForUser` is documented as idempotent and is wrapped in
 *     a try/catch so a transient failure does not block onboarding.
 */

interface CompleteSignupRequest {
  full_name: string
}

const FULL_NAME_MAX_LENGTH = 120

function isCompleteSignupRequest(
  payload: unknown
): payload is CompleteSignupRequest {
  if (typeof payload !== 'object' || payload === null) {
    return false
  }
  const candidate = payload as { full_name?: unknown }
  return typeof candidate.full_name === 'string'
}

export async function POST(request: Request) {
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

  // 2) Parse + validate body.
  let payload: unknown
  try {
    payload = await request.json()
  } catch {
    return NextResponse.json(
      { error: 'Invalid JSON request body' },
      { status: 400 }
    )
  }

  if (!isCompleteSignupRequest(payload)) {
    return NextResponse.json(
      { error: 'Missing or invalid full_name' },
      { status: 400 }
    )
  }

  const fullName = payload.full_name.trim()
  if (fullName.length === 0) {
    return NextResponse.json(
      { error: 'full_name cannot be empty' },
      { status: 400 }
    )
  }
  if (fullName.length > FULL_NAME_MAX_LENGTH) {
    return NextResponse.json(
      {
        error: `full_name must be ${FULL_NAME_MAX_LENGTH} characters or fewer`,
      },
      { status: 400 }
    )
  }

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
