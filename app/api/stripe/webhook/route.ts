import { NextRequest, NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe/config'
import { PAID_TIER, PLAN_NAME } from '@/lib/stripe/plan'
import { createAdminClient } from '@/lib/supabase/admin'
import Stripe from 'stripe'
import type { Json, TablesUpdate } from '@/lib/types/database'

// Fail fast at module load if the webhook secret is missing. Without this
// assertion, stripe.webhooks.constructEvent would throw a cryptic error
// at request time instead of a clear configuration failure at boot.
const webhookSecret: string = (() => {
  const s = process.env.STRIPE_WEBHOOK_SECRET
  if (!s) throw new Error('STRIPE_WEBHOOK_SECRET is not set')
  return s
})()

/**
 * Resolve the current_period_end timestamp from a Stripe Subscription, working
 * across Stripe API versions.
 *
 * In API version 2025-04-30.basil and later, current_period_end was moved from
 * the Subscription object to each SubscriptionItem. The SDK in this project is
 * pinned to 2025-02-24.acacia, but webhook payloads arrive in the API version
 * configured on the endpoint, which may be newer. As a result, the field the
 * SDK types as `number` on Subscription can be undefined at runtime when the
 * event payload comes from a newer version. Read from both locations
 * defensively so this handler remains correct as Stripe versions drift.
 */
function resolveSubscriptionPeriodEnd(subscription: Stripe.Subscription): number {
  // Top-level location (acacia and earlier). The SDK types this as `number`,
  // but on a webhook payload from basil or later it is undefined at runtime,
  // so narrow before use.
  const topLevel = subscription.current_period_end as number | undefined
  if (typeof topLevel === 'number' && Number.isFinite(topLevel)) {
    return topLevel
  }

  // Item-level location (basil and later). Not declared on Stripe.SubscriptionItem
  // in the acacia type set, so widen the item type to include the optional field.
  const firstItem = subscription.items.data[0] as
    | (Stripe.SubscriptionItem & { current_period_end?: number })
    | undefined
  const itemLevel = firstItem?.current_period_end
  if (typeof itemLevel === 'number' && Number.isFinite(itemLevel)) {
    return itemLevel
  }

  throw new Error(
    `Unable to resolve current_period_end for subscription ${subscription.id}`
  )
}

export async function POST(request: NextRequest) {
  const body = await request.text()
  const signature = request.headers.get('stripe-signature')

  if (!signature) {
    return NextResponse.json({ error: 'Missing signature' }, { status: 400 })
  }

  let event: Stripe.Event

  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret)
  } catch (err) {
    console.error('Webhook signature verification failed:', err)
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  const adminClient = createAdminClient()

  // Atomic idempotency claim. Relies on the UNIQUE INDEX on stripe_event_id
  // (migration 002) — INSERT ... ON CONFLICT DO NOTHING returns our row
  // only if this is the first delivery. Concurrent deliveries of the same
  // event can't both pass this check.
  const { data: claimed } = await adminClient
    .from('stripe_webhook_events')
    .upsert(
      {
        stripe_event_id: event.id,
        event_type: event.type,
        payload: event.data.object as unknown as Json,
        processed: false,
      },
      { onConflict: 'stripe_event_id', ignoreDuplicates: true }
    )
    .select('id')

  const weOwnThisEvent = Array.isArray(claimed) && claimed.length > 0

  if (!weOwnThisEvent) {
    // Event row already existed. Either a concurrent worker is handling it,
    // or a prior attempt completed / failed. Check its state.
    const { data: existing } = await adminClient
      .from('stripe_webhook_events')
      .select('processed')
      .eq('stripe_event_id', event.id)
      .maybeSingle()

    if (existing?.processed) {
      // Already processed successfully — tell Stripe to stop retrying.
      return NextResponse.json({ received: true, duplicate: true })
    }
    // Not yet processed. Fall through and run the handler. DB handlers are
    // idempotent (profile updates, upsert-on-invoice-id). Duplicate
    // system notifications are possible but tolerable.
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session
        const userId = session.metadata?.supabase_user_id

        if (userId) {
          // Retrieve the subscription to get the real status (may be 'trialing', not 'active')
          const subscriptionId = session.subscription as string
          const subscription = await stripe.subscriptions.retrieve(subscriptionId)
          const isTrialing = subscription.status === 'trialing'

          await adminClient
            .from('profiles')
            .update({
              // FIX #6: use actual Stripe status rather than hardcoding 'active'
              subscription_status: subscription.status,
              subscription_tier: PAID_TIER,
              subscription_id: subscriptionId,
              subscription_period_end: new Date(
                resolveSubscriptionPeriodEnd(subscription) * 1000
              ).toISOString(),
              // FIX #1: persist trial_ends_at so requireActiveSubscription can gate correctly
              trial_ends_at: isTrialing && subscription.trial_end
                ? new Date(subscription.trial_end * 1000).toISOString()
                : null,
            })
            .eq('id', userId)

          await adminClient.from('notifications').insert({
            user_id: userId,
            type: 'system',
            title: isTrialing
              ? 'Your 14-day trial has started!'
              : `Welcome to ${PLAN_NAME}!`,
            message: isTrialing
              ? 'Your free trial is active. Enjoy full access for 14 days!'
              : 'Your subscription is now active. Enjoy all the features!',
            link: '/settings/subscription',
          })
        }
        break
      }

      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription
        const customerId = subscription.customer as string

        const { data: profile } = await adminClient
          .from('profiles')
          .select('id')
          .eq('stripe_customer_id', customerId)
          .single()

        if (profile) {
          const isTrialing = subscription.status === 'trialing'

          // Access follows the subscription's STATUS, never its price ID.
          // There is only one product now, so any live subscription means
          // full access. Resolving the tier from the price would silently
          // drop customers still on an archived price from the retired
          // two-tier model down to 'free' on their next subscription update,
          // even though they are paying. past_due is included here because
          // lib/supabase/subscription.ts owns the 3-day grace window and
          // needs the tier intact to apply it.
          const hasAccess =
            subscription.status === 'active' ||
            subscription.status === 'trialing' ||
            subscription.status === 'past_due'

          await adminClient
            .from('profiles')
            .update({
              subscription_status: subscription.status,
              subscription_tier: hasAccess ? PAID_TIER : 'free',
              subscription_id: subscription.id,
              subscription_period_end: new Date(
                resolveSubscriptionPeriodEnd(subscription) * 1000
              ).toISOString(),
              // FIX #1: write trial_ends_at so trialing users pass the subscription gate
              trial_ends_at: isTrialing && subscription.trial_end
                ? new Date(subscription.trial_end * 1000).toISOString()
                : null,
            })
            .eq('id', profile.id)
        }
        break
      }

      case 'customer.subscription.trial_will_end': {
        const subscription = event.data.object as Stripe.Subscription
        const customerId = subscription.customer as string

        const { data: profile } = await adminClient
          .from('profiles')
          .select('id')
          .eq('stripe_customer_id', customerId)
          .single()

        if (profile) {
          await adminClient.from('notifications').insert({
            user_id: profile.id,
            type: 'system',
            title: 'Your free trial ends in 3 days',
            message: "Add a payment method to keep your access. You can also explore your plan options at any time.",
            link: '/settings/subscription',
          })
        }
        break
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription
        const customerId = subscription.customer as string

        const { data: profile } = await adminClient
          .from('profiles')
          .select('id')
          .eq('stripe_customer_id', customerId)
          .single()

        if (profile) {
          await adminClient
            .from('profiles')
            .update({
              subscription_status: 'canceled',
              subscription_tier: 'free',
              subscription_id: null,
            })
            .eq('id', profile.id)

          await adminClient.from('notifications').insert({
            user_id: profile.id,
            type: 'system',
            title: 'Subscription Canceled',
            message: 'Your subscription has been canceled. You can resubscribe anytime.',
            link: '/settings/subscription',
          })
        }
        break
      }

      case 'invoice.paid': {
        const invoice = event.data.object as Stripe.Invoice
        const customerId = invoice.customer as string
        const subscriptionId = invoice.subscription as string

        const { data: profile } = await adminClient
          .from('profiles')
          .select('id, subscription_tier')
          .eq('stripe_customer_id', customerId)
          .single()

        if (profile) {
          await adminClient.from('subscription_history').upsert(
            {
              user_id: profile.id,
              stripe_subscription_id: subscriptionId,
              stripe_invoice_id: invoice.id,
              amount_cents: invoice.amount_paid,
              currency: invoice.currency,
              status: 'paid',
              tier: profile.subscription_tier || PAID_TIER,
              period_start: invoice.period_start ? new Date(invoice.period_start * 1000).toISOString() : null,
              period_end: invoice.period_end ? new Date(invoice.period_end * 1000).toISOString() : null,
            },
            { onConflict: 'stripe_invoice_id' }
          )

          // A successful payment resolves any prior failure — clear the
          // grace window so requireActiveSubscription re-grants full access.
          await adminClient
            .from('profiles')
            .update({ payment_failed_at: null })
            .eq('id', profile.id)
        }
        break
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice
        const customerId = invoice.customer as string

        const { data: profile } = await adminClient
          .from('profiles')
          .select('id, payment_failed_at')
          .eq('stripe_customer_id', customerId)
          .single()

        if (profile) {
          const updates: TablesUpdate<'profiles'> = { subscription_status: 'past_due' }
          // Only stamp payment_failed_at on the FIRST failure in a window.
          // Stripe's smart retries re-fire invoice.payment_failed on each
          // failed retry; without this guard the 3-day grace clock would
          // reset every retry and the grace window would never close.
          if (profile.payment_failed_at === null) {
            updates.payment_failed_at = new Date().toISOString()
          }

          await adminClient
            .from('profiles')
            .update(updates)
            .eq('id', profile.id)

          await adminClient.from('notifications').insert({
            user_id: profile.id,
            type: 'system',
            title: 'Payment Failed',
            message: 'Your payment could not be processed. Please update your payment method.',
            link: '/settings/subscription',
          })
        }
        break
      }
    }

    // Mark event as processed
    await adminClient
      .from('stripe_webhook_events')
      .update({ processed: true })
      .eq('stripe_event_id', event.id)

    return NextResponse.json({ received: true })
  } catch (error) {
    console.error('Webhook handler error:', error)

    // Record the error but leave processed=false so Stripe retries with
    // its exponential backoff. Previously this branch set processed=true,
    // which silently dropped failed events and stopped all retries.
    await adminClient
      .from('stripe_webhook_events')
      .update({
        error: error instanceof Error ? error.message : 'Unknown error',
      })
      .eq('stripe_event_id', event.id)

    return NextResponse.json({ error: 'Webhook handler failed' }, { status: 500 })
  }
}
