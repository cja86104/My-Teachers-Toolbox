'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import Reveal from './Reveal'
import { DEMO_SECTIONS, getDemoSection, type DemoSection } from '@/lib/demo/sections'

/**
 * The toolbox showcase.
 *
 * These tiles used to render five hand-drawn mock-ups from ./mockups — pictures
 * of tools rather than the tools themselves — under a headline claiming the
 * product was "built around the five things that eat a teacher's week". Both
 * were wrong: there are 40+ real tools, and every one of them is now reachable
 * in one click.
 *
 * So each tile is a real section, read from lib/demo/sections.ts, linking into
 * the live demo. Two things follow from sourcing it there rather than from a
 * local array:
 *
 *   - It cannot drift. Titles, descriptions and tool tags are the same strings
 *     a signed-in teacher sees, and the same list the middleware allowlist is
 *     built from — a tile can never advertise something the demo blocks.
 *   - The "Open tool" hover label was decoration on a div. It is now a real
 *     anchor to a real page, so the promise the tile makes is one the click
 *     keeps.
 *
 * Layout, glow, hover lift and the bento spans are unchanged.
 */

const tileBase =
  'group relative flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.035] shadow-[0_24px_60px_-40px_rgba(0,0,0,0.9)] backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-sky-400/40 hover:bg-white/[0.055] hover:shadow-[0_38px_80px_-38px_rgba(14,165,233,0.45)]'

/**
 * The five tiles the bento grid has room for, in layout order.
 *
 * Weekly Planner takes the 2x2 hero slot because it is the tool teachers spend
 * the most time in; Parent Communication takes the wide slot because its value
 * reads in one line. The other five sections are named in the footer, which
 * links to the full hub.
 */
const FEATURED: ReadonlyArray<{ slug: string; className: string; delay: number }> = [
  { slug: 'planner', className: 'lg:col-span-2 lg:row-span-2', delay: 0 },
  { slug: 'sub-readiness', className: '', delay: 0.08 },
  { slug: 'assessment', className: '', delay: 0.16 },
  { slug: 'communication', className: 'lg:col-span-2', delay: 0.24 },
  { slug: 'activities', className: '', delay: 0.32 },
]

const FEATURED_SLUGS: ReadonlySet<string> = new Set(FEATURED.map((f) => f.slug))

interface TileProps {
  section: DemoSection
  className?: string
  delay?: number
  /** The 2x2 slot gets larger type; everything else stays compact. */
  featured?: boolean
}

function Tile({ section, className = '', delay = 0, featured = false }: TileProps) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 46 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.22 }}
      transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
      className={`${tileBase} ${className}`}
    >
      {/*
        The anchor is the tile, not a link inside it — the whole padded area is
        the click target, and it stays keyboard-focusable. `prefetch={false}`
        because this points at a route handler that mints a session; prefetching
        would start demo sessions for people who merely scrolled past.
      */}
      <Link
        href={`/api/demo/start?section=${section.slug}`}
        prefetch={false}
        className="flex h-full flex-col p-5 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
      >
        <span
          aria-hidden="true"
          className={`flex items-center justify-center rounded-xl ${
            featured ? 'h-14 w-14 text-3xl' : 'h-12 w-12 text-2xl'
          }`}
          style={{ backgroundColor: section.accent }}
        >
          {section.icon}
        </span>

        <h3
          className={`font-display mt-5 text-white ${
            featured ? 'text-[26px] sm:text-[30px]' : 'text-[19px]'
          }`}
        >
          {section.title}
        </h3>

        <p
          className={`mt-2 flex-1 leading-relaxed text-slate-400 ${
            featured ? 'text-[15px] sm:text-[16px]' : 'text-[13.5px]'
          }`}
        >
          {section.description}
        </p>

        <span className="mt-5 flex flex-wrap gap-1.5">
          {section.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11.5px] font-medium text-slate-300"
            >
              {tag}
            </span>
          ))}
        </span>

        <span className="mt-5 flex items-center justify-between gap-4 border-t border-white/10 pt-4">
          <span className="text-[12px] font-semibold text-slate-500 transition-colors duration-300 group-hover:text-slate-300">
            No signup. No card.
          </span>
          <span className="inline-flex shrink-0 items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-sky-400">
            Try it live
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
          </span>
        </span>
      </Link>
    </motion.article>
  )
}

export default function Showcase() {
  // Built with a plain loop rather than map().filter() with a type predicate:
  // the predicate form needs a self-referential `typeof entry` to narrow, which
  // is easy to get subtly wrong. A slug that does not resolve is skipped rather
  // than rendered empty.
  const tiles: Array<{
    slug: string
    className: string
    delay: number
    section: DemoSection
  }> = []

  for (const entry of FEATURED) {
    const section = getDemoSection(entry.slug)
    if (section) tiles.push({ ...entry, section })
  }

  // Named in the footer rather than dropped: a visitor should be able to see
  // that the five above are a sample, not the whole product.
  const remaining = DEMO_SECTIONS.filter((s) => !FEATURED_SLUGS.has(s.slug))

  return (
    <section id="tools" className="grain relative overflow-hidden bg-[#060a13] py-24 sm:py-28 lg:py-36">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />
      <div className="relative z-10 mx-auto max-w-[1320px] px-5 sm:px-8">
        <Reveal y={34} className="mx-auto max-w-2xl text-center">
          <p className="wide-kern text-[11px] font-semibold uppercase text-sky-400">
            The toolbox · 40+ tools
          </p>
          <h2 className="font-display mt-5 text-[34px] leading-[1.05] text-white sm:text-[42px] lg:text-[50px]">
            Everything you need. Nothing you don&apos;t.
          </h2>
          <p className="mt-5 text-[16px] leading-relaxed text-slate-400">
            These aren&apos;t screenshots. Click any one and you&apos;re inside the
            real tool, generating real output, in about ten seconds.
          </p>
        </Reveal>

        <div className="mt-16 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {tiles.map((entry, i) => (
            <Tile
              key={entry.slug}
              section={entry.section}
              className={entry.className}
              delay={entry.delay}
              featured={i === 0}
            />
          ))}
        </div>

        <Reveal y={26} delay={0.1} className="mt-14 text-center">
          <p className="text-[13px] uppercase tracking-[0.18em] text-slate-500">
            Also live in the demo: {remaining.map((s) => s.title).join(' · ')}
          </p>
          <Link
            href="/demo"
            prefetch={false}
            className="group mt-6 inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/[0.03] px-6 py-3.5 text-[14px] font-semibold text-slate-100 transition-all duration-300 hover:border-sky-400/70 hover:bg-white/[0.06]"
          >
            See all 40+ tools in the live demo
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </Reveal>
      </div>
    </section>
  )
}
