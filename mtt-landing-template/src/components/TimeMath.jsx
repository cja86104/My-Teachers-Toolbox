import { useEffect, useMemo, useState } from 'react'
import { motion, useSpring } from 'framer-motion'
import { Timer, ArrowRight, Play } from 'lucide-react'
import Reveal from './Reveal.jsx'

const TASKS = [
  {
    id: 'plans',
    label: 'Lesson plans written',
    unit: 'per week',
    before: 26,
    after: 3,
    max: 20,
    start: 8,
  },
  {
    id: 'worksheets',
    label: 'Worksheets & practice pages',
    unit: 'per week',
    before: 18,
    after: 2,
    max: 20,
    start: 7,
  },
  {
    id: 'emails',
    label: 'Parent emails & notes',
    unit: 'per week',
    before: 9,
    after: 2,
    max: 25,
    start: 6,
  },
  {
    id: 'assessments',
    label: 'Quizzes & exit tickets',
    unit: 'per week',
    before: 21,
    after: 3,
    max: 12,
    start: 3,
  },
]

const SCHOOL_WEEKS = 38

function Counter({ value, decimals = 0 }) {
  const safe = Number.isFinite(value) ? value : 0
  const spring = useSpring(safe, { stiffness: 130, damping: 24, mass: 0.5 })
  const [display, setDisplay] = useState(safe)

  useEffect(() => {
    spring.set(safe)
  }, [safe, spring])

  useEffect(() => {
    const unsubscribe = spring.on('change', (v) => setDisplay(v))
    return unsubscribe
  }, [spring])

  return <>{display.toFixed(decimals)}</>
}

function Bar({ label, hours, ratio, tone }) {
  const pct = Math.max(2, Math.min(100, ratio * 100))
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
          {label}
        </span>
        <span
          className={`font-display text-[15px] ${tone === 'sky' ? 'text-sky-300' : 'text-slate-200'}`}
        >
          <Counter value={hours} decimals={1} /> hrs
        </span>
      </div>
      <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-white/[0.06]">
        <motion.div
          className={`h-full rounded-full ${
            tone === 'sky'
              ? 'bg-gradient-to-r from-sky-500 to-cyan-300'
              : 'bg-gradient-to-r from-slate-600 to-slate-500'
          }`}
          animate={{ width: `${pct}%` }}
          initial={false}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
    </div>
  )
}

export default function TimeMath({ onOpenDemo }) {
  const [counts, setCounts] = useState(() =>
    TASKS.reduce((acc, t) => ({ ...acc, [t.id]: t.start }), {})
  )

  const setCount = (id, value) =>
    setCounts((prev) => ({ ...prev, [id]: Math.max(0, Math.min(60, Number(value) || 0)) }))

  const reset = () => setCounts(TASKS.reduce((acc, t) => ({ ...acc, [t.id]: t.start }), {}))

  const math = useMemo(() => {
    let beforeMin = 0
    let afterMin = 0
    TASKS.forEach((t) => {
      const n = counts[t.id] ?? 0
      beforeMin += n * t.before
      afterMin += n * t.after
    })
    const beforeHrs = beforeMin / 60
    const afterHrs = afterMin / 60
    const savedHrs = Math.max(0, beforeHrs - afterHrs)
    return {
      beforeHrs,
      afterHrs,
      savedHrs,
      yearlyHrs: savedHrs * SCHOOL_WEEKS,
      workDays: (savedHrs * SCHOOL_WEEKS) / 7.5,
      evenings: savedHrs / 2,
      ratio: beforeHrs > 0 ? afterHrs / beforeHrs : 0,
    }
  }, [counts])

  const scale = Math.max(math.beforeHrs, 1)

  return (
    <section
      id="time"
      className="grain relative isolate overflow-hidden bg-[#0a0f1e] py-24 sm:py-28 lg:py-36"
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 top-1/4 h-[520px] w-[520px] rounded-full bg-sky-500/10 blur-[130px]"
      />

      <div className="relative z-10 mx-auto grid max-w-[1320px] grid-cols-1 gap-14 px-5 sm:px-8 lg:grid-cols-[1fr_0.9fr] lg:gap-20">
        <div>
          <Reveal y={28}>
            <p className="wide-kern flex items-center gap-3 text-[11px] font-semibold uppercase text-sky-400">
              <span className="h-px w-8 bg-sky-500/70" />
              The time math
            </p>
            <h2 className="font-display mt-6 text-[32px] leading-[1.04] text-white sm:text-[40px] lg:text-[48px]">
              Do the math on your own week.
            </h2>
            <p className="mt-5 max-w-[46ch] text-[16px] leading-relaxed text-slate-400">
              Move the sliders to match a normal week in your classroom. We&apos;ll show you what
              those same tasks cost with the toolbox open.
            </p>
          </Reveal>

          <div className="mt-11 space-y-7">
            {TASKS.map((t, i) => (
              <Reveal key={t.id} y={26} delay={0.06 * i} amount={0.35}>
                <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4 transition-colors duration-300 hover:border-white/20 sm:p-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <label
                      htmlFor={`slider-${t.id}`}
                      className="text-[14px] font-semibold text-slate-200"
                    >
                      {t.label}
                    </label>
                    <span className="font-display text-[15px] text-sky-300">
                      {counts[t.id]}{' '}
                      <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-slate-500">
                        {t.unit}
                      </span>
                    </span>
                  </div>
                  <input
                    id={`slider-${t.id}`}
                    type="range"
                    min={0}
                    max={t.max}
                    step={1}
                    value={counts[t.id]}
                    onChange={(e) => setCount(t.id, e.target.value)}
                    aria-valuetext={`${counts[t.id]} ${t.unit}`}
                    className="mt-3.5 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/10 outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70"
                  />
                  <p className="mt-3 text-[11.5px] text-slate-500">
                    ~{t.before} min by hand · ~{t.after} min with My Teachers Toolbox
                  </p>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal y={20} delay={0.1}>
            <button
              onClick={reset}
              className="mt-7 text-[12px] font-semibold uppercase tracking-[0.16em] text-slate-500 transition-colors hover:text-sky-300"
            >
              Reset to average
            </button>
          </Reveal>
        </div>

        {/* Result panel */}
        <Reveal x={26} y={30} amount={0.2}>
          <div className="lg:sticky lg:top-28">
            <div className="relative overflow-hidden rounded-2xl border border-white/12 bg-gradient-to-b from-white/[0.07] to-white/[0.02] p-6 shadow-[0_44px_90px_-50px_rgba(0,0,0,0.95)] backdrop-blur-sm sm:p-8">
              <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-sky-400">
                <Timer className="h-4 w-4" />
                Every week you get back
              </div>

              <div className="mt-5 flex items-end gap-3">
                <span className="font-display tight-kern text-[62px] leading-none text-white sm:text-[76px]">
                  <Counter value={math.savedHrs} decimals={1} />
                </span>
                <span className="pb-2 text-[15px] font-semibold text-slate-400">hours</span>
              </div>
              <p className="mt-3 text-[13.5px] leading-relaxed text-slate-400">
                That&apos;s about{' '}
                <span className="font-semibold text-slate-200">
                  <Counter value={math.evenings} decimals={1} /> evenings
                </span>{' '}
                handed back to you — every single week.
              </p>

              <div className="mt-8 space-y-5 border-t border-white/10 pt-7">
                <Bar label="By hand" hours={math.beforeHrs} ratio={math.beforeHrs / scale} />
                <Bar
                  label="With the toolbox"
                  hours={math.afterHrs}
                  ratio={math.afterHrs / scale}
                  tone="sky"
                />
              </div>

              <div className="mt-8 grid grid-cols-2 gap-4 border-t border-white/10 pt-7">
                <div>
                  <div className="font-display text-[26px] leading-none text-white">
                    <Counter value={math.yearlyHrs} decimals={0} />
                  </div>
                  <p className="mt-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-sky-400">
                    Hours / school year
                  </p>
                </div>
                <div>
                  <div className="font-display text-[26px] leading-none text-white">
                    <Counter value={math.workDays} decimals={0} />
                  </div>
                  <p className="mt-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-sky-400">
                    Full days back
                  </p>
                </div>
              </div>

              <div className="mt-8 flex flex-col gap-3">
                <a
                  href="#pricing"
                  className="group inline-flex items-center justify-center gap-2 rounded-xl bg-sky-500 px-6 py-3.5 text-[14px] font-semibold text-white ring-1 ring-inset ring-white/20 transition-all duration-300 hover:bg-sky-400 hover:shadow-[0_20px_50px_-16px_rgba(14,165,233,0.95)]"
                >
                  Claim those hours — Free
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </a>
                <button
                  onClick={onOpenDemo}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/[0.03] px-6 py-3.5 text-[14px] font-semibold text-slate-100 transition-all duration-300 hover:border-sky-400/70 hover:bg-white/[0.06]"
                >
                  <Play className="h-4 w-4 text-sky-400" />
                  Watch it happen
                </button>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}