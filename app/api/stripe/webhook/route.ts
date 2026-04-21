import { NextRequest, NextResponse } from 'next/server'
import { stripe, getPlanByPriceId } from '@/lib/stripe/config'
import { createAdminClient } from '@/lib/supabase/admin'
import Stripe from 'stripe'
import type { Json } from '@/lib/types/database'

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!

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

  // Idempotency guard — Stripe retries on any perceived failure.
  // If we've already successfully processed this event, short-circuit
  // with 200 so Stripe stops retrying.
  const { data: existing } = await adminClient
    .from('stripe_webhook_events')
    .select('processed')
    .eq('stripe_event_id', event.id)
    .maybeSingle()

  if (existing?.processed) {
    return NextResponse.json({ received: true, duplicate: true })
  }

  // Log the webhook event
  await adminClient.from('stripe_webhook_events').upsert(
    {
      stripe_event_id: event.id,
      event_type: event.type,
      payload: event.data.object as unknown as Json,
    },
    { onConflict: 'stripe_event_id' }
  )

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session
        const userId = session.metadata?.supabase_user_id
        const tier = session.metadata?.tier

        if (userId && tier) {
          // Retrieve the subscription to get the real status (may be 'trialing', not 'active')
          const subscriptionId = session.subscription as string
          const subscription = await stripe.subscriptions.retrieve(subscriptionId)
          const isTrialing = subscription.status === 'trialing'

          await adminClient
            .from('profiles')
            .update({
              // FIX #6: use actual Stripe status rather than hardcoding 'active'
              subscription_status: subscription.status,
              subscription_tier: tier,
              subscription_id: subscriptionId,
              subscription_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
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
              ? `Your 14-day trial has started!`
              : `Welcome to ${tier.charAt(0).toUpperCase() + tier.slice(1)}!`,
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
          const priceId = subscription.items.data[0]?.price.id
          const tier = priceId ? getPlanByPriceId(priceId) : null
          const isTrialing = subscription.status === 'trialing'

          await adminClient
            .from('profiles')
            .update({
              subscription_status: subscription.status,
              subscription_tier: tier || 'free',
              subscription_id: subscription.id,
              subscription_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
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
              tier: profile.subscription_tier || 'essential',
              period_start: invoice.period_start ? new Date(invoice.period_start * 1000).toISOString() : null,
              period_end: invoice.period_end ? new Date(invoice.period_end * 1000).toISOString() : null,
            },
            { onConflict: 'stripe_invoice_id' }
          )
        }
        break
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice
        const customerId = invoice.customer as string

        const { data: profile } = await adminClient
          .from('profiles')
          .select('id')
          .eq('stripe_customer_id', customerId)
          .single()

        if (profile) {
          await adminClient
            .from('profiles')
            .update({ subscription_status: 'past_due' })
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

    await adminClient
      .from('stripe_webhook_events')
      .update({
        processed: true,
        error: error instanceof Error ? error.message : 'Unknown error',
      })
      .eq('stripe_event_id', event.id)

    return NextResponse.json({ error: 'Webhook handler failed' }, { status: 500 })
  }
}
