import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { activateTrialForUser } from '@/lib/supabase/activate-trial'

/**
 * POST /api/auth/activate-trial
 *
 * Idempotent endpoint that activates a 14-day free trial for newly
 * signed-up users. Safe to call multiple times — it only writes when
 * the user has no existing subscription and no trial already set.
 *
 * Called from SignupForm (client-side) after successful signup +
 * profile creation when email verification is disabled (immediate session).
 */
export async function POST() {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const result = await activateTrialForUser(user.id)
    return NextResponse.json(result)
  } catch (error) {
    console.error('[activate-trial] Unexpected error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
