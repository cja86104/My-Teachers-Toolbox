import Stripe from 'stripe'

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('Missing required environment variable: STRIPE_SECRET_KEY')
}

if (!process.env.STRIPE_ESSENTIAL_PRICE_ID) {
  throw new Error('Missing required environment variable: STRIPE_ESSENTIAL_PRICE_ID')
}

if (!process.env.STRIPE_PROFESSIONAL_PRICE_ID) {
  throw new Error('Missing required environment variable: STRIPE_PROFESSIONAL_PRICE_ID')
}

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: '2025-02-24.acacia',
  typescript: true,
})

export const PLANS = {
  essential: {
    name: 'Essential',
    priceId: process.env.STRIPE_ESSENTIAL_PRICE_ID,
    price: 1999, // $19.99 in cents
    lessonLimit: 20,
    features: [
      'Up to 20 AI lesson plans/month',
      'Full Emergency Toolkit access',
      'Standards search & alignment',
      'Newsletter & email builder',
      'PDF exports',
      'Tech tutorials library',
    ],
  },
  professional: {
    name: 'Professional',
    priceId: process.env.STRIPE_PROFESSIONAL_PRICE_ID,
    price: 2999, // $29.99 in cents
    lessonLimit: -1, // Unlimited
    features: [
      'Unlimited AI lesson plans',
      'Everything in Essential, plus:',
      'Student team collaboration',
      'Grade team resource sharing',
      'Downloadable materials generation',
      'AI activity library',
      'Conference prep tools',
      'Priority support',
    ],
  },
} as const

export type PlanTier = keyof typeof PLANS

export function getPlanByPriceId(priceId: string): PlanTier | null {
  for (const [tier, plan] of Object.entries(PLANS)) {
    if (plan.priceId === priceId) {
      return tier as PlanTier
    }
  }
  return null
}

export function getLessonLimit(tier: string): number {
  if (tier === 'professional') return -1
  if (tier === 'essential') return PLANS.essential.lessonLimit
  return 5 // Free trial limit
}
