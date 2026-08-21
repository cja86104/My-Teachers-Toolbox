'use client'

import Link from 'next/link'
import { ArrowRight, BookOpen } from 'lucide-react'
import Logo from './Logo'
import { DEMO_SECTIONS } from '@/lib/demo/sections'

interface Column {
  title: string
  links: Array<{ label: string; id?: string; href?: string }>
}

/**
 * The Toolbox column is derived from lib/demo/sections.ts — the same list the
 * Showcase tiles render, the /demo hub renders, and the middleware allowlist is
 * built from.
 *
 * It used to be a hardcoded five, left over from the retired DemoModal era, and
 * it had drifted into advertising tools the product does not have ("Worksheets",
 * "Reading level adapter"). Deriving it means this column can only ever name
 * sections that really exist and are really reachable in the demo — the same
 * guarantee Showcase.tsx documents for its tiles.
 *
 * Each entry scrolls to the Showcase section rather than linking to
 * /api/demo/start, so a footer click never opens a demo session.
 */
const TOOLBOX_LINKS: Column['links'] = DEMO_SECTIONS.map((section) => ({
  label: section.title,
  id: 'tools',
}))

const COLUMNS: Column[] = [
  {
    title: 'The Toolbox',
    links: TOOLBOX_LINKS,
  },
  {
    title: 'Learn',
    links: [
      { label: 'How it works', id: 'how' },
      { label: 'The time math', id: 'time' },
      { label: 'Teacher stories', id: 'teachers' },
      { label: 'Pricing', id: 'pricing' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'Our story', href: '/our-story' },
      { label: 'For schools', href: '/schools' },
      { label: 'Help centre', href: '/help' },
      { label: 'Contact', href: 'mailto:chris@allencodeco.com' },
    ],
  },
]

/**
 * Bottom-row legal links. These previously all pointed at "#hero" — four
 * labels that scrolled the visitor back to the top of the page instead of
 * answering the question they clicked on.
 */
const LEGAL_LINKS = [
  { label: 'Privacy', href: '/privacy' },
  { label: 'Terms', href: '/terms' },
  { label: 'Student Data Policy', href: '/student-data' },
  { label: 'Accessibility', href: '/accessibility' },
]

interface FooterProps {
  onScrollTo: (id: string) => void
}

export default function Footer({ onScrollTo }: FooterProps) {
  const go = (id: string) => onScrollTo(id)

  return (
    <footer className="relative overflow-hidden border-t border-white/10 bg-[#070b16]">
      <div aria-hidden="true" className="pointer-events-none absolute -left-32 bottom-0 h-[420px] w-[420px] rounded-full bg-sky-500/[0.07] blur-[130px]" />

      <div className="relative z-10 mx-auto max-w-[1320px] px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-12 py-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20 lg:py-20">
          <div>
            <button
              onClick={() => go('hero')}
              className="rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
              aria-label="My Teachers Toolbox — back to top"
            >
              <Logo />
            </button>
            <p className="mt-7 max-w-[38ch] text-[15px] leading-relaxed text-slate-400">
              Built by Chris, a developer, and Criste, his wife — a 20+ year K–5 classroom teacher.
              Every tool in here came from a real problem she had.
            </p>
          </div>

          <div className="lg:pl-6">
            <h3 className="font-display text-[20px] text-white sm:text-[24px]">From the Blog</h3>
            <p className="mt-3 max-w-[42ch] text-[14px] leading-relaxed text-slate-400">
              Practical classroom ideas, time-saving strategies, and how-to guides for K–5 teachers.
              No fluff — just stuff you can use Monday morning.
            </p>
            <a
              href="https://myteacherstoolbox.com/blog"
              className="group mt-6 inline-flex items-center gap-2 rounded-xl border border-white/15 px-5 py-3 text-[14px] font-semibold text-slate-200 transition-all duration-300 hover:border-sky-400/70 hover:text-white hover:shadow-[0_0_0_1px_rgba(56,189,248,0.35)]"
            >
              <BookOpen className="h-4 w-4 text-sky-400" />
              Read the blog
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </a>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-10 border-t border-white/10 py-14 sm:grid-cols-3">
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <h4 className="text-[11px] font-bold uppercase tracking-[0.2em] text-slate-500">{col.title}</h4>
              <ul className="mt-5 space-y-3">
                {col.links.map((link) => (
                  <li key={`${col.title}-${link.label}`}>
                    {link.id ? (
                      <button
                        onClick={() => go(link.id!)}
                        className="text-left text-[14px] text-slate-400 transition-colors duration-200 hover:text-sky-300"
                      >
                        {link.label}
                      </button>
                    ) : link.href?.startsWith('/') ? (
                      <Link
                        href={link.href}
                        className="text-[14px] text-slate-400 transition-colors duration-200 hover:text-sky-300"
                      >
                        {link.label}
                      </Link>
                    ) : (
                      <a
                        href={link.href}
                        className="text-[14px] text-slate-400 transition-colors duration-200 hover:text-sky-300"
                      >
                        {link.label}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-4 border-t border-white/10 py-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[12.5px] text-slate-500">
            © {new Date().getFullYear()} My Teachers Toolbox. Built for the teachers who show up anyway.
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {LEGAL_LINKS.map((l) => (
              <Link
                key={l.label}
                href={l.href}
                className="text-[12.5px] text-slate-500 transition-colors duration-200 hover:text-slate-300"
              >
                {l.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}
