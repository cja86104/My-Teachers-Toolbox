// Vitest global setup. Runs before any test module loads, so top-level
// `process.env.X` checks in production modules (e.g. lib/stripe/config.ts)
// don't throw during import.
//
// Values are inert placeholders — tests should never make real network calls;
// the Stripe/Supabase clients they import are either unused or mocked.
process.env.STRIPE_SECRET_KEY ||= 'sk_test_vitest_placeholder'
process.env.NEXT_PUBLIC_APP_URL ||= 'http://localhost:3000'
process.env.STRIPE_MTTMONTHLY_PRICE_ID ||= 'price_vitest_monthly_placeholder'
process.env.STRIPE_MTTYEARLY_PRICE_ID ||= 'price_vitest_yearly_placeholder'
process.env.DEMO_IP_HASH_SALT ||= 'vitest_placeholder_salt'
