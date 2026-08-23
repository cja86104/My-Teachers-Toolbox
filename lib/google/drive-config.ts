import 'server-only'

/**
 * Google OAuth + Drive configuration and raw token operations.
 *
 * ── Scope ────────────────────────────────────────────────────────────────────
 * drive.file ONLY. That grants per-file access to files this app creates, and
 * nothing else — we cannot see, open or list anything else in a teacher's
 * Drive. It is what the Student Data Policy promises, and it is also why this
 * integration needs only basic app verification rather than the restricted-
 * scope security assessment. Widening this scope is not a code change, it is a
 * compliance decision.
 *
 * ── What we store ────────────────────────────────────────────────────────────
 * The refresh token, encrypted (lib/google/token-crypto.ts). Access tokens are
 * short-lived and fetched on demand; storing them would add a second
 * credential to protect for no benefit.
 */

const AUTH_ENDPOINT = 'https://accounts.google.com/o/oauth2/v2/auth'
const TOKEN_ENDPOINT = 'https://oauth2.googleapis.com/token'
const REVOKE_ENDPOINT = 'https://oauth2.googleapis.com/revoke'
const USERINFO_ENDPOINT = 'https://www.googleapis.com/oauth2/v2/userinfo'

/** The only scope this integration requests. See the header before changing. */
export const DRIVE_SCOPE = 'https://www.googleapis.com/auth/drive.file'

/**
 * Requested alongside drive.file purely so the teacher can be shown WHICH
 * Google account they connected. Non-sensitive, and it prevents the confusing
 * case of someone connecting a personal account by accident and never knowing.
 */
export const EMAIL_SCOPE = 'https://www.googleapis.com/auth/userinfo.email'

export const REQUESTED_SCOPES = `${DRIVE_SCOPE} ${EMAIL_SCOPE}`

interface GoogleCredentials {
  clientId: string
  clientSecret: string
  redirectUri: string
}

/**
 * Reads and validates the OAuth credentials.
 *
 * Throws rather than returning null: every caller is a route that cannot do
 * anything useful without these, and a clear configuration error beats a
 * confusing 400 from Google.
 */
export function getGoogleCredentials(): GoogleCredentials {
  const clientId = process.env.GOOGLE_CLIENT_ID
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET
  const appUrl = process.env.NEXT_PUBLIC_APP_URL

  if (!clientId) throw new Error('Missing GOOGLE_CLIENT_ID')
  if (!clientSecret) throw new Error('Missing GOOGLE_CLIENT_SECRET')
  if (!appUrl) throw new Error('Missing NEXT_PUBLIC_APP_URL')

  // Google matches the redirect URI as an exact string, including the www.
  // NEXT_PUBLIC_APP_URL is the single source of truth so this can never drift
  // from what is registered — the same class of mistake as the Stripe webhook
  // that failed because Stripe does not follow a 307 from the apex domain.
  return {
    clientId,
    clientSecret,
    redirectUri: `${appUrl.replace(/\/$/, '')}/api/google/callback`,
  }
}

/** Builds the Google consent URL for a teacher to approve. */
export function buildAuthUrl(state: string, codeChallenge: string): string {
  const { clientId, redirectUri } = getGoogleCredentials()

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: REQUESTED_SCOPES,
    // offline + consent is what actually returns a refresh token. Without
    // prompt=consent Google omits it on any re-authorisation, and the
    // connection silently becomes single-use.
    access_type: 'offline',
    prompt: 'consent',
    include_granted_scopes: 'true',
    state,
    code_challenge: codeChallenge,
    code_challenge_method: 'S256',
  })

  return `${AUTH_ENDPOINT}?${params.toString()}`
}

export interface TokenExchangeResult {
  refreshToken: string
  accessToken: string
  grantedScope: string
}

/** Exchanges an authorization code for tokens. */
export async function exchangeCodeForTokens(
  code: string,
  codeVerifier: string,
): Promise<TokenExchangeResult> {
  const { clientId, clientSecret, redirectUri } = getGoogleCredentials()

  const response = await fetch(TOKEN_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      grant_type: 'authorization_code',
      code_verifier: codeVerifier,
    }),
  })

  if (!response.ok) {
    // Google echoes the request in error bodies. Log the status only — the body
    // can contain the code and client_secret.
    throw new Error(`Google token exchange failed with status ${response.status}`)
  }

  const data = (await response.json()) as {
    refresh_token?: string
    access_token?: string
    scope?: string
  }

  if (!data.refresh_token) {
    throw new Error(
      'Google did not return a refresh token. This happens when the account ' +
        'has already granted access and prompt=consent was not sent.',
    )
  }
  if (!data.access_token) {
    throw new Error('Google did not return an access token.')
  }

  return {
    refreshToken: data.refresh_token,
    accessToken: data.access_token,
    grantedScope: data.scope ?? '',
  }
}

/** Exchanges a stored refresh token for a short-lived access token. */
export async function refreshAccessToken(refreshToken: string): Promise<string> {
  const { clientId, clientSecret } = getGoogleCredentials()

  const response = await fetch(TOKEN_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      refresh_token: refreshToken,
      client_id: clientId,
      client_secret: clientSecret,
      grant_type: 'refresh_token',
    }),
  })

  if (!response.ok) {
    throw new Error(`Google token refresh failed with status ${response.status}`)
  }

  const data = (await response.json()) as { access_token?: string }
  if (!data.access_token) {
    throw new Error('Google did not return an access token on refresh.')
  }

  return data.access_token
}

/** Reads the email address of the account that just authorised. */
export async function fetchGoogleAccountEmail(accessToken: string): Promise<string> {
  const response = await fetch(USERINFO_ENDPOINT, {
    headers: { Authorization: `Bearer ${accessToken}` },
  })

  if (!response.ok) {
    throw new Error(`Google userinfo failed with status ${response.status}`)
  }

  const data = (await response.json()) as { email?: string }
  if (!data.email) {
    throw new Error('Google userinfo did not include an email address.')
  }

  return data.email
}

/**
 * Revokes a token at Google.
 *
 * Returns true when Google confirms, false otherwise. Callers delete the local
 * row either way: a teacher who clicks Disconnect must end up disconnected on
 * our side even if Google is unreachable, and a token we have thrown away is
 * one we can no longer use.
 */
export async function revokeGoogleToken(token: string): Promise<boolean> {
  try {
    const response = await fetch(REVOKE_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ token }),
    })
    return response.ok
  } catch (error) {
    console.error('[google] Revoke request failed:', error)
    return false
  }
}
