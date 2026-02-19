import { createClient } from '@supabase/supabase-js'
import type { Database } from '@/lib/types/database'

// Admin client uses service_role key to bypass RLS.
// Use ONLY for server-side operations where the user is already authenticated.
//
// Note: No module-level singleton here. Next.js serverless functions can share
// module state across requests in unexpected ways, so we create a fresh client
// per call. The Supabase client itself is lightweight — this is safe.

export function createAdminClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error(
      'Missing required environment variables: NEXT_PUBLIC_SUPABASE_URL and/or ' +
      'SUPABASE_SERVICE_ROLE_KEY. Verify they are set in your deployment environment.'
    )
  }

  return createClient<Database>(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })
}
