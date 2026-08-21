'use client'

import { useState, useEffect, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/components/ui/use-toast'
import {
  BILLING_INTERVALS,
  BILLING_OPTIONS,
  PLAN_FEATURES,
  PLAN_NAME,
  YEARLY_SAVINGS_CENTS,
  formatCents,
  type BillingInterval,
} from '@/lib/stripe/plan'
import {
  CreditCard,
  Check,
  Sparkles,
  Loader2,
  ExternalLink,
  Zap,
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
  periodEnd: string | null
  isTrialing: boolean
  trialDaysLeft: number
  alreadyTrialed: boolean
}

interface BillingHistory {
  id: string
  amount_cents: number
  status: string
  tier: string
  created_at: string
}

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
  const [checkoutLoading, setCheckoutLoading] = useState<BillingInterval | null>(null)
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

  const handleCheckout = async (interval: BillingInterval) => {
    setCheckoutLoading(interval)
    try {
      const response = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ interval }),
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
        <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
      </div>
    )
  }

  const isActive = usageData?.status === 'active'
  const isTrialing = usageData?.isTrialing
  const isSubscribed = isActive || isTrialing

  return (
    <div className="space-y-6">
      {/* Current Plan Status */}
      <Card className="bg-white/60 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="text-slate-900">Current Plan</CardTitle>
          <CardDescription className="text-slate-600">
            Your current subscription status
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-lg font-semibold text-slate-900">
                {isSubscribed ? PLAN_NAME : 'No active subscription'}
              </p>
              <p className="text-sm text-slate-600">
                {isActive
                  ? 'Your subscription is active'
                  : isTrialing
                    ? `${usageData?.trialDaysLeft} days left in your free trial`
                    : 'Subscribe below to unlock everything'}
              </p>
            </div>
            <Badge className={
              isActive
                ? 'bg-green-100 text-green-800'
                : 'bg-blue-100 text-blue-800'
            }>
              {isActive ? 'Active' : isTrialing ? 'Trial' : 'Inactive'}
            </Badge>
          </div>

          {isSubscribed && (
            <>
              <Button
                variant="outline"
                onClick={handleManageBilling}
                disabled={portalLoading}
              >
                {portalLoading ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <ExternalLink className="h-4 w-4 mr-2" />
                )}
                Manage Billing
              </Button>
              <p className="text-xs text-slate-500">
                Switch between monthly and yearly billing, update your card, or cancel — all in the billing portal.
              </p>
            </>
          )}
        </CardContent>
      </Card>

      {/* Usage Stats — counters only. Every plan is unlimited; nothing here is a cap. */}
      {usageData && (
        <Card className="bg-white/60 backdrop-blur-sm">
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
          <CardContent>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              <div>
                <p className="text-xs text-slate-500">Lesson Plans</p>
                <p className="text-lg font-semibold text-slate-900">{usageData.usage.lesson_plan}</p>
              </div>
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
            <p className="mt-4 border-t border-slate-200 pt-3 text-xs text-slate-500">
              Everything is unlimited — these are here so you can see what you&apos;ve used, not to cap you.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Billing options. One product, two cadences — the features are identical. */}
      <Card className="bg-white/60 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="text-slate-900">
            {isSubscribed ? PLAN_NAME : `Get ${PLAN_NAME}`}
          </CardTitle>
          <CardDescription className="text-slate-600">
            Pay monthly or yearly — you get exactly the same product either way.
            Yearly is there for teachers who&apos;d rather not pay through the summer.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            {BILLING_INTERVALS.map((interval) => {
              const option = BILLING_OPTIONS[interval]
              const isYearly = interval === 'yearly'
              return (
                <div
                  key={interval}
                  className={`relative rounded-xl border bg-white/70 p-5 ${
                    isYearly ? 'border-2 border-blue-500' : 'border-slate-200'
                  }`}
                >
                  {isYearly && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <Badge className="bg-gradient-to-r from-blue-500 to-sky-500 text-white">
                        <Sparkles className="mr-1 h-3 w-3" />
                        Save {formatCents(YEARLY_SAVINGS_CENTS)}
                      </Badge>
                    </div>
                  )}
                  <p className="text-sm font-medium capitalize text-slate-700">{interval}</p>
                  <div className="mt-1 flex items-baseline gap-1">
                    <span className="text-3xl font-bold text-slate-900">{option.price}</span>
                    <span className="text-slate-600">{option.period}</span>
                  </div>
                  <p className="mt-2 min-h-[40px] text-xs leading-relaxed text-slate-500">
                    {option.description}
                  </p>
                  <Button
                    className={`mt-4 w-full ${
                      isYearly
                        ? 'bg-gradient-to-r from-blue-500 to-sky-500 text-white hover:from-blue-600 hover:to-sky-600'
                        : ''
                    }`}
                    variant={isYearly ? 'default' : 'outline'}
                    disabled={isSubscribed || checkoutLoading !== null}
                    onClick={() => handleCheckout(interval)}
                  >
                    {checkoutLoading === interval ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : null}
                    {isSubscribed
                      ? 'Manage in billing portal'
                      : usageData?.alreadyTrialed
                        ? `Subscribe ${option.price}${option.period}`
                        : 'Start 14-Day Free Trial'}
                  </Button>
                </div>
              )
            })}
          </div>

          {!usageData?.alreadyTrialed && !isSubscribed && (
            <p className="text-center text-xs text-slate-500">
              No charge until your trial ends. Cancel any time before then and you pay nothing.
            </p>
          )}

          <div className="border-t border-slate-200 pt-5">
            <p className="mb-3 text-sm font-medium text-slate-900">
              Everything is included on both:
            </p>
            <ul className="grid gap-2 sm:grid-cols-2">
              {PLAN_FEATURES.map((feature) => (
                <li key={feature} className="flex items-start gap-2 text-sm text-slate-700">
                  <Check className="mt-0.5 h-4 w-4 flex-shrink-0 text-green-600" />
                  {feature}
                </li>
              ))}
            </ul>
          </div>
        </CardContent>
      </Card>

      {/* Billing History */}
      <Card className="bg-white/60 backdrop-blur-sm">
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
                    {/* Rendered as the plan name rather than the stored tier, so
                        invoices from the retired two-tier model don't surface
                        plan names that no longer exist. */}
                    <p className="font-medium text-slate-900">{PLAN_NAME}</p>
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
