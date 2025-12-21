import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { PageHeader } from '@/components/shared/page-header'
import { CreditCard } from 'lucide-react'
import { SubscriptionClient } from '@/components/settings/subscription-client'

export default async function SubscriptionPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  return (
    <div className="space-y-6">
      <PageHeader
        icon={CreditCard}
        title="Subscription"
        description="Manage your subscription and billing"
      />

      <SubscriptionClient />
    </div>
  )
}
```

---

## Environment Variables Needed

Add to your `.env.local`:
```
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_ESSENTIAL_PRICE_ID=price_...
STRIPE_PROFESSIONAL_PRICE_ID=price_...
NEXT_PUBLIC_APP_URL=http://localhost:3000