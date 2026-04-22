-- Composite index backing the Essential-tier cap enforcement query.
--
-- requireUsageAvailable in lib/ai/usage.ts counts rows filtered by
-- (user_id, action_type, created_at >= period_start) on every AI call
-- that has a cap. Without this index, the count query degrades to a
-- sequential scan of usage_tracking, which grows without bound as usage
-- accumulates — the same query runs in the dashboard GET /api/stripe/usage
-- handler as well, where it is hit on every page load.
--
-- CREATE INDEX IF NOT EXISTS makes this migration idempotent, matching
-- the pattern established by 002_webhook_idempotency.sql.

CREATE INDEX IF NOT EXISTS usage_tracking_user_action_created_idx
  ON public.usage_tracking (user_id, action_type, created_at);
