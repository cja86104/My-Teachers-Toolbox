-- Adds the payment_failed_at timestamp that backs the 3-day grace window
-- for subscriptions in Stripe's `past_due` state. Before this column, the
-- app allowed `past_due` indefinitely (silent revenue leak — users with a
-- failed payment kept full access until Stripe eventually moved them to
-- `canceled` days later, if ever).
--
-- Grace policy (enforced in lib/supabase/subscription.ts):
--   - invoice.payment_failed sets payment_failed_at = now() only when it
--     is currently NULL, so Stripe's smart retries don't reset the clock
--     every time a retry also fails.
--   - invoice.payment_succeeded clears payment_failed_at back to NULL.
--   - requireActiveSubscription allows past_due ONLY when payment_failed_at
--     is NULL (legacy rows) OR when now() is within 3 days of
--     payment_failed_at. Otherwise access is denied.
--
-- Nullable with no default: a NULL value explicitly means "no payment has
-- failed yet." Defaulting to now() would falsely flag every existing
-- profile as being in the middle of a failed-payment window.
--
-- Uses ADD COLUMN IF NOT EXISTS so this migration is safe to re-run.

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS payment_failed_at timestamptz NULL;

COMMENT ON COLUMN public.profiles.payment_failed_at IS
  'Timestamp of the most recent unresolved invoice.payment_failed Stripe event. NULL means no payment failure is currently outstanding. Used to enforce a 3-day grace window for past_due subscriptions before access is revoked.';

-- Extend the subscription/billing tampering guard so regular users cannot
-- write to payment_failed_at either (would let them extend their own
-- grace window or clear a real failure to regain access). Only the
-- service role — used by the Stripe webhook — may modify this column.
--
-- CREATE OR REPLACE is idempotent; the trigger itself (created in
-- migration 001) stays bound to the function and picks up the new body.

CREATE OR REPLACE FUNCTION public.prevent_profile_tampering()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Service role writes freely (webhook, activate-trial, checkout, account-delete)
  IF auth.role() = 'service_role' THEN
    RETURN NEW;
  END IF;

  -- Block identity tampering
  IF NEW.id IS DISTINCT FROM OLD.id THEN
    RAISE EXCEPTION 'Cannot modify profile id'
      USING ERRCODE = '42501';
  END IF;

  -- Block subscription / billing tampering
  IF (
    NEW.subscription_status     IS DISTINCT FROM OLD.subscription_status     OR
    NEW.subscription_tier       IS DISTINCT FROM OLD.subscription_tier       OR
    NEW.subscription_id         IS DISTINCT FROM OLD.subscription_id         OR
    NEW.subscription_period_end IS DISTINCT FROM OLD.subscription_period_end OR
    NEW.trial_ends_at           IS DISTINCT FROM OLD.trial_ends_at           OR
    NEW.stripe_customer_id      IS DISTINCT FROM OLD.stripe_customer_id      OR
    NEW.payment_failed_at       IS DISTINCT FROM OLD.payment_failed_at
  ) THEN
    RAISE EXCEPTION 'Permission denied: subscription fields can only be modified by the service role'
      USING ERRCODE = '42501';
  END IF;

  RETURN NEW;
END;
$$;
