/**
 * Client IP extraction for unauthenticated rate limiting.
 *
 * Only ever used as a rate-limit bucket key, and only after being run through
 * a salted HMAC (lib/supabase/anon-rate-limit.ts). The raw value returned here
 * is never persisted or logged.
 */

/**
 * Bucket key used when no client address can be determined from the request.
 *
 * Every such caller shares one bucket, which makes the limit *stricter* for
 * them, not looser — the failure mode is a false positive, never a bypass.
 * In production behind Vercel this should not occur: the edge always sets
 * `x-forwarded-for`. It does occur in local `next dev`, where there is no
 * proxy in front of the app, so the demo stays exercisable offline.
 */
export const UNIDENTIFIED_CLIENT = 'unidentified-client'

/**
 * Reads the client address from proxy headers.
 *
 * `x-forwarded-for` is a comma-separated chain appended to by each hop, so the
 * leftmost entry is the original client. Note that on a platform that does not
 * overwrite the header, the leftmost entry is client-supplied and therefore
 * spoofable — a determined caller could rotate it to evade the per-IP window.
 * That is precisely why the demo endpoint also carries a global daily ceiling
 * (DEMO_ANON_DAILY_LIMIT), which no amount of header forgery can move.
 *
 * Never returns an empty string; falls back to UNIDENTIFIED_CLIENT.
 */
export function getClientIp(headers: Headers): string {
  const forwardedFor = headers.get('x-forwarded-for')
  if (forwardedFor) {
    const client = forwardedFor.split(',')[0]?.trim()
    if (client) return client
  }

  const realIp = headers.get('x-real-ip')?.trim()
  if (realIp) return realIp

  return UNIDENTIFIED_CLIENT
}
