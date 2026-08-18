-- Usage caps for the public live demo.
--
-- Context
-- -------
-- Every visitor to /demo is signed into one shared "Demo Teacher" account, so
-- the existing per-(user, route) limiter from migrations 006/008 already acts
-- as a de facto shared ceiling on demo traffic — but only per minute. It does
-- nothing to bound what the demo costs over a week, and it cannot distinguish
-- one scripted visitor from a classroom of real ones.
--
-- This migration adds the two ceilings that do, evaluated in a single
-- round-trip and in a deliberate order:
--
--   1. Per-IP short window — checked FIRST. Because all demo visitors share
--      one account, an abusive client would otherwise exhaust the weekly
--      budget and every subsequent visitor would meet a "capacity reached"
--      screen. Stopping the abuser at their own ceiling keeps the demo working
--      for everyone else.
--   2. Weekly account-wide budget — the control that actually bounds the
--      OpenRouter bill. Per-IP limiting alone does nothing against a
--      rotating-IP or distributed script.
--
-- Why a new table rather than reusing rate_limit_log
-- --------------------------------------------------
-- rate_limit_log structurally cannot answer a weekly question. Migration 008's
-- check_rate_limit() prunes it on every call:
--
--   DELETE FROM rate_limit_log
--   WHERE user_id = ... AND route = ... AND created_at < now() - v_window
--
-- with v_window being the per-route window, i.e. 60 seconds. Rows survive at
-- most a minute per (user, route), so a trailing-7-day SUM over that table
-- would return approximately zero and the budget would never engage. This is
-- not a preference; the reuse simply does not work.
--
-- Why the log is keyed on user_id
-- -------------------------------
-- Both ceilings count rows for auth.uid(), taken inside the function and never
-- from a parameter. That is what makes it safe to GRANT this to `authenticated`
-- — which is required, because the caller is lib/supabase/middleware.ts running
-- with the visitor's own session rather than the service-role client. Without
-- it, any signed-in user could flood the table and starve the demo's weekly
-- budget on purpose. With it, their rows land in their own bucket and the
-- demo's is untouched.
--
-- Privacy
-- -------
-- ip_hash is a salted HMAC-SHA256 digest computed in the middleware
-- (lib/demo/usage-caps.ts), never a raw address — same treatment as migration
-- 009, and for the same reason: MTT serves 46 countries including the EU/UK.
--
-- Idempotent: safe to re-apply.
--
-- OPERATIONAL NOTE: lib/demo/usage-caps.ts fails CLOSED when this RPC is
-- missing or errors, matching migration 009's helper rather than 008's
-- log-and-allow. This migration must be applied BEFORE deploying the code that
-- calls it, or the demo will refuse all generation.

BEGIN;

-- ── Table ────────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.demo_usage_log (
  id         bigint      GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id    uuid        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  ip_hash    text        NOT NULL,
  route      text        NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.demo_usage_log IS
  'Sliding-window event log for public demo usage caps. One row per allowed '
  'metered request. Unlike rate_limit_log this is retained for a full week, '
  'because the weekly budget needs it. ip_hash is a salted HMAC-SHA256 digest, '
  'never a raw IP address.';

-- Backs ceiling 1: the per-IP window count.
CREATE INDEX IF NOT EXISTS demo_usage_log_user_ip_created_idx
  ON public.demo_usage_log (user_id, ip_hash, created_at);

-- Backs ceiling 2 and the prune, both of which filter on user and time only.
CREATE INDEX IF NOT EXISTS demo_usage_log_user_created_idx
  ON public.demo_usage_log (user_id, created_at);

ALTER TABLE public.demo_usage_log ENABLE ROW LEVEL SECURITY;
-- No policies. The SECURITY DEFINER function below is the only path in, and it
-- can only ever read or write rows for its own auth.uid().

-- ── Function ─────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.check_demo_usage(
  p_ip_hash           text,
  p_route             text,
  p_ip_limit          integer,
  p_ip_window_seconds integer,
  p_weekly_limit      integer
)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id     uuid;
  v_window      interval;
  v_ip_count    integer;
  v_week_count  integer;
BEGIN
  v_user_id := auth.uid();

  -- No session: deny. This function is only ever called for an authenticated
  -- demo visitor, so a NULL uid means something is wrong upstream.
  IF v_user_id IS NULL THEN
    RETURN 'invalid';
  END IF;

  -- Reject malformed input rather than silently bypassing a cost control. The
  -- caller passes hard-coded policy values, so this should never fire;
  -- 'invalid' is treated as a denial by the caller.
  IF p_ip_hash IS NULL OR length(p_ip_hash) = 0 THEN
    RETURN 'invalid';
  END IF;
  IF p_route IS NULL OR length(p_route) = 0 THEN
    RETURN 'invalid';
  END IF;
  IF p_ip_limit IS NULL OR p_ip_limit <= 0 THEN
    RETURN 'invalid';
  END IF;
  IF p_ip_window_seconds IS NULL OR p_ip_window_seconds <= 0 THEN
    RETURN 'invalid';
  END IF;
  IF p_weekly_limit IS NULL OR p_weekly_limit <= 0 THEN
    RETURN 'invalid';
  END IF;

  v_window := make_interval(secs => p_ip_window_seconds);

  -- Prune anything outside the widest window in play. GREATEST guards a future
  -- policy that sets a per-IP window longer than the budget period — pruning
  -- past 7 days would silently reset the weekly budget.
  DELETE FROM public.demo_usage_log
  WHERE user_id    = v_user_id
    AND created_at < now() - GREATEST(v_window, interval '7 days');

  -- Ceiling 1: this client, this short window. Checked first on purpose — see
  -- the header. Not scoped to route: the budget being protected is shared
  -- across every tool, so a client cycling tools must not get a fresh
  -- allowance each time.
  SELECT COUNT(*) INTO v_ip_count
  FROM public.demo_usage_log
  WHERE user_id    = v_user_id
    AND ip_hash    = p_ip_hash
    AND created_at >= now() - v_window;

  IF v_ip_count >= p_ip_limit THEN
    RETURN 'ip_limited';
  END IF;

  -- Ceiling 2: the whole demo account over a rolling week.
  SELECT COUNT(*) INTO v_week_count
  FROM public.demo_usage_log
  WHERE user_id    = v_user_id
    AND created_at >= now() - interval '7 days';

  IF v_week_count >= p_weekly_limit THEN
    RETURN 'weekly_limited';
  END IF;

  -- Under both ceilings: record and allow.
  INSERT INTO public.demo_usage_log (user_id, ip_hash, route)
  VALUES (v_user_id, p_ip_hash, p_route);

  RETURN 'allow';
END;
$$;

COMMENT ON FUNCTION public.check_demo_usage(text, text, integer, integer, integer) IS
  'Two-ceiling usage cap for the public demo: per-IP short window, then '
  'account-wide rolling 7-day budget. Returns allow, ip_limited, '
  'weekly_limited, or invalid. Callers must treat anything other than allow as '
  'a denial. Counts are always scoped to auth.uid(), never to a parameter.';

-- Granted to `authenticated`, not service_role: the caller is the middleware
-- running with the demo visitor's own session, and the Edge runtime cannot use
-- the service-role admin client. Safe because every count and insert above is
-- scoped to auth.uid() — a different signed-in user calling this fills their
-- own bucket and cannot touch the demo's.
GRANT EXECUTE
  ON FUNCTION public.check_demo_usage(text, text, integer, integer, integer)
  TO authenticated;

COMMIT;
