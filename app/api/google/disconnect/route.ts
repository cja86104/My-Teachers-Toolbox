import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { revokeGoogleToken } from '@/lib/google/drive-config'
import {
  deleteDriveConnection,
  getDriveRefreshToken,
} from '@/lib/google/connection-store'

/**
 * Disconnects Google Drive.
 *
 * Revoke first, then delete. Both matter and they are not the same thing:
 * deleting our row stops US using the grant, while revoking tells GOOGLE to
 * tear it down so it also disappears from the teacher's own account
 * permissions page. Doing only the first would leave a teacher believing they
 * had disconnected while Google still listed us as authorised.
 *
 * Deletion happens even when revocation fails. A teacher who clicks Disconnect
 * must end up disconnected on our side regardless of whether Google is
 * reachable, and a token we have thrown away is one we can no longer use.
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Deliberately NOT gated on an active subscription. Someone whose
    // subscription lapsed must still be able to revoke our access to their
    // Drive — withdrawing consent can never be a paid feature.
    const refreshToken = await getDriveRefreshToken(user.id)

    let revoked = false
    if (refreshToken) {
      revoked = await revokeGoogleToken(refreshToken)
    }

    await deleteDriveConnection(user.id)

    return NextResponse.json({ disconnected: true, revokedAtGoogle: revoked })
  } catch (error) {
    console.error(
      '[google/disconnect] Failed:',
      error instanceof Error ? error.message : 'unknown error',
    )
    return NextResponse.json(
      { error: 'Could not disconnect Google Drive.' },
      { status: 500 },
    )
  }
}
