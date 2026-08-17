/**
 * Provisions the public live demo account for My Teachers Toolbox.
 *
 *   node scripts/create-demo-account.mjs
 *
 * Creates (or repairs) one Supabase Auth user plus its `profiles` row — the
 * shared "Demo Teacher" identity that every visitor to /demo is signed into.
 * Prints the resulting user ID, which must be set as DEMO_ACCOUNT_ID before
 * the demo can start a session (lib/supabase/demo.ts refuses without it).
 *
 * Why a script and not a migration:
 *   Auth users live in the `auth` schema and are created through the GoTrue
 *   admin API, not through SQL that `supabase db push` can apply. The profile
 *   row is written in the same run so the two can never drift apart — a
 *   profiles row without onboarding_completed=true would bounce every demo
 *   page load to /onboarding (app/(dashboard)/layout.tsx).
 *
 * Safe to re-run. Existing user is reused, never duplicated; the profile row
 * is upserted; the password is reset only when DEMO_ACCOUNT_PASSWORD is set,
 * so a re-run cannot silently invalidate the credentials in your deployment.
 *
 * Requires in .env.local (or the real environment, which takes precedence):
 *   NEXT_PUBLIC_SUPABASE_URL
 *   SUPABASE_SERVICE_ROLE_KEY   — service_role, bypasses RLS and the
 *                                 prevent_profile_tampering trigger (001),
 *                                 which is the only way subscription_status
 *                                 can be set to 'admin'.
 *   DEMO_ACCOUNT_EMAIL
 *   DEMO_ACCOUNT_PASSWORD       — optional on first run; a strong one is
 *                                 generated and printed if absent.
 */

import { readFileSync } from 'node:fs'
import { randomBytes } from 'node:crypto'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createClient } from '@supabase/supabase-js'

// ── Demo profile values ──────────────────────────────────────────────────────
// grade_level '3' and state 'Virginia' are not arbitrary defaults. '3' is one
// of the option values in components/standards/standards-search.tsx
// (GRADE_LEVELS: 'K','1'..'5'), so the Standards page renders with a real
// selection instead of a blank Select. 'Virginia' is accepted by that page's
// normalizeStateForSearch(), which handles both full names and abbreviations.
// Every other consumer treats grade_level as free text inside a prompt
// ("for grade 3"), which reads correctly with this value.
const DEMO_FULL_NAME = 'Demo Teacher'
const DEMO_GRADE_LEVEL = '3'
const DEMO_STATE = 'Virginia'

const HERE = dirname(fileURLToPath(import.meta.url))
const ENV_LOCAL_PATH = resolve(HERE, '..', '.env.local')

/**
 * Minimal .env parser.
 *
 * Deliberately dependency-free: this script provisions a production account
 * and should not require `npm i` of anything that is not already in the
 * lockfile. Handles KEY=value, optional single/double quotes, blank lines,
 * comments, and `export ` prefixes. Real process.env always wins, so CI or a
 * shell export can override the file without editing it.
 */
function loadEnvLocal(path) {
  let contents
  try {
    contents = readFileSync(path, 'utf8')
  } catch (err) {
    if (err && err.code === 'ENOENT') return {}
    throw err
  }

  const parsed = {}

  for (const rawLine of contents.split(/\r?\n/)) {
    const line = rawLine.trim()
    if (line === '' || line.startsWith('#')) continue

    const withoutExport = line.startsWith('export ') ? line.slice(7).trim() : line
    const separator = withoutExport.indexOf('=')
    if (separator === -1) continue

    const key = withoutExport.slice(0, separator).trim()
    if (key === '') continue

    let value = withoutExport.slice(separator + 1).trim()

    const isDoubleQuoted = value.startsWith('"') && value.endsWith('"') && value.length >= 2
    const isSingleQuoted = value.startsWith("'") && value.endsWith("'") && value.length >= 2

    if (isDoubleQuoted || isSingleQuoted) {
      value = value.slice(1, -1)
    } else {
      // Strip a trailing inline comment only on unquoted values, so a '#'
      // inside a quoted password survives intact.
      const hash = value.indexOf(' #')
      if (hash !== -1) value = value.slice(0, hash).trim()
    }

    parsed[key] = value
  }

  return parsed
}

function fail(message) {
  console.error(`\n✗ ${message}\n`)
  process.exit(1)
}

/**
 * Locates an existing auth user by email.
 *
 * The admin API in @supabase/supabase-js v2 has no getUserByEmail, so this
 * pages listUsers. Comparison is case-insensitive because GoTrue normalises
 * stored emails to lowercase while the environment variable may not be.
 */
async function findUserByEmail(admin, email) {
  const target = email.toLowerCase()
  const perPage = 200

  for (let page = 1; page <= 50; page += 1) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage })
    if (error) fail(`Could not list auth users: ${error.message}`)

    const users = data?.users ?? []
    const match = users.find((user) => (user.email ?? '').toLowerCase() === target)
    if (match) return match

    if (users.length < perPage) return null
  }

  fail(
    'Scanned 10,000 auth users without finding the demo account and without ' +
      'reaching the end of the list. Create the user in the Supabase dashboard ' +
      'and re-run this script to write the profile row.',
  )
}

async function main() {
  const fileEnv = loadEnvLocal(ENV_LOCAL_PATH)
  const env = { ...fileEnv, ...process.env }

  const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL
  const serviceRoleKey = env.SUPABASE_SERVICE_ROLE_KEY
  const email = (env.DEMO_ACCOUNT_EMAIL ?? '').trim()
  const configuredPassword = env.DEMO_ACCOUNT_PASSWORD ?? ''

  if (!supabaseUrl) fail('NEXT_PUBLIC_SUPABASE_URL is not set.')
  if (!serviceRoleKey) {
    fail(
      'SUPABASE_SERVICE_ROLE_KEY is not set. Find it in Supabase Dashboard > ' +
        'Settings > API. It is required because subscription_status can only ' +
        "be set to 'admin' by the service role (migration 001).",
    )
  }
  if (email === '') {
    fail(
      'DEMO_ACCOUNT_EMAIL is not set. Choose a mailbox you control, e.g. ' +
        'demo@myteacherstoolbox.com, and add it to .env.local.',
    )
  }

  const generatedPassword = configuredPassword === ''
  const password = generatedPassword
    ? randomBytes(24).toString('base64url')
    : configuredPassword

  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })

  console.log(`\nProvisioning demo account for ${email}`)
  console.log(`Supabase project: ${supabaseUrl}\n`)

  // ── 1. Auth user ───────────────────────────────────────────────────────────
  let user = await findUserByEmail(admin, email)

  if (user) {
    console.log(`• Auth user already exists  → ${user.id}`)

    if (!generatedPassword) {
      const { error } = await admin.auth.admin.updateUserById(user.id, {
        password,
        email_confirm: true,
      })
      if (error) fail(`Could not reset the demo password: ${error.message}`)
      console.log('• Password reset to match DEMO_ACCOUNT_PASSWORD')
    } else {
      console.log(
        '• Password left unchanged (DEMO_ACCOUNT_PASSWORD not set — set it to ' +
          'force a reset)',
      )
    }
  } else {
    const { data, error } = await admin.auth.admin.createUser({
      email,
      password,
      // No confirmation email: this mailbox is not monitored, and an
      // unconfirmed user cannot sign in, which would break /demo entirely.
      email_confirm: true,
      user_metadata: { full_name: DEMO_FULL_NAME },
    })
    if (error) fail(`Could not create the auth user: ${error.message}`)
    if (!data?.user) fail('Supabase returned no user object after createUser.')

    user = data.user
    console.log(`• Auth user created         → ${user.id}`)
  }

  // ── 2. Profile row ─────────────────────────────────────────────────────────
  // subscription_status 'admin' is what requireActiveSubscription() accepts
  // without a Stripe customer (lib/supabase/subscription.ts). trial_ends_at,
  // stripe_customer_id and subscription_id are written as null on purpose:
  // 'admin' short-circuits before any trial check, and no Stripe object should
  // exist for an account the public can reach.
  const { error: upsertError } = await admin.from('profiles').upsert(
    {
      id: user.id,
      email,
      full_name: DEMO_FULL_NAME,
      grade_level: DEMO_GRADE_LEVEL,
      state: DEMO_STATE,
      subscription_status: 'admin',
      onboarding_completed: true,
      trial_ends_at: null,
      stripe_customer_id: null,
      subscription_id: null,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'id' },
  )

  if (upsertError) fail(`Profile upsert failed: ${upsertError.message}`)
  console.log('• Profile row upserted')

  // ── 3. Read back and verify ────────────────────────────────────────────────
  // Nothing above is trusted. The row is re-read and every field the demo
  // depends on is asserted, so a silent partial write cannot be reported as
  // success.
  const { data: profile, error: readError } = await admin
    .from('profiles')
    .select(
      'id, email, full_name, grade_level, state, subscription_status, ' +
        'onboarding_completed, trial_ends_at, stripe_customer_id, subscription_id',
    )
    .eq('id', user.id)
    .single()

  if (readError) fail(`Verification read failed: ${readError.message}`)
  if (!profile) fail('Verification read returned no profile row.')

  const checks = [
    ['id', profile.id, user.id],
    ['full_name', profile.full_name, DEMO_FULL_NAME],
    ['grade_level', profile.grade_level, DEMO_GRADE_LEVEL],
    ['state', profile.state, DEMO_STATE],
    ['subscription_status', profile.subscription_status, 'admin'],
    ['onboarding_completed', profile.onboarding_completed, true],
    ['trial_ends_at', profile.trial_ends_at, null],
    ['stripe_customer_id', profile.stripe_customer_id, null],
    ['subscription_id', profile.subscription_id, null],
  ]

  const failures = checks.filter(([, actual, expected]) => actual !== expected)

  console.log('\nVerification (read back from the database):')
  for (const [field, actual, expected] of checks) {
    const ok = actual === expected
    console.log(
      `  ${ok ? '✓' : '✗'} ${field.padEnd(21)} ${JSON.stringify(actual)}` +
        (ok ? '' : `   expected ${JSON.stringify(expected)}`),
    )
  }

  if (failures.length > 0) {
    fail(
      `${failures.length} field(s) did not match after write. The demo account ` +
        'is NOT ready. Do not set DEMO_ACCOUNT_ID until this passes.',
    )
  }

  // ── 4. Output ──────────────────────────────────────────────────────────────
  console.log('\n✓ Demo account is provisioned and verified.\n')
  console.log('Add these to .env.local AND to the Vercel project environment:')
  console.log('─'.repeat(72))
  console.log(`DEMO_ACCOUNT_ID=${user.id}`)
  console.log(`DEMO_ACCOUNT_EMAIL=${email}`)
  if (generatedPassword) {
    console.log(`DEMO_ACCOUNT_PASSWORD=${password}`)
  } else {
    console.log('DEMO_ACCOUNT_PASSWORD=<the value already in your .env.local>')
  }
  console.log('─'.repeat(72))

  if (generatedPassword) {
    console.log(
      '\n! The password above was generated for this run and is not stored\n' +
        '  anywhere else. Save it now — it is shown once.',
    )
  }

  console.log(
    '\nAll three are server-only. None may be prefixed NEXT_PUBLIC_, and\n' +
      'DEMO_ACCOUNT_PASSWORD must never be sent to the browser.\n',
  )
}

main().catch((err) => {
  console.error('\n✗ Unexpected failure:', err)
  process.exit(1)
})
