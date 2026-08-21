import {
  ArrowRight,
  BookOpen,
} from 'lucide-react'
import Logo from './Logo.jsx'

const COLUMNS = [
  {
    // Titles mirror DEMO_SECTIONS in the Next app (lib/demo/sections.ts), which
    // is the real source of truth. This template is a standalone Vite design
    // source with no access to that module, so they are copied verbatim here.
    title: 'The Toolbox',
    links: [
      { label: 'Sub Readiness', id: 'tools' },
      { label: 'Parent Communication', id: 'tools' },
      { label: 'Planning Triage', id: 'tools' },
      { label: 'Coverage & Schedule', id: 'tools' },
      { label: 'SEL & Student Support', id: 'tools' },
      { label: 'Classroom Management', id: 'tools' },
      { label: 'Assessment Crunch', id: 'tools' },
      { label: 'Weekly Planner', id: 'tools' },
      { label: 'Activities Generator', id: 'tools' },
      { label: 'Standards', id: 'tools' },
    ],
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
      { label: 'Our story', href: '#hero' },
      { label: 'For schools', href: 'https://myteacherstoolbox.com/schools' },
      { label: 'Help centre', href: 'https://myteacherstoolbox.com/help' },
      { label: 'chris@allencodeco.com', href: 'mailto:chris@allencodeco.com' },
    ],
  },
]

export default function Footer({ onScrollTo }) {
  const go = (id) => {
    if (typeof onScrollTo === 'function') onScrollTo(id)
  }

  return (
    <footer className="relative overflow-hidden border-t border-white/10 bg-[#070b16]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 bottom-0 h-[420px] w-[420px] rounded-full bg-sky-500/[0.07] blur-[130px]"
      />

      <div className="relative z-10 mx-auto max-w-[1320px] px-5 sm:px-8">
        {/* Top: brand + newsletter */}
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
              Built by Chris, a developer, and Criste, his wife — a 20+ year K–5 classroom teacher. Every tool in here came from a real problem she had.
            </p>

          </div>

          <div className="lg:pl-6">
            <h3 className="font-display text-[20px] text-white sm:text-[24px]">
              From the Blog
            </h3>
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

        {/* Link columns */}
        <div className="grid grid-cols-2 gap-10 border-t border-white/10 py-14 sm:grid-cols-3">
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <h4 className="text-[11px] font-bold uppercase tracking-[0.2em] text-slate-500">
                {col.title}
              </h4>
              <ul className="mt-5 space-y-3">
                {col.links.map((link) => (
                  <li key={`${col.title}-${link.label}`}>
                    {link.id ? (
                      <button
                        onClick={() => go(link.id)}
                        className="text-left text-[14px] text-slate-400 transition-colors duration-200 hover:text-sky-300"
                      >
                        {link.label}
                      </button>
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

        {/* Bottom bar */}
        <div className="flex flex-col gap-4 border-t border-white/10 py-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[12.5px] text-slate-500">
            © {new Date().getFullYear()} My Teachers Toolbox. Built for the teachers who show up anyway.
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {['Privacy', 'Terms', 'Student Data Policy', 'Accessibility'].map((l) => (
              <a
                key={l}
                href="#hero"
                className="text-[12.5px] text-slate-500 transition-colors duration-200 hover:text-slate-300"
              >
                {l}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}