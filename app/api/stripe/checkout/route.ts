import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { stripe, PLANS, PlanTier } from '@/lib/stripe/config'
import { parseRequestBody } from '@/lib/validation/request'

// Derive the enum directly from PLANS so adding a tier in lib/stripe/config.ts
// keeps this schema in sync without a manual edit here. The tuple cast is the
// standard idiom for lifting Object.keys() (string[]) into the non-empty tuple
// shape that z.enum() requires; it is legitimate narrowing, not a suppression.
const TIER_KEYS = Object.keys(PLANS) as [PlanTier, ...PlanTier[]]

const CheckoutSchema = z.object({
  tier: z.enum(TIER_KEYS),
})

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { data: body, response: invalid } = await parseRequestBody(
      request,
      CheckoutSchema,
    )
    if (invalid) return invalid
    const { tier } = body

    const plan = PLANS[tier]
    const adminClient = createAdminClient()

    // Get or create Stripe customer
    // FIX #2: also fetch trial_ends_at to determine if user has already used a trial
    const { data: profile } = await adminClient
      .from('profiles')
      .select('stripe_customer_id, email, full_name, trial_ends_at, subscription_status, subscription_id')
      .eq('id', user.id)
      .single()

    let customerId = profile?.stripe_customer_id

    // Prevent duplicate subscription creation — tier changes must go through the billing portal
    if (
      profile?.subscription_id &&
      (profile.subscription_status === 'active' || profile.subscription_status === 'trialing')
    ) {
      return NextResponse.json(
        { error: 'You already have an active subscription. Use the billing portal to change plans.' },
        { status: 409 }
      )
    }

    if (!customerId) {
      // Create new Stripe customer
      const customer = await stripe.customers.create({
        email: user.email || profile?.email,
        name: profile?.full_name || undefined,
        metadata: {
          supabase_user_id: user.id,
        },
      })

      customerId = customer.id

      // Save customer ID to profile
      await adminClient
        .from('profiles')
        .update({ stripe_customer_id: customerId })
        .eq('id', user.id)
    }

    // FIX #2: only grant a trial if this user has never had one before
    const alreadyTrialed = !!profile?.trial_ends_at

    // Create checkout session
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      mode: 'subscription',
      payment_method_types: ['card'],
      line_items: [
        {
          price: plan.priceId,
          quantity: 1,
        },
      ],
      subscription_data: {
        ...(!alreadyTrialed ? { trial_period_days: 14 } : {}),
        metadata: {
          supabase_user_id: user.id,
          tier: tier,
        },
      },
      success_url: `${process.env.NEXT_PUBLIC_APP_URL}/settings/subscription?success=true`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/settings/subscription?canceled=true`,
      metadata: {
        supabase_user_id: user.id,
        tier: tier,
      },
    })

    return NextResponse.json({ url: session.url })
  } catch (error) {
    console.error('Checkout error:', error)
    return NextResponse.json(
      { error: 'Failed to create checkout session' },
      { status: 500 }
    )
  }
}
