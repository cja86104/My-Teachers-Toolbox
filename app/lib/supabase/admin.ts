import 'server-only'
import { createClient } from '@supabase/supabase-js'
import type { Database } from '@/lib/types/database'

/**
 * Creates a Supabase client using the service_role key.
 *
 * THIS CLIENT BYPASSES ALL ROW LEVEL SECURITY POLICIES.
 *
 * Rules of use:
 *  1. Only call this from server-side code (API routes, Server Actions).
 *     The `import 'server-only'` at the top of this file enforces this at
 *     build time — any accidental client-side import will throw a hard error.
 *  2. Always verify the requesting user's identity and authorization BEFORE
 *     calling this function. The admin client must never be used as a
 *     substitute for proper access control.
 *  3. A fresh instance is created per call. The client is stateless
 *     (no session, no token refresh) so there is no performance cost
 *     to this approach, and it eliminates the risk of shared state
 *     across requests.
 */
export function createAdminClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error(
      'Missing required environment variables for admin client. ' +
        'Ensure NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are ' +
        'set. Find the service_role key in Supabase Dashboard > Settings > API.',
    )
  }

  return createClient<Database>(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })
}
