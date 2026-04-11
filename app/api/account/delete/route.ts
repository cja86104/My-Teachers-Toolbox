import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'

// DELETE /api/account/delete
// Permanently deletes the authenticated user's account from both the
// profiles table and Supabase auth.users. Uses the admin client because
// auth.admin.deleteUser requires the service_role key.
export async function DELETE() {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const adminClient = createAdminClient()

    // Delete the profile row first (explicit, in case cascade is not configured)
    await adminClient.from('profiles').delete().eq('id', user.id)

    // Delete the auth user — this is the step the client-side code was missing
    const { error } = await adminClient.auth.admin.deleteUser(user.id)

    if (error) {
      console.error('Error deleting auth user:', error)
      return NextResponse.json({ error: 'Failed to delete account' }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Account deletion error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
