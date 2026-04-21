'use client'

import { useState, useEffect, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { useToast } from '@/components/ui/use-toast'
import { 
  CreditCard, 
  Check, 
  Sparkles, 
  Loader2, 
  ExternalLink,
  AlertCircle,
  Zap
} from 'lucide-react'

interface UsageData {
  tier: string
  status: string
  usage: {
    lesson_plan: number
    newsletter: number
    activity: number
    ai_refinement: number
    document_generation: number
  }
  limits: {
    lesson_plan: number
  }
  periodEnd: string | null
  isTrialing: boolean
  trialDaysLeft: number
  alreadyTrialed: boolean
  canCreateLessonPlan: boolean
  lessonPlansRemaining: number
}

interface BillingHistory {
  id: string
  amount_cents: number
  status: string
  tier: string
  created_at: string
}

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

// Separate component for Stripe return URL params — requires Suspense boundary
function StripeReturnHandler() {
  const searchParams = useSearchParams()
  const { toast } = useToast()

  useEffect(() => {
    const success = searchParams.get('success')
    const canceled = searchParams.get('canceled')
    if (success === 'true') {
      toast({
        title: 'Subscription activated!',
        description: 'Your plan is now active. Welcome aboard!',
      })
    } else if (canceled === 'true') {
      toast({
        title: 'Checkout canceled',
        description: 'No changes were made to your subscription.',
        variant: 'destructive',
      })
    }
  }, [searchParams, toast])

  return null
}

function SubscriptionClientInner() {
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [checkoutLoading, setCheckoutLoading] = useState<string | null>(null)
  const [portalLoading, setPortalLoading] = useState(false)
  const [usageData, setUsageData] = useState<UsageData | null>(null)
  const [billingHistory, setBillingHistory] = useState<BillingHistory[]>([])

  useEffect(() => {
    loadUsageData()
  }, [])

  const loadUsageData = async () => {
    try {
      const response = await fetch('/api/stripe/usage')
      if (response.ok) {
        const data = await response.json()
        setUsageData(data)
        setBillingHistory(data.billingHistory || [])
      }
    } catch (error) {
      console.error('Failed to load usage data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCheckout = async (tier: string) => {
    setCheckoutLoading(tier)
    try {
      const response = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tier }),
      })

      const data = await response.json()

      if (data.url) {
        window.location.href = data.url
      } else {
        throw new Error(data.error || 'Failed to create checkout session')
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to start checkout. Please try again.',
        variant: 'destructive',
      })
    } finally {
      setCheckoutLoading(null)
    }
  }

  const handleManageBilling = async () => {
    setPortalLoading(true)
    try {
      const response = await fetch('/api/stripe/portal', {
        method: 'POST',
      })

      const data = await response.json()

      if (data.url) {
        window.location.href = data.url
      } else {
        throw new Error(data.error || 'Failed to open billing portal')
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to open billing portal. Please try again.',
        variant: 'destructive',
      })
    } finally {
      setPortalLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-orange-500" />
      </div>
    )
  }

  const currentTier = usageData?.tier || 'free'
  const isActive = usageData?.status === 'active'
  const isTrialing = usageData?.isTrialing

  return (
    <div className="space-y-6">
      {/* Current Plan Status */}
      <Card className="bg-white/60 backdrop-blur-sm border-orange-300/50">
        <CardHeader>
          <CardTitle className="text-slate-900">Current Plan</CardTitle>
          <CardDescription className="text-slate-600">
            Your current subscription status
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-lg font-semibold text-slate-900 capitalize">
                {currentTier === 'free' ? 'Free Trial' : currentTier}
              </p>
              <p className="text-sm text-slate-600">
                {isActive 
                  ? 'Your subscription is active' 
                  : isTrialing 
                    ? `${usageData?.trialDaysLeft} days left in trial`
                    : 'Upgrade to unlock all features'}
              </p>
            </div>
            <Badge className={
              isActive 
                ? 'bg-green-100 text-green-800' 
                : isTrialing 
                  ? 'bg-blue-100 text-blue-800'
                  : 'bg-orange-100 text-orange-800'
            }>
              {isActive ? 'Active' : isTrialing ? 'Trial' : 'Inactive'}
            </Badge>
          </div>

          {(isActive || isTrialing) && (
            <Button
              variant="outline"
              onClick={handleManageBilling}
              disabled={portalLoading}
              className="bg-white border-slate-300 text-slate-900 hover:bg-slate-100"
            >
              {portalLoading ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <ExternalLink className="h-4 w-4 mr-2" />
              )}
              Manage Billing
            </Button>
          )}
        </CardContent>
      </Card>

      {/* Usage Stats */}
      {usageData && (
        <Card className="bg-white/60 backdrop-blur-sm border-orange-300/50">
          <CardHeader>
            <CardTitle className="text-slate-900 flex items-center gap-2">
              <Zap className="h-5 w-5" />
              Usage This Period
            </CardTitle>
            <CardDescription className="text-slate-600">
              {usageData.periodEnd 
                ? `Resets on ${new Date(usageData.periodEnd).toLocaleDateString()}`
                : 'Resets at the start of next month'}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-slate-700">AI Lesson Plans</span>
                <span className="text-sm text-slate-600">
                  {usageData.usage.lesson_plan} / {usageData.limits.lesson_plan === -1 ? '∞' : usageData.limits.lesson_plan}
                </span>
              </div>
              {usageData.limits.lesson_plan !== -1 && (
                <Progress 
                  value={(usageData.usage.lesson_plan / usageData.limits.lesson_plan) * 100} 
                  className="h-2"
                />
              )}
              {usageData.limits.lesson_plan !== -1 && usageData.lessonPlansRemaining <= 3 && usageData.lessonPlansRemaining > 0 && (
                <p className="text-xs text-orange-600 mt-1 flex items-center gap-1">
                  <AlertCircle className="h-3 w-3" />
                  Only {usageData.lessonPlansRemaining} lesson plans remaining
                </p>
              )}
              {!usageData.canCreateLessonPlan && (
                <p className="text-xs text-red-600 mt-1 flex items-center gap-1">
                  <AlertCircle className="h-3 w-3" />
                  Limit reached - Upgrade for unlimited lesson plans
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4 pt-2 border-t border-slate-200">
              <div>
                <p className="text-xs text-slate-500">Newsletters</p>
                <p className="text-lg font-semibold text-slate-900">{usageData.usage.newsletter}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Activities</p>
                <p className="text-lg font-semibold text-slate-900">{usageData.usage.activity}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">AI Refinements</p>
                <p className="text-lg font-semibold text-slate-900">{usageData.usage.ai_refinement}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Documents</p>
                <p className="text-lg font-semibold text-slate-900">{usageData.usage.document_generation}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Plan Options */}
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
                disabled={currentTier === plan.tier && isActive || checkoutLoading !== null}
                onClick={() => handleCheckout(plan.tier)}
              >
                {checkoutLoading === plan.tier ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : null}
                {currentTier === plan.tier && isActive
                  ? 'Current Plan'
                  : usageData?.alreadyTrialed
                    ? 'Subscribe'
                    : 'Start 14-Day Free Trial'}
              </Button>
              {!usageData?.alreadyTrialed && (
                <p className="text-xs text-center text-slate-500">
                  No charge until trial ends
                </p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Billing History */}
      <Card className="bg-white/60 backdrop-blur-sm border-orange-300/50">
        <CardHeader>
          <CardTitle className="text-slate-900">Billing History</CardTitle>
          <CardDescription className="text-slate-600">
            View your past invoices and payments
          </CardDescription>
        </CardHeader>
        <CardContent>
          {billingHistory.length === 0 ? (
            <div className="text-center py-8 text-slate-500">
              <CreditCard className="h-12 w-12 mx-auto mb-4 text-slate-300" />
              <p>No billing history yet</p>
              <p className="text-sm">Your invoices will appear here after your first payment</p>
            </div>
          ) : (
            <div className="space-y-3">
              {billingHistory.map((item) => (
                <div key={item.id} className="flex items-center justify-between p-3 bg-white/40 rounded-lg">
                  <div>
                    <p className="font-medium text-slate-900 capitalize">{item.tier} Plan</p>
                    <p className="text-sm text-slate-600">
                      {new Date(item.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-slate-900">
                      ${(item.amount_cents / 100).toFixed(2)}
                    </p>
                    <Badge className={
                      item.status === 'paid' 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-yellow-100 text-yellow-800'
                    }>
                      {item.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export function SubscriptionClient() {
  return (
    <>
      <Suspense fallback={null}>
        <StripeReturnHandler />
      </Suspense>
      <SubscriptionClientInner />
    </>
  )
}