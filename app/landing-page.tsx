'use client'

import { useCallback, useState } from 'react'
import Header from './_landing/Header'
import Hero from './_landing/Hero'
import Problem from './_landing/Problem'
import Showcase from './_landing/Showcase'
import HowItWorks from './_landing/HowItWorks'
import TimeMath from './_landing/TimeMath'
import Testimonials from './_landing/Testimonials'
import Pricing from './_landing/Pricing'
import Footer from './_landing/Footer'
import DemoModal from './_landing/DemoModal'

export default function LandingPage() {
  const [demoOpen, setDemoOpen] = useState(false)

  const scrollTo = useCallback((id: string) => {
    const el = document.getElementById(id)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }, [])

  return (
    <>
      <Header onScrollTo={scrollTo} onOpenDemo={() => setDemoOpen(true)} />
      <main>
        <Hero onOpenDemo={() => setDemoOpen(true)} onScrollTo={scrollTo} />
        <Problem />
        <Showcase />
        <HowItWorks />
        <TimeMath onOpenDemo={() => setDemoOpen(true)} />
        <Testimonials />
        <Pricing onOpenDemo={() => setDemoOpen(true)} />
      </main>
      <Footer onScrollTo={scrollTo} />
      <DemoModal open={demoOpen} onClose={() => setDemoOpen(false)} />
    </>
  )
}
