'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { motion, useScroll, useSpring } from 'framer-motion'
import { Menu, X, ArrowRight } from 'lucide-react'
import Logo from './Logo'

/**
 * Nav items are either a scroll target on this page (`id`) or a real route
 * (`href`). Student Data is a route, and it sits in the primary nav
 * deliberately: for a K–5 product, "what happens to my students' information"
 * is the question a teacher wants answered before they sign up, not one they
 * should have to hunt for in the footer.
 */
interface NavItem {
  label: string
  id?: string
  href?: string
}

const NAV: NavItem[] = [
  { label: 'The Reality', id: 'problem' },
  { label: 'Tools', id: 'tools' },
  { label: 'How It Works', id: 'how' },
  { label: 'Teachers', id: 'teachers' },
  { label: 'Pricing', id: 'pricing' },
  { label: 'Student Data', href: '/student-data' },
]

interface HeaderProps {
  onScrollTo: (id: string) => void
  onOpenDemo: () => void
}

export default function Header({ onScrollTo, onOpenDemo }: HeaderProps) {
  const [solid, setSolid] = useState(false)
  const [open, setOpen] = useState(false)
  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.3 })

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const go = (id: string) => {
    setOpen(false)
    onScrollTo(id)
  }

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div
        className={`transition-colors duration-300 ${
          solid
            ? 'border-b border-white/10 bg-[#0a0f1e]/85 backdrop-blur-xl'
            : 'border-b border-transparent bg-transparent'
        }`}
      >
        <div className="mx-auto flex h-[74px] max-w-[1320px] items-center justify-between px-5 sm:px-8">
          <button
            onClick={() => go('hero')}
            className="rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            aria-label="My Teachers Toolbox — back to top"
          >
            <Logo />
          </button>

          <nav className="hidden items-center gap-8 lg:flex" aria-label="Main">
            {NAV.map((item) => {
              const className =
                'group relative text-[13px] font-medium uppercase tracking-[0.12em] text-slate-300 transition-colors hover:text-white'
              const underline = (
                <span className="absolute -bottom-1.5 left-0 h-px w-0 bg-sky-400 transition-all duration-300 group-hover:w-full" />
              )
              return item.href ? (
                <Link key={item.label} href={item.href} className={className}>
                  {item.label}
                  {underline}
                </Link>
              ) : (
                <button key={item.label} onClick={() => go(item.id!)} className={className}>
                  {item.label}
                  {underline}
                </button>
              )
            })}
          </nav>

          <div className="hidden items-center gap-3 lg:flex">
            <Link
              href="/login"
              className="rounded-lg px-2 py-2.5 text-[13px] font-semibold text-slate-300 transition-colors duration-200 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              Sign in
            </Link>
            <button
              onClick={onOpenDemo}
              className="rounded-lg border border-white/15 px-4 py-2.5 text-[13px] font-semibold text-slate-200 transition-all duration-300 hover:border-sky-400/70 hover:text-white hover:shadow-[0_0_0_1px_rgba(56,189,248,0.35),0_10px_30px_-12px_rgba(56,189,248,0.5)]"
            >
              Try the demo
            </button>
            <button
              onClick={() => go('pricing')}
              className="group inline-flex items-center gap-1.5 rounded-lg bg-sky-500 px-4 py-2.5 text-[13px] font-semibold text-white transition-all duration-300 hover:bg-sky-400 hover:shadow-[0_14px_36px_-12px_rgba(14,165,233,0.9)]"
            >
              Start Free
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
            </button>
          </div>

          <button
            onClick={() => setOpen((v) => !v)}
            className="grid h-10 w-10 place-items-center rounded-lg border border-white/15 text-white lg:hidden"
            aria-expanded={open}
            aria-label={open ? 'Close menu' : 'Open menu'}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        <motion.div
          style={{ scaleX: progress }}
          className="h-[2px] origin-left bg-gradient-to-r from-sky-500 via-sky-400 to-cyan-300"
        />
      </div>

      {open && (
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="border-b border-white/10 bg-[#0a0f1e]/97 px-5 pb-6 pt-2 backdrop-blur-xl lg:hidden"
        >
          <nav className="flex flex-col divide-y divide-white/5" aria-label="Mobile">
            {NAV.map((item) => {
              const className =
                'py-3.5 text-left text-base font-medium text-slate-200 hover:text-sky-300'
              return item.href ? (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={className}
                >
                  {item.label}
                </Link>
              ) : (
                <button key={item.label} onClick={() => go(item.id!)} className={className}>
                  {item.label}
                </button>
              )
            })}
          </nav>
          <div className="mt-5 flex flex-col gap-3">
            <button
              onClick={() => { setOpen(false); onOpenDemo() }}
              className="rounded-lg border border-white/15 px-4 py-3 text-sm font-semibold text-slate-100"
            >
              Try the demo
            </button>
            <button
              onClick={() => go('pricing')}
              className="rounded-lg bg-sky-500 px-4 py-3 text-sm font-semibold text-white"
            >
              Start Free — No Card Needed
            </button>
            <Link
              href="/login"
              onClick={() => setOpen(false)}
              className="rounded-lg px-4 py-2 text-center text-sm font-semibold text-slate-300 transition-colors duration-200 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              Sign in
            </Link>
          </div>
        </motion.div>
      )}
    </header>
  )
}
