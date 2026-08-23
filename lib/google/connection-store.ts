import 'server-only'
import { createAdminClient } from '@/lib/supabase/admin'
import {
  decryptRefreshToken,
  encryptRefreshToken,
} from '@/lib/google/token-crypto'

/**
 * Read/write access to google_drive_connections.
 *
 * Everything here uses the service-role client on purpose. The table has RLS
 * enabled with NO policies (migration 011), so a user session cannot reach it
 * at all — this module is the only door, and it never returns ciphertext or a
 * decrypted token to anything that could reach a browser.
 */

export interface DriveConnectionStatus {
  connected: true
  googleAccountEmail: string
  connectedAt: string
  lastUsedAt: string | null
}

/**
 * Stores (or replaces) a teacher's Drive connection.
 *
 * Upsert rather than insert: re-connecting should replace the existing grant
 * rather than fail. The old refresh token is simply overwritten — the caller
 * revokes it first when one exists.
 */
export async function saveDriveConnection(params: {
  userId: string
  refreshToken: string
  googleAccountEmail: string
  grantedScope: string
}): Promise<void> {
  const encrypted = encryptRefreshToken(params.refreshToken)
  const adminClient = createAdminClient()

  const { error } = await adminClient
    .from('google_drive_connections')
    .upsert(
      {
        user_id: params.userId,
        google_account_email: params.googleAccountEmail,
        refresh_token_ciphertext: encrypted.ciphertext,
        refresh_token_iv: encrypted.iv,
        refresh_token_auth_tag: encrypted.authTag,
        key_version: encrypted.keyVersion,
        granted_scope: params.grantedScope,
        connected_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id' },
    )

  if (error) {
    // Never include the row in the log line — it carries the ciphertext.
    console.error('[google] Failed to save Drive connection:', error.message)
    throw new Error('Could not save the Google Drive connection.')
  }
}

/**
 * Connection status for the UI. Deliberately returns no token material — the
 * only fields a client ever sees are which account is linked and when.
 */
export async function getDriveConnectionStatus(
  userId: string,
): Promise<DriveConnectionStatus | null> {
  const adminClient = createAdminClient()

  const { data } = await adminClient
    .from('google_drive_connections')
    .select('google_account_email, connected_at, last_used_at')
    .eq('user_id', userId)
    .maybeSingle()

  if (!data) return null

  return {
    connected: true,
    googleAccountEmail: data.google_account_email,
    connectedAt: data.connected_at,
    lastUsedAt: data.last_used_at,
  }
}

/**
 * Decrypts and returns the refresh token for server-side use.
 *
 * Stamps last_used_at so there is an honest answer to "is this connection
 * still live" without any behavioural tracking. The stamp is best-effort: a
 * failure to update it must not stop the teacher saving their document.
 */
export async function getDriveRefreshToken(
  userId: string,
): Promise<string | null> {
  const adminClient = createAdminClient()

  const { data } = await adminClient
    .from('google_drive_connections')
    .select(
      'refresh_token_ciphertext, refresh_token_iv, refresh_token_auth_tag, key_version',
    )
    .eq('user_id', userId)
    .maybeSingle()

  if (!data) return null

  const refreshToken = decryptRefreshToken({
    ciphertext: data.refresh_token_ciphertext,
    iv: data.refresh_token_iv,
    authTag: data.refresh_token_auth_tag,
    keyVersion: data.key_version,
  })

  const { error: stampError } = await adminClient
    .from('google_drive_connections')
    .update({ last_used_at: new Date().toISOString() })
    .eq('user_id', userId)

  if (stampError) {
    console.error('[google] Could not stamp last_used_at:', stampError.message)
  }

  return refreshToken
}

/** Removes the stored connection. Revocation at Google is the caller's job. */
export async function deleteDriveConnection(userId: string): Promise<void> {
  const adminClient = createAdminClient()

  const { error } = await adminClient
    .from('google_drive_connections')
    .delete()
    .eq('user_id', userId)

  if (error) {
    console.error('[google] Failed to delete Drive connection:', error.message)
    throw new Error('Could not disconnect Google Drive.')
  }
}
