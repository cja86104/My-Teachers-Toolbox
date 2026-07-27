'use client'

import { motion } from 'framer-motion'
import Reveal from './Reveal'
import {
  LessonPlanMock,
  WorksheetMock,
  ReadingLevelMock,
  ParentEmailMock,
  AssessmentMock,
} from './mockups'

const tileBase =
  'group relative flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.035] p-5 shadow-[0_24px_60px_-40px_rgba(0,0,0,0.9)] backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-sky-400/40 hover:bg-white/[0.055] hover:shadow-[0_38px_80px_-38px_rgba(14,165,233,0.45)]'

interface TileProps {
  children: React.ReactNode
  className?: string
  delay?: number
  label: string
  sub: string
}

function Tile({ children, className = '', delay = 0, label, sub }: TileProps) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 46 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.22 }}
      transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
      className={`${tileBase} ${className}`}
    >
      <div className="min-h-0 flex-1">{children}</div>
      <div className="mt-5 flex items-end justify-between gap-4 border-t border-white/10 pt-4">
        <div>
          <h3 className="font-display text-[17px] text-white">{label}</h3>
          <p className="mt-1 text-[13px] leading-snug text-slate-400">{sub}</p>
        </div>
        <span className="shrink-0 text-[10px] font-semibold uppercase tracking-[0.16em] text-sky-400 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          Open tool
        </span>
      </div>
    </motion.article>
  )
}

export default function Showcase() {
  return (
    <section id="tools" className="grain relative overflow-hidden bg-[#060a13] py-24 sm:py-28 lg:py-36">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />
      <div className="relative z-10 mx-auto max-w-[1320px] px-5 sm:px-8">
        <Reveal y={34} className="mx-auto max-w-2xl text-center">
          <p className="wide-kern text-[11px] font-semibold uppercase text-sky-400">
            The toolbox · 20+ tools
          </p>
          <h2 className="font-display mt-5 text-[34px] leading-[1.05] text-white sm:text-[42px] lg:text-[50px]">
            Everything you need. Nothing you don&apos;t.
          </h2>
          <p className="mt-5 text-[16px] leading-relaxed text-slate-400">
            Built around the five things that eat an elementary teacher&apos;s week.
          </p>
        </Reveal>

        <div className="mt-16 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          <Tile
            className="lg:col-span-2 lg:row-span-2"
            delay={0}
            label="Lesson Plan Generator"
            sub="Standards-aligned plans with objectives, timing and differentiation baked in."
          >
            <LessonPlanMock />
          </Tile>

          <Tile
            delay={0.08}
            label="Worksheet Builder"
            sub="Print-ready practice pages in your grade's exact format."
          >
            <WorksheetMock />
          </Tile>

          <Tile
            delay={0.16}
            label="Reading Level Adapter"
            sub="Paste any text. Choose grade level. Done."
          >
            <ReadingLevelMock />
          </Tile>

          <Tile
            className="lg:col-span-2"
            delay={0.24}
            label="Parent Communication"
            sub="Warm, professional emails you can edit before you hit send."
          >
            <ParentEmailMock />
          </Tile>

          <Tile
            delay={0.32}
            label="Assessment Creator"
            sub="Quizzes and exit tickets with answer keys, in a minute."
          >
            <AssessmentMock />
          </Tile>
        </div>

        <Reveal y={26} delay={0.1} className="mt-14 text-center">
          <p className="text-[13px] uppercase tracking-[0.18em] text-slate-500">
            Also inside: Sub Plans · IEP Language Helper · Behavior Notes · Rubrics · Center
            Rotations · Newsletter Writer
          </p>
        </Reveal>
      </div>
    </section>
  )
}
