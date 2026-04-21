-- Adds the user preferences jsonb column that the settings UI reads and
-- writes at /settings/preferences. The application code has assumed this
-- column exists since the settings form was built, but it was never added
-- to the schema — saves have been failing silently with a Postgres
-- "column does not exist" error, blocked at the client by a try/catch.
--
-- The column is NOT NULL with a '{}'::jsonb default so the frontend never
-- has to handle a null state and all existing profiles get a valid empty
-- object on rollout.
--
-- Uses ADD COLUMN IF NOT EXISTS so this migration is safe to re-run.

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS preferences jsonb NOT NULL DEFAULT '{}'::jsonb;

-- Documents the expected shape for future maintainers and anyone reading
-- the schema directly. Contents are app-defined, not DB-enforced — the
-- shape is validated by the PreferencesForm component at the React layer.
COMMENT ON COLUMN public.profiles.preferences IS
  'User UI preferences. App-defined shape: { email_notifications?: boolean, weekly_digest?: boolean, lesson_reminders?: boolean, default_lesson_length?: string, preferred_subjects?: string }';
