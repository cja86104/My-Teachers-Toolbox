-- Anonymous (unauthenticated) rate limiting for the public demo endpoint.
--
-- Context
-- -------
-- /api/demo/generate is deliberately public — the landing page runs a
-- "no signup" live demo against it. It is listed in publicPaths in
-- lib/supabase/middleware.ts, which means the per-user limiter from
-- migrations 006/008 never applies to it: that limiter is gated on
-- `if (user && request.method === 'POST')`, and check_rate_limit() returns
-- false outright when auth.uid() is NULL. Anonymous callers therefore had no
-- ceiling of any kind, while every call bills OpenRouter.
--
-- This migration adds a parallel, IP-keyed limiter with two independent
-- ceilings, both evaluated in a single round-trip:
--
--   1. Per-IP sliding window — stops one client hammering the endpoint.
--   2. Global daily ceiling  — bounds total spend regardless of how many
--                              distinct IPs are involved. Per-IP limiting
--                              alone does nothing against a rotating-IP or
--                              distributed script; this is the control that
--                              actually caps the bill.
--
-- Privacy
-- -------
-- The caller passes a salted HMAC-SHA256 digest of the client IP, never the
-- IP itself (see lib/supabase/anon-rate-limit.ts). No row here is reversible
-- to a visitor, and nothing identifies a person. This matters: MTT serves
-- traffic from 46 countries including the EU/UK, and the privacy page commits
-- to minimal collection.
--
-- Relationship to migrations 006/008
-- ----------------------------------
-- Deliberately a separate table and function rather than an extension of
-- rate_limit_log. That table's user_id column is NOT NULL REFERENCES
-- auth.users(id), so it structurally cannot represent an anonymous caller.
--
-- Idempotent: safe to re-apply.

BEGIN;

-- ── Table ────────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.anon_rate_limit_log (
  id         bigint      GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  ip_hash    text        NOT NULL,
  route      text        NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.anon_rate_limit_log IS
  'Sliding-window event log for unauthenticated rate limiting. One row per '
  'allowed anonymous request. ip_hash is a salted HMAC-SHA256 digest, never a '
  'raw IP address.';

-- Backs the per-IP window count. Leading (route, ip_hash) matches the
-- equality predicates; created_at supports the range scan.
CREATE INDEX IF NOT EXISTS anon_rate_limit_log_route_ip_created_idx
  ON public.anon_rate_limit_log (route, ip_hash, created_at);

-- Backs the global daily count and the prune, both of which filter on route
-- and created_at only.
CREATE INDEX IF NOT EXISTS anon_rate_limit_log_route_created_idx
  ON public.anon_rate_limit_log (route, created_at);

ALTER TABLE public.anon_rate_limit_log ENABLE ROW LEVEL SECURITY;
-- No SELECT/INSERT/UPDATE/DELETE policies. The SECURITY DEFINER function below
-- is the only path to this table, and it is callable only by service_role.

-- ── Function ─────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.check_anon_rate_limit(
  p_ip_hash        text,
  p_route          text,
  p_limit          integer,
  p_window_seconds integer,
  p_daily_limit    integer
)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_window     interval;
  v_prune_age  interval;
  v_ip_count   integer;
  v_day_count  integer;
BEGIN
  -- Reject malformed input rather than silently bypassing the limit. The
  -- caller passes hard-coded policy values, so this should never fire in
  -- practice; 'invalid' is treated as a denial by the caller.
  IF p_ip_hash IS NULL OR length(p_ip_hash) = 0 THEN
    RETURN 'invalid';
  END IF;
  IF p_route IS NULL OR length(p_route) = 0 THEN
    RETURN 'invalid';
  END IF;
  IF p_limit IS NULL OR p_limit <= 0 THEN
    RETURN 'invalid';
  END IF;
  IF p_window_seconds IS NULL OR p_window_seconds <= 0 THEN
    RETURN 'invalid';
  END IF;
  IF p_daily_limit IS NULL OR p_daily_limit <= 0 THEN
    RETURN 'invalid';
  END IF;

  v_window := make_interval(secs => p_window_seconds);

  -- Prune must not outrun the widest window in play, or it would destroy the
  -- rows the daily count depends on. GREATEST guards the case where a future
  -- policy sets a per-IP window longer than a day.
  v_prune_age := GREATEST(v_window, interval '1 day');

  DELETE FROM public.anon_rate_limit_log
  WHERE route      = p_route
    AND created_at < now() - v_prune_age;

  -- Ceiling 1: this IP inside the short window.
  SELECT COUNT(*) INTO v_ip_count
  FROM public.anon_rate_limit_log
  WHERE route      = p_route
    AND ip_hash    = p_ip_hash
    AND created_at >= now() - v_window;

  IF v_ip_count >= p_limit THEN
    RETURN 'ip_limited';
  END IF;

  -- Ceiling 2: every IP over the last 24h.
  SELECT COUNT(*) INTO v_day_count
  FROM public.anon_rate_limit_log
  WHERE route      = p_route
    AND created_at >= now() - interval '1 day';

  IF v_day_count >= p_daily_limit THEN
    RETURN 'daily_limited';
  END IF;

  -- Under both ceilings: record the request and allow it.
  INSERT INTO public.anon_rate_limit_log (ip_hash, route)
  VALUES (p_ip_hash, p_route);

  RETURN 'allow';
END;
$$;

COMMENT ON FUNCTION public.check_anon_rate_limit(text, text, integer, integer, integer) IS
  'Two-ceiling rate limit for unauthenticated routes. Returns allow, '
  'ip_limited, daily_limited, or invalid. Callers must treat anything other '
  'than allow as a denial.';

-- Called server-side via the service-role admin client only. Deliberately not
-- granted to anon or authenticated: a client that could call this directly
-- could burn another visitor's budget by passing their hash.
GRANT EXECUTE
  ON FUNCTION public.check_anon_rate_limit(text, text, integer, integer, integer)
  TO service_role;

COMMIT;
