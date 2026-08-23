import 'server-only'
import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto'

/**
 * Application-level encryption for Google OAuth refresh tokens.
 *
 * ── Why encrypt at all when Supabase encrypts at rest ───────────────────────
 * Disk encryption protects the disk. It does nothing about a leaked
 * service-role key, a copied backup, a support query, or a due-diligence
 * export — in every one of those the row is readable and a refresh token is a
 * working, long-lived credential to a teacher's Google Drive. Encrypting here
 * means the row is inert without a key that lives only in the environment.
 *
 * ── AES-256-GCM ──────────────────────────────────────────────────────────────
 * Authenticated encryption. A tampered ciphertext fails loudly on decrypt
 * instead of yielding plausible garbage, which matters because the plaintext is
 * fed straight to Google's token endpoint. The 96-bit IV is the size GCM is
 * specified for and is generated fresh per encryption — never reused, never
 * derived from the data.
 *
 * ── Fails closed, always ─────────────────────────────────────────────────────
 * A missing or malformed key throws. It must never degrade into storing the
 * token in plaintext or skipping storage silently: the first would put a live
 * credential in the database, the second would look like a working feature that
 * quietly loses every connection.
 */

const ALGORITHM = 'aes-256-gcm'
const KEY_BYTES = 32
const IV_BYTES = 12

/**
 * The current key generation. Bump this and add an entry to KEY_ENV_BY_VERSION
 * to rotate: new rows encrypt under the new version while old rows keep
 * decrypting under the old one, so rotation never needs a flag day.
 */
export const CURRENT_KEY_VERSION = 1

const KEY_ENV_BY_VERSION: Record<number, string> = {
  1: 'GOOGLE_TOKEN_ENCRYPTION_KEY',
}

export interface EncryptedToken {
  ciphertext: string
  iv: string
  authTag: string
  keyVersion: number
}

function loadKey(version: number): Buffer {
  const envName = KEY_ENV_BY_VERSION[version]
  if (!envName) {
    throw new Error(
      `No encryption key is configured for key_version ${version}. A row was ` +
        'encrypted under a key generation this deployment does not know about.',
    )
  }

  const raw = process.env[envName]
  if (!raw) {
    throw new Error(
      `Missing ${envName}. It encrypts Google refresh tokens at the ` +
        'application layer; refusing to continue rather than storing or ' +
        'reading a credential unprotected. Generate one with: ' +
        'node -e "console.log(require(\'crypto\').randomBytes(32).toString(\'hex\'))"',
    )
  }

  const key = Buffer.from(raw, 'hex')
  if (key.length !== KEY_BYTES) {
    throw new Error(
      `${envName} must be ${KEY_BYTES} bytes encoded as ${KEY_BYTES * 2} hex ` +
        `characters; got ${key.length} bytes. Refusing to continue with a ` +
        'weak or truncated key.',
    )
  }

  return key
}

/** Encrypts a refresh token under the current key generation. */
export function encryptRefreshToken(refreshToken: string): EncryptedToken {
  if (!refreshToken) {
    throw new Error('Refusing to encrypt an empty refresh token.')
  }

  const key = loadKey(CURRENT_KEY_VERSION)
  const iv = randomBytes(IV_BYTES)
  const cipher = createCipheriv(ALGORITHM, key, iv)

  const ciphertext = Buffer.concat([
    cipher.update(refreshToken, 'utf8'),
    cipher.final(),
  ])

  return {
    ciphertext: ciphertext.toString('base64'),
    iv: iv.toString('base64'),
    authTag: cipher.getAuthTag().toString('base64'),
    keyVersion: CURRENT_KEY_VERSION,
  }
}

/**
 * Decrypts a stored refresh token.
 *
 * Throws if the ciphertext, IV or auth tag has been altered — GCM verifies the
 * tag before returning any plaintext.
 */
export function decryptRefreshToken(stored: EncryptedToken): string {
  const key = loadKey(stored.keyVersion)

  const decipher = createDecipheriv(
    ALGORITHM,
    key,
    Buffer.from(stored.iv, 'base64'),
  )
  decipher.setAuthTag(Buffer.from(stored.authTag, 'base64'))

  const plaintext = Buffer.concat([
    decipher.update(Buffer.from(stored.ciphertext, 'base64')),
    decipher.final(),
  ])

  return plaintext.toString('utf8')
}
