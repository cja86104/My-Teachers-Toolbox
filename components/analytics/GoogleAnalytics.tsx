'use client'

import Script from 'next/script'

interface GoogleAnalyticsProps {
  measurementId: string
}

export function GoogleAnalytics({ measurementId }: GoogleAnalyticsProps) {
  if (!measurementId) return null

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${measurementId}`}
        strategy="afterInteractive"
      />
      <Script id="google-analytics" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${measurementId}', {
            page_title: document.title,
            page_location: window.location.href,
          });
        `}
      </Script>
    </>
  )
}

// Track custom events
export function trackEvent(eventName: string, params?: Record<string, any>) {
  if (typeof window !== 'undefined' && (window as any).gtag) {
    (window as any).gtag('event', eventName, params)
  }
}

// Pre-built events for My Teachers Toolbox
export const AnalyticsEvents = {
  // Signup funnel
  signupStarted: () => trackEvent('signup_started'),
  signupCompleted: () => trackEvent('signup_completed'),
  
  // Feature usage
  lessonPlanGenerated: () => trackEvent('lesson_plan_generated'),
  subPlanCreated: () => trackEvent('sub_plan_created'),
  emergencyToolUsed: (tool: string) => trackEvent('emergency_tool_used', { tool }),
  
  // Engagement
  pricingViewed: () => trackEvent('pricing_viewed'),
  ctaClicked: (location: string) => trackEvent('cta_clicked', { location }),
  
  // Conversion
  trialStarted: (plan: string) => trackEvent('trial_started', { plan }),
  subscriptionStarted: (plan: string) => trackEvent('subscription_started', { plan }),
}
