import { createClient } from '@supabase/supabase-js'
import type { Database } from '@/lib/types/database'

// Admin client uses service_role key to bypass RLS
// Use ONLY for server-side operations where user is already authenticated
// and we need to perform admin-level database operations

let adminClient: ReturnType<typeof createClient<Database>> | null = null

export function createAdminClient() {
  if (adminClient) {
    return adminClient
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error(
      'Missing SUPABASE_SERVICE_ROLE_KEY environment variable. ' +
      'Add it to your .env.local file. Find it in Supabase Dashboard > Settings > API > service_role key'
    )
  }

  adminClient = createClient<Database>(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })

  return adminClient
}