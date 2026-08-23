-- ─────────────────────────────────────────────────────────────────────────────
-- 011 — Google Drive connections
--
-- Stores the per-teacher OAuth refresh token that lets "Save to Google Drive"
-- write a document into that teacher's own Drive.
--
-- ── Why this is its own table and not a column on profiles ───────────────────
-- profiles is read by the client on nearly every page and has SELECT policies
-- granting each user their whole row (migration 007). A refresh token living
-- there would be shipped to the browser on every dashboard load. It is a
-- long-lived credential — it does not expire on its own and can be exchanged
-- for access tokens indefinitely until revoked — so it must never leave the
-- server.
--
-- ── Why the token is encrypted before it reaches this table ──────────────────
-- Postgres-level encryption at rest protects the disk, not the row. Anyone with
-- read access to this table — a leaked service-role key, a compromised backup,
-- a support query, an acquirer's due-diligence export — would otherwise hold
-- working credentials to every connected teacher's Drive.
--
-- The application encrypts with AES-256-GCM (lib/google/token-crypto.ts) using
-- a key held only in the environment, so the ciphertext here is inert without
-- it. GCM is authenticated: a tampered ciphertext fails to decrypt rather than
-- silently producing garbage, so the auth tag is stored alongside.
--
-- key_version exists so the encryption key can be rotated by re-encrypting rows
-- in place, without a schema change and without a flag day.
--
-- ── Why there are no RLS policies ────────────────────────────────────────────
-- RLS is enabled and DELIBERATELY has no policies for `authenticated`. That is
-- default-deny: a signed-in user cannot read, insert, update or delete here at
-- all, not even their own row. Every access goes through a server route using
-- the service-role client, which bypasses RLS.
--
-- This is intentional rather than lazy. The client never needs the ciphertext,
-- and disconnecting must also revoke the grant with Google — a client-side
-- DELETE would drop our row while leaving the teacher's Google account still
-- granting us access, which is the worst of both worlds. Routing it through the
-- server keeps deletion and revocation in one place.
--
-- ── Deletion ─────────────────────────────────────────────────────────────────
-- ON DELETE CASCADE from auth.users means deleting an account takes the token
-- with it. That matters for the deletion promise in the Student Data Policy:
-- account deletion must not leave a live credential to someone's Drive behind.
-- ─────────────────────────────────────────────────────────────────────────────

BEGIN;

CREATE TABLE IF NOT EXISTS public.google_drive_connections (
  -- One connection per teacher. PK on user_id enforces that without a second
  -- unique index, and makes the upsert on re-connect trivial.
  user_id uuid PRIMARY KEY
    REFERENCES auth.users (id) ON DELETE CASCADE,

  -- Shown in the UI so a teacher can confirm WHICH Google account is linked.
  -- Not a secret, and not used for authorization — the token is the authority.
  google_account_email text NOT NULL,

  -- AES-256-GCM parts. Base64. Never logged, never returned to a client.
  refresh_token_ciphertext text NOT NULL,
  refresh_token_iv         text NOT NULL,
  refresh_token_auth_tag   text NOT NULL,

  -- Which encryption key encrypted this row. Lets a key rotation re-encrypt
  -- rows progressively instead of invalidating every connection at once.
  key_version smallint NOT NULL DEFAULT 1,

  -- The scope string Google actually granted. Stored rather than assumed: if a
  -- future version requests more, existing rows must not be treated as though
  -- they already carry it.
  granted_scope text NOT NULL,

  connected_at timestamptz NOT NULL DEFAULT now(),
  -- Stamped whenever the token is exchanged for an access token. Gives an
  -- honest answer to "is this connection still in use" without any tracking.
  last_used_at timestamptz,
  updated_at   timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.google_drive_connections IS
  'Per-teacher Google Drive OAuth refresh tokens, encrypted with AES-256-GCM '
  'by the application. RLS is enabled with no policies: reachable only via the '
  'service-role client in server routes. Never expose any refresh_token_* '
  'column to a client.';

COMMENT ON COLUMN public.google_drive_connections.refresh_token_ciphertext IS
  'Base64 AES-256-GCM ciphertext. Inert without the environment key.';

COMMENT ON COLUMN public.google_drive_connections.key_version IS
  'Encryption key generation used for this row. Enables key rotation.';

-- Default-deny. See the header: no policies is the policy.
ALTER TABLE public.google_drive_connections ENABLE ROW LEVEL SECURITY;

-- Belt and braces. Enabling RLS already blocks these roles, but revoking the
-- grants means a future policy added by mistake still cannot expose the
-- ciphertext to a browser session.
REVOKE ALL ON public.google_drive_connections FROM anon, authenticated;

COMMIT;
