-- Per-route tiered rate limiting.
--
-- Supersedes the single-bucket policy from migration 006. The middleware
-- (lib/supabase/middleware.ts) now calls supabase.rpc('check_rate_limit',
-- { p_route, p_limit, p_window_seconds }) and varies the limit per route
-- based on output-token cost:
--
--   Heavy  (5 / 60s) — planner/generate (up to 16k tokens),
--                      planner/regenerate-day (8k), emergency/sub-bundle (6k),
--                      ai/transcribe (bandwidth-bound, 25 MB cap).
--   Medium (6 / 60s) — planner/regenerate-subject, planner/materials,
--                      emergency/sub-plans, emergency/batch-tasks,
--                      emergency/conference-kit, emergency/standards-filler,
--                      documents/generate, generate-runsheet, ai/refine,
--                      standards/search (Perplexity Sonar Pro, 4096).
--   Light  (10 / 60s) — everything else (≤3k output tokens).
--
-- The window is enforced per (user_id, route) so a teacher can mix routes
-- freely without burning a shared bucket on a tight tier.
--
-- Idempotent: safe to re-apply.
--
-- Assumes migration 006 has been applied first (rate_limit_log table and
-- the original parameterless check_rate_limit() function exist).

BEGIN;

-- ── Schema change ────────────────────────────────────────────────────────────

-- Add the per-route discriminator. NOT NULL DEFAULT '' lets us add the
-- column atomically against any pre-existing rows from migration 006.
-- The default is dropped immediately afterwards so future inserts must
-- supply a route explicitly via the function below.
ALTER TABLE public.rate_limit_log
  ADD COLUMN IF NOT EXISTS route text NOT NULL DEFAULT '';

ALTER TABLE public.rate_limit_log
  ALTER COLUMN route DROP DEFAULT;

-- New index backing per-(user, route) window count queries. The old
-- (user_id, created_at) index is dropped because all queries now filter
-- by route as well.
CREATE INDEX IF NOT EXISTS rate_limit_log_user_route_created_idx
  ON public.rate_limit_log (user_id, route, created_at);

DROP INDEX IF EXISTS public.rate_limit_log_user_created_idx;

-- ── Function ─────────────────────────────────────────────────────────────────

-- Remove the original parameterless signature so a stale middleware call
-- (e.g. mid-deploy) returns a clear error instead of silently bypassing
-- the per-route limit.
DROP FUNCTION IF EXISTS public.check_rate_limit();

CREATE OR REPLACE FUNCTION public.check_rate_limit(
  p_route           text,
  p_limit           integer,
  p_window_seconds  integer
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid;
  v_count   integer;
  v_window  interval;
BEGIN
  v_user_id := auth.uid();

  -- No authenticated user context — deny rather than allow anonymous callers.
  IF v_user_id IS NULL THEN
    RETURN false;
  END IF;

  -- Reject obviously bad input from the middleware. These cases should
  -- never happen in practice (the middleware passes hard-coded values),
  -- but we deny defensively rather than silently bypassing the limit.
  IF p_route IS NULL OR length(p_route) = 0 THEN
    RETURN false;
  END IF;
  IF p_limit IS NULL OR p_limit <= 0 THEN
    RETURN false;
  END IF;
  IF p_window_seconds IS NULL OR p_window_seconds <= 0 THEN
    RETURN false;
  END IF;

  v_window := make_interval(secs => p_window_seconds);

  -- Prune rows outside the window for this (user, route). Keeps the table
  -- from growing unboundedly; safe to do before the count because we only
  -- care about requests inside the window.
  DELETE FROM public.rate_limit_log
  WHERE user_id    = v_user_id
    AND route      = p_route
    AND created_at < now() - v_window;

  -- Count requests inside the current window for this (user, route).
  SELECT COUNT(*) INTO v_count
  FROM public.rate_limit_log
  WHERE user_id    = v_user_id
    AND route      = p_route
    AND created_at >= now() - v_window;

  -- At or over limit: deny without logging.
  IF v_count >= p_limit THEN
    RETURN false;
  END IF;

  -- Under limit: record this request and allow.
  INSERT INTO public.rate_limit_log (user_id, route) VALUES (v_user_id, p_route);

  RETURN true;
END;
$$;

GRANT EXECUTE
  ON FUNCTION public.check_rate_limit(text, integer, integer)
  TO authenticated;

COMMIT;
