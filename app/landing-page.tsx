'use client'

import { useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Header from './_landing/Header'
import Hero from './_landing/Hero'
import Problem from './_landing/Problem'
import Showcase from './_landing/Showcase'
import HowItWorks from './_landing/HowItWorks'
import TimeMath from './_landing/TimeMath'
import Testimonials from './_landing/Testimonials'
import Pricing from './_landing/Pricing'
import Footer from './_landing/Footer'

export default function LandingPage() {
  const router = useRouter()

  const scrollTo = useCallback((id: string) => {
    const el = document.getElementById(id)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }, [])

  /**
   * Every "try the demo" affordance on the landing page now goes to /demo.
   *
   * It used to open app/_landing/DemoModal.tsx — a modal with three hardcoded
   * fake tools posting to one generic endpoint, sharing no code with the
   * product. /demo is the real thing: the actual pages, the actual API routes,
   * the actual AI output, fenced by the server-side policy in
   * lib/demo/policy.ts.
   *
   * The prop shape is unchanged on purpose, so Header, Hero, TimeMath and
   * Pricing did not have to be touched — the smallest edit that retires the
   * modal is to change what the callback does, not to rewrite four components.
   *
   * DemoModal.tsx and /api/demo/generate are deliberately left on disk but
   * unreferenced: reversible if /demo has problems in production. The old
   * anonymous rate limiter (migration 009) stays with them.
   */
  const openDemo = useCallback(() => {
    router.push('/demo')
  }, [router])

  return (
    <>
      <Header onScrollTo={scrollTo} onOpenDemo={openDemo} />
      <main>
        <Hero onOpenDemo={openDemo} onScrollTo={scrollTo} />
        <Problem />
        <Showcase />
        <HowItWorks />
        <TimeMath />
        <Testimonials />
        <Pricing />
      </main>
      <Footer onScrollTo={scrollTo} />
    </>
  )
}
