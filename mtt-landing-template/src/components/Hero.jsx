import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { ArrowRight, Play, Clock3 } from 'lucide-react'

const STATS = [
  { value: '< 90 sec', label: 'First result' },
  { value: '14-Day', label: 'Free Trial' },
]

export default function Hero({ onOpenDemo, onScrollTo }) {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const imgY = useTransform(scrollYProgress, [0, 1], ['0%', '26%'])
  const imgScale = useTransform(scrollYProgress, [0, 1], [1.04, 1.12])
  const textY = useTransform(scrollYProgress, [0, 1], ['0%', '-8%'])

  return (
    <section
      id="hero"
      ref={ref}
      className="grain relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-[#0a0f1e]"
    >
      {/* Editorial photograph — right 55% on desktop, full-bleed backdrop on mobile */}
      <motion.div
        style={{ y: imgY, scale: imgScale }}
        className="absolute inset-y-0 right-0 z-0 w-full lg:w-[55%]"
      >
        <img
          data-aiwp-slot="1"
          src="https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=1600&q=80"
          alt="A teacher's hands at a cluttered desk under warm lamp light, papers and a coffee cup scattered around"
          className="h-full w-full object-cover opacity-45 saturate-[0.55] lg:opacity-90"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0a0f1e] via-[#0a0f1e]/85 to-[#0a0f1e]/25 lg:via-[#0a0f1e]/55" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0f1e] via-transparent to-[#0a0f1e]/70" />
      </motion.div>

      {/* Hairline grid for editorial structure */}
      <div className="pointer-events-none absolute inset-0 z-[1] hidden lg:block">
        <div className="mx-auto h-full max-w-[1320px] px-8">
          <div className="grid h-full grid-cols-12">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="border-l border-white/[0.035] last:border-r" />
            ))}
          </div>
        </div>
      </div>

      <motion.div
        style={{ y: textY }}
        className="relative z-10 mx-auto flex w-full max-w-[1320px] flex-1 items-center px-5 pb-16 pt-32 sm:px-8 lg:pb-24 lg:pt-28"
      >
        <div className="w-full max-w-[680px] lg:max-w-[46%]">
          <motion.p
            initial={{ opacity: 0, x: -18 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="wide-kern flex items-center gap-3 text-[11px] font-semibold uppercase text-sky-400"
          >
            <span className="h-px w-8 bg-sky-500/70" />
            For the teachers who never stop
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 34 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="font-display mt-7 text-[42px] leading-[0.98] text-white sm:text-[56px] lg:text-[68px] xl:text-[76px]"
          >
            You didn&apos;t become a teacher
            <span className="block text-slate-400">to make worksheets at midnight.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="mt-8 max-w-[36ch] text-[17px] leading-relaxed text-slate-300 sm:text-[18px]"
          >
            AI tools built for K–5 classrooms. Plans, worksheets, parent emails — handled in
            seconds.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center"
          >
            <button
              onClick={() => onScrollTo('pricing')}
              className="group inline-flex items-center justify-center gap-2 rounded-xl bg-sky-500 px-7 py-4 text-[15px] font-semibold text-white ring-1 ring-inset ring-white/20 transition-all duration-300 hover:bg-sky-400 hover:shadow-[0_20px_50px_-16px_rgba(14,165,233,0.95)]"
            >
              Start Free — No Card Needed
              <ArrowRight className="h-[18px] w-[18px] transition-transform duration-300 group-hover:translate-x-1" />
            </button>
            <button
              onClick={onOpenDemo}
              className="group inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/[0.03] px-7 py-4 text-[15px] font-semibold text-slate-100 backdrop-blur transition-all duration-300 hover:border-sky-400/80 hover:bg-white/[0.06] hover:shadow-[0_0_0_1px_rgba(56,189,248,0.45),0_18px_44px_-18px_rgba(56,189,248,0.6)]"
            >
              <Play className="h-4 w-4 text-sky-400" />
              See What It Does
            </button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.42, ease: [0.22, 1, 0.36, 1] }}
            className="mt-11 flex items-stretch gap-6 border-t border-white/10 pt-7 sm:gap-9"
          >
            {STATS.map((s, i) => (
              <div key={s.label} className="flex items-stretch gap-6 sm:gap-9">
                {i > 0 && <span className="w-px bg-white/12" aria-hidden="true" />}
                <div>
                  <div className="font-display tight-kern text-[26px] leading-none text-white sm:text-[30px]">
                    {s.value}
                  </div>
                  <div className="mt-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-sky-400">
                    {s.label}
                  </div>
                </div>
              </div>
            ))}
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="mt-7 inline-flex items-center gap-2 text-[13px] text-slate-500"
          >
            <Clock3 className="h-4 w-4 text-slate-600" />
            Average first result: under 90 seconds.
          </motion.p>
        </div>
      </motion.div>
    </section>
  )
}