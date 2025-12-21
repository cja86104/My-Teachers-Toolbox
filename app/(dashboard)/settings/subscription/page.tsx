import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { PageHeader } from '@/components/shared/page-header'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { CreditCard, Check, Sparkles } from 'lucide-react'

export default async function SubscriptionPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('subscription_status, subscription_tier')
    .eq('id', user.id)
    .single()

  const currentPlan = profile?.subscription_tier || 'free'
  const isActive = profile?.subscription_status === 'active'

  const plans = [
    {
      name: 'Essential',
      price: '$19.99',
      period: '/month',
      features: [
        'Up to 20 AI lesson plans/month',
        'Full Emergency Toolkit access',
        'Standards search & alignment',
        'Newsletter & email builder',
        'PDF exports',
        'Tech tutorials library',
      ],
      tier: 'essential',
    },
    {
      name: 'Professional',
      price: '$29.99',
      period: '/month',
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
      tier: 'professional',
      popular: true,
    },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        icon={CreditCard}
        title="Subscription"
        description="Manage your subscription and billing"
      />

      <Card className="bg-white/60 backdrop-blur-sm border-orange-300/50">
        <CardHeader>
          <CardTitle className="text-slate-900">Current Plan</CardTitle>
          <CardDescription className="text-slate-600">
            Your current subscription status
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-lg font-semibold text-slate-900 capitalize">
                {currentPlan === 'free' ? 'Free Trial' : currentPlan}
              </p>
              <p className="text-sm text-slate-600">
                {isActive ? 'Your subscription is active' : 'Upgrade to unlock all features'}
              </p>
            </div>
            <Badge className={isActive ? 'bg-green-100 text-green-800' : 'bg-orange-100 text-orange-800'}>
              {isActive ? 'Active' : 'Trial'}
            </Badge>
          </div>
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-2 gap-6">
        {plans.map((plan) => (
          <Card 
            key={plan.tier} 
            className={`bg-white/60 backdrop-blur-sm relative ${
              plan.popular ? 'border-orange-400 border-2' : 'border-orange-300/50'
            }`}
          >
            {plan.popular && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <Badge className="bg-gradient-to-r from-orange-500 to-rose-500 text-white">
                  <Sparkles className="h-3 w-3 mr-1" />
                  Best Value
                </Badge>
              </div>
            )}
            <CardHeader>
              <CardTitle className="text-slate-900">{plan.name}</CardTitle>
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-bold text-slate-900">{plan.price}</span>
                <span className="text-slate-600">{plan.period}</span>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-2">
                {plan.features.map((feature, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm text-slate-700">
                    <Check className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                    {feature}
                  </li>
                ))}
              </ul>
              <Button 
                className={`w-full ${
                  plan.popular 
                    ? 'bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white' 
                    : 'bg-white border-slate-300 text-slate-900 hover:bg-slate-100'
                }`}
                variant={plan.popular ? 'default' : 'outline'}
                disabled={currentPlan === plan.tier && isActive}
              >
                {currentPlan === plan.tier && isActive ? 'Current Plan' : 'Upgrade'}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="bg-white/60 backdrop-blur-sm border-orange-300/50">
        <CardHeader>
          <CardTitle className="text-slate-900">Billing History</CardTitle>
          <CardDescription className="text-slate-600">
            View your past invoices and payments
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-slate-500">
            <CreditCard className="h-12 w-12 mx-auto mb-4 text-slate-300" />
            <p>No billing history yet</p>
            <p className="text-sm">Your invoices will appear here after your first payment</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
