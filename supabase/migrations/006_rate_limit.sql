-- Rate limiting for AI endpoints.
--
-- The middleware (lib/supabase/middleware.ts) calls supabase.rpc('check_rate_limit')
-- on every POST to any path in RATE_LIMITED_PATHS. This migration creates:
--
--   1. rate_limit_log  — sliding-window event log, one row per AI request.
--   2. check_rate_limit() — SECURITY DEFINER function that atomically checks
--      the window, prunes stale rows, inserts the new request, and returns
--      TRUE (allow) or FALSE (deny). Limit: 10 requests per 60-second
--      window per authenticated user.
--
-- The table is RLS-enabled with no user-facing policies — all reads and writes
-- go through the SECURITY DEFINER function, so users cannot inspect or manipulate
-- each other's rate-limit state.

-- ── Table ────────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.rate_limit_log (
  id         bigint      GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id    uuid        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Index backing the per-user window count query inside check_rate_limit().
CREATE INDEX IF NOT EXISTS rate_limit_log_user_created_idx
  ON public.rate_limit_log (user_id, created_at);

ALTER TABLE public.rate_limit_log ENABLE ROW LEVEL SECURITY;
-- No SELECT/INSERT/UPDATE/DELETE policies — the SECURITY DEFINER function
-- is the only path for writing and reading this table.

-- ── Function ─────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.check_rate_limit()
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id  uuid;
  v_count    integer;
  v_limit    constant integer  := 10;
  v_window   constant interval := interval '60 seconds';
BEGIN
  v_user_id := auth.uid();

  -- No authenticated user context — deny rather than allow anonymous callers.
  IF v_user_id IS NULL THEN
    RETURN false;
  END IF;

  -- Prune rows outside the window for this user.
  -- Keeps the table from growing unboundedly; safe to do before the count
  -- because we only care about requests inside the window.
  DELETE FROM public.rate_limit_log
  WHERE user_id   = v_user_id
    AND created_at < now() - v_window;

  -- Count requests inside the current window.
  SELECT COUNT(*) INTO v_count
  FROM public.rate_limit_log
  WHERE user_id    = v_user_id
    AND created_at >= now() - v_window;

  -- At or over limit: deny without logging.
  IF v_count >= v_limit THEN
    RETURN false;
  END IF;

  -- Under limit: record this request and allow.
  INSERT INTO public.rate_limit_log (user_id) VALUES (v_user_id);

  RETURN true;
END;
$$;

-- Allow authenticated users to call the function via the Supabase client.
-- The SECURITY DEFINER clause ensures it runs as the function owner (service role),
-- not as the calling user, so no additional table-level grants are needed.
GRANT EXECUTE ON FUNCTION public.check_rate_limit() TO authenticated;
