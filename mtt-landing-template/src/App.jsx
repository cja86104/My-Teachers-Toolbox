import { useCallback, useState } from 'react'
import Header from './components/Header.jsx'
import Hero from './components/Hero.jsx'
import Problem from './components/Problem.jsx'
import Showcase from './components/Showcase.jsx'
import HowItWorks from './components/HowItWorks.jsx'
import TimeMath from './components/TimeMath.jsx'
import Testimonials from './components/Testimonials.jsx'
import Pricing from './components/Pricing.jsx'
import Footer from './components/Footer.jsx'
import DemoModal from './components/DemoModal.jsx'

export default function App() {
  const [demoOpen, setDemoOpen] = useState(false)

  const openDemo = useCallback(() => setDemoOpen(true), [])
  const closeDemo = useCallback(() => setDemoOpen(false), [])

  const scrollTo = useCallback((id) => {
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [])

  return (
    <div className="bg-[#0a0f1e] text-slate-100">
      <a
        href="#hero"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-sky-500 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to content
      </a>

      <Header onScrollTo={scrollTo} onOpenDemo={openDemo} />

      <main>
        <Hero onOpenDemo={openDemo} onScrollTo={scrollTo} />
        <Problem />
        <Showcase />
        <HowItWorks />
        <TimeMath onOpenDemo={openDemo} />
        <Testimonials />
        <Pricing onOpenDemo={openDemo} />
      </main>

      <Footer onScrollTo={scrollTo} />
      <DemoModal open={demoOpen} onClose={closeDemo} />
    </div>
  )
}