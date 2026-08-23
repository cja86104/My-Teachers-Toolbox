import { NextRequest, NextResponse } from 'next/server'
import { createHash, randomBytes } from 'node:crypto'
import { createClient } from '@/lib/supabase/server'
import { requireActiveSubscription } from '@/lib/supabase/subscription'
import { buildAuthUrl } from '@/lib/google/drive-config'

/**
 * Starts the Google Drive connection flow.
 *
 * ── Two separate protections, both required ─────────────────────────────────
 * `state` defends the callback against CSRF: without it, an attacker can hand a
 * signed-in teacher a crafted callback URL and silently bind THEIR Google
 * account to the teacher's MTT account. The nonce lives in an httpOnly cookie
 * so it cannot be read or forged by script.
 *
 * PKCE (code_verifier / code_challenge) defends the authorization code itself.
 * This is a confidential client, so PKCE is not strictly required — it is here
 * because it costs nothing and removes the whole class of attack where a leaked
 * code is redeemed by someone else.
 *
 * Both cookies are short-lived and scoped to /api/google: they are useless
 * outside the ten minutes between clicking Connect and returning from Google.
 */

const COOKIE_MAX_AGE_SECONDS = 600

function base64Url(buffer: Buffer): string {
  return buffer.toString('base64url')
}

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Connecting Drive is a subscriber feature. The demo account cannot reach
    // this route at all (lib/demo/policy.ts is default-deny), but a lapsed
    // account must not be able to bind a Google account either.
    const subscriptionBlock = await requireActiveSubscription(supabase, user.id)
    if (subscriptionBlock) return subscriptionBlock

    const state = base64Url(randomBytes(32))
    const codeVerifier = base64Url(randomBytes(64))
    const codeChallenge = base64Url(
      createHash('sha256').update(codeVerifier).digest(),
    )

    const response = NextResponse.redirect(buildAuthUrl(state, codeChallenge))

    const cookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax' as const,
      path: '/api/google',
      maxAge: COOKIE_MAX_AGE_SECONDS,
    }

    response.cookies.set('google_oauth_state', state, cookieOptions)
    response.cookies.set('google_oauth_verifier', codeVerifier, cookieOptions)

    return response
  } catch (error) {
    console.error('[google/connect] Failed to start OAuth flow:', error)
    return NextResponse.json(
      { error: 'Could not start the Google Drive connection.' },
      { status: 500 },
    )
  }
}
