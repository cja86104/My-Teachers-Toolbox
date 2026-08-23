import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getDriveConnectionStatus } from '@/lib/google/connection-store'

/**
 * Whether this teacher has Google Drive connected, and to which account.
 *
 * Returns no token material of any kind — the connection table is unreadable
 * from a user session by design (migration 011), and this is the only view of
 * it a client ever gets.
 */
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const status = await getDriveConnectionStatus(user.id)

    if (!status) {
      return NextResponse.json({ connected: false })
    }

    return NextResponse.json({
      connected: true,
      googleAccountEmail: status.googleAccountEmail,
      connectedAt: status.connectedAt,
    })
  } catch (error) {
    console.error(
      '[google/status] Failed:',
      error instanceof Error ? error.message : 'unknown error',
    )
    return NextResponse.json({ error: 'Could not read status.' }, { status: 500 })
  }
}
