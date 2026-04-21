-- Trigger to prevent users from tampering with their own subscription/billing fields.
-- Admin client (service_role) bypasses the check; regular users are blocked
-- from updating any of the sensitive columns.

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
    NEW.stripe_customer_id      IS DISTINCT FROM OLD.stripe_customer_id
  ) THEN
    RAISE EXCEPTION 'Permission denied: subscription fields can only be modified by the service role'
      USING ERRCODE = '42501';
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER profiles_prevent_tampering
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_profile_tampering();