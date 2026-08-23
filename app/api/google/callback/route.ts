import { NextRequest, NextResponse } from 'next/server'
import { timingSafeEqual } from 'node:crypto'
import { createClient } from '@/lib/supabase/server'
import { requireActiveSubscription } from '@/lib/supabase/subscription'
import {
  DRIVE_SCOPE,
  exchangeCodeForTokens,
  fetchGoogleAccountEmail,
  revokeGoogleToken,
} from '@/lib/google/drive-config'
import { saveDriveConnection } from '@/lib/google/connection-store'

/**
 * Completes the Google Drive connection flow.
 *
 * Every failure path redirects back to /documents with a short error code
 * rather than rendering JSON: a teacher arrives here by browser navigation, and
 * a raw error object is not an answer. Details go to the server log.
 */

const RETURN_PATH = '/documents'

function backTo(request: NextRequest, params: Record<string, string>) {
  const url = new URL(RETURN_PATH, request.nextUrl.origin)
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value)
  }
  const response = NextResponse.redirect(url)
  // The flow is over either way — do not leave single-use secrets in the jar.
  response.cookies.delete('google_oauth_state')
  response.cookies.delete('google_oauth_verifier')
  return response
}

/** Constant-time comparison that tolerates differing lengths. */
function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a)
  const bufB = Buffer.from(b)
  if (bufA.length !== bufB.length) return false
  return timingSafeEqual(bufA, bufB)
}

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.redirect(new URL('/login', request.nextUrl.origin))
    }

    const subscriptionBlock = await requireActiveSubscription(supabase, user.id)
    if (subscriptionBlock) return subscriptionBlock

    const params = request.nextUrl.searchParams

    // The teacher clicked Cancel, or Google refused. Not an error worth logging.
    const oauthError = params.get('error')
    if (oauthError) {
      return backTo(request, { drive: 'cancelled' })
    }

    const code = params.get('code')
    const returnedState = params.get('state')
    const expectedState = request.cookies.get('google_oauth_state')?.value
    const codeVerifier = request.cookies.get('google_oauth_verifier')?.value

    if (!code || !returnedState || !expectedState || !codeVerifier) {
      console.error('[google/callback] Missing code, state or verifier.')
      return backTo(request, { drive: 'error' })
    }

    // CSRF gate. A mismatch means this callback did not originate from a
    // Connect click in this browser, so nothing gets bound to this account.
    if (!safeEqual(returnedState, expectedState)) {
      console.error('[google/callback] OAuth state mismatch — refusing.')
      return backTo(request, { drive: 'error' })
    }

    const tokens = await exchangeCodeForTokens(code, codeVerifier)

    // Google can grant less than was asked for. Without Drive access the
    // connection is useless, so revoke immediately rather than storing a
    // credential that will fail at the moment a teacher tries to use it.
    if (!tokens.grantedScope.includes(DRIVE_SCOPE)) {
      await revokeGoogleToken(tokens.refreshToken)
      console.error('[google/callback] drive.file was not granted.')
      return backTo(request, { drive: 'scope_denied' })
    }

    const googleAccountEmail = await fetchGoogleAccountEmail(tokens.accessToken)

    await saveDriveConnection({
      userId: user.id,
      refreshToken: tokens.refreshToken,
      googleAccountEmail,
      grantedScope: tokens.grantedScope,
    })

    return backTo(request, { drive: 'connected' })
  } catch (error) {
    // Never log the error body verbatim — Google echoes request parameters,
    // which include the authorization code and the client secret.
    console.error(
      '[google/callback] Connection failed:',
      error instanceof Error ? error.message : 'unknown error',
    )
    return backTo(request, { drive: 'error' })
  }
}
