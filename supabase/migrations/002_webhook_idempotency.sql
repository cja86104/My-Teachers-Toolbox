-- Ensures idempotent Stripe webhook processing.
-- Adds unique constraints on the event ID and invoice ID columns so
-- that replayed webhooks (Stripe retries on any perceived failure)
-- cannot insert duplicate rows.
--
-- Uses CREATE UNIQUE INDEX IF NOT EXISTS so this migration is safe
-- to re-run and safe even if a constraint already exists with a
-- different name.

-- stripe_webhook_events: one row per Stripe event.id
CREATE UNIQUE INDEX IF NOT EXISTS stripe_webhook_events_event_id_key
  ON public.stripe_webhook_events (stripe_event_id);

-- subscription_history: one row per Stripe invoice.id
-- NOTE: stripe_invoice_id is nullable in the table schema. A partial
-- index excludes NULL rows so that existing history records without
-- an invoice id are not affected. Only rows with a non-null invoice
-- id are enforced unique.
CREATE UNIQUE INDEX IF NOT EXISTS subscription_history_invoice_id_key
  ON public.subscription_history (stripe_invoice_id)
  WHERE stripe_invoice_id IS NOT NULL;
