import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Quote, Star, ChevronLeft, ChevronRight } from 'lucide-react'
import Reveal from './Reveal.jsx'

const FEATURED = [
  {
    quote:
      'I stopped dreading Sunday nights. I plan my whole week in the time it used to take me to write one lesson, and the differentiation is already there — which is the part I always ran out of time for.',
    name: 'Amara Okafor',
    role: '2nd Grade · Manchester, UK',
    years: '11 years teaching',
    slot: 3,
    src: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=1200&q=80',
    alt: 'Portrait of a smiling elementary school teacher standing in her classroom',
  },
  {
    quote:
      'Our whole 4th grade team runs on it now. We share plans, we adapt the same passage five ways, and nobody is photocopying at 6am anymore. It changed the mood of the hallway.',
    name: 'Daniel Reyes',
    role: '4th Grade Lead · Phoenix, AZ',
    years: '8 years teaching',
    slot: 4,
    src: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=1200&q=80',
    alt: 'Portrait of a teacher in a button-down shirt smiling at the camera',
  },
]

const CARDS = [
  {
    quote:
      'The parent emails alone are worth it. I write hard messages in a kind voice now, in about a minute.',
    name: 'Priya Raman',
    role: 'Kindergarten · Singapore',
    slot: 5,
    src: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80',
    alt: 'Portrait of a kindergarten teacher',
  },
  {
    quote:
      'I had a sub plan ready in four minutes while sitting in an urgent care waiting room. Four minutes.',
    name: 'Katie Lindqvist',
    role: '1st Grade · Malmö, Sweden',
    slot: 6,
    src: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80',
    alt: 'Portrait of a first grade teacher',
  },
  {
    quote:
      'It reads like a teacher wrote it, not a robot. That was the thing I was worried about, and it just isn’t an issue.',
    name: 'Marcus Bell',
    role: '5th Grade · Cape Town, SA',
    slot: 7,
    src: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=400&q=80',
    alt: 'Portrait of a fifth grade teacher',
  },
  {
    quote:
      'Reading level adapter. One text, five versions, every group reading the same story. That’s my whole small-group block solved.',
    name: 'Hélène Dubois',
    role: '3rd Grade · Lyon, France',
    initials: 'HD',
  },
]

export default function Testimonials() {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const timer = useRef(null)
  const active = useMemo(() => FEATURED[index] ?? FEATURED[0], [index])

  useEffect(() => {
    if (paused || FEATURED.length < 2) return
    timer.current = window.setInterval(
      () => setIndex((i) => (i + 1) % FEATURED.length),
      8000
    )
    return () => {
      if (timer.current) window.clearInterval(timer.current)
    }
  }, [paused])

  const go = (dir) => {
    setIndex((i) => (i + dir + FEATURED.length) % FEATURED.length)
  }

  return (
    <section id="teachers" className="relative bg-[#f6f4ef] py-24 sm:py-28 lg:py-36">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
        <Reveal y={30} className="max-w-2xl">
          <p className="wide-kern flex items-center gap-3 text-[11px] font-semibold uppercase text-slate-500">
            <span className="h-px w-8 bg-slate-400" />
            From the people using it
          </p>
          <h2 className="font-display mt-6 text-[32px] leading-[1.04] text-[#0a0f1e] sm:text-[40px] lg:text-[48px]">
            Teachers don&apos;t recommend things lightly.
          </h2>
          <p className="mt-5 text-[16px] leading-relaxed text-slate-600">
            Most of our growth comes from one teacher telling the person in the next classroom. Here
            is what they say when they do.
          </p>
        </Reveal>

        {/* Featured rotating testimonial */}
        <Reveal
          y={38}
          className="mt-14"
          amount={0.2}
        >
          <div
            className="relative grid grid-cols-1 overflow-hidden rounded-sm border border-slate-200 bg-white shadow-[0_44px_90px_-46px_rgba(10,15,30,0.4)] lg:grid-cols-[0.85fr_1.15fr]"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={() => setPaused(false)}
          >
            <div className="relative h-[320px] overflow-hidden bg-slate-200 sm:h-[400px] lg:h-auto lg:min-h-[460px]">
              <AnimatePresence initial={false} mode="wait">
                <motion.img
                  key={active.slot}
                  data-aiwp-slot={active.slot}
                  src={active.src}
                  alt={active.alt}
                  initial={{ opacity: 0, scale: 1.05 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0 h-full w-full object-cover"
                />
              </AnimatePresence>
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0a0f1e]/45 via-transparent to-transparent" />
            </div>

            <div className="relative flex flex-col justify-between p-7 sm:p-10 lg:p-12">
              <Quote
                aria-hidden="true"
                className="h-9 w-9 text-sky-500/25"
                strokeWidth={1.5}
              />
              <AnimatePresence initial={false} mode="wait">
                <motion.div
                  key={active.name}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                >
                  <blockquote className="font-display mt-5 text-[21px] leading-[1.3] text-[#0a0f1e] sm:text-[26px] lg:text-[29px]">
                    {active.quote}
                  </blockquote>
                  <div className="mt-8">
                    <div className="flex gap-1" aria-label="Five out of five stars">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className="h-3.5 w-3.5 fill-sky-500 text-sky-500" />
                      ))}
                    </div>
                    <p className="font-display mt-4 text-[16px] text-[#0a0f1e]">{active.name}</p>
                    <p className="mt-1 text-[13px] text-slate-500">
                      {active.role} · {active.years}
                    </p>
                  </div>
                </motion.div>
              </AnimatePresence>

              <div className="mt-10 flex items-center justify-between border-t border-slate-200 pt-6">
                <div className="flex gap-2" role="tablist" aria-label="Choose testimonial">
                  {FEATURED.map((f, i) => (
                    <button
                      key={f.name}
                      role="tab"
                      aria-selected={i === index}
                      aria-label={`Show testimonial from ${f.name}`}
                      onClick={() => setIndex(i)}
                      className={`h-1.5 rounded-full transition-all duration-300 ${
                        i === index ? 'w-8 bg-sky-500' : 'w-3 bg-slate-300 hover:bg-slate-400'
                      }`}
                    />
                  ))}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => go(-1)}
                    aria-label="Previous testimonial"
                    className="grid h-9 w-9 place-items-center rounded-full border border-slate-300 text-slate-500 transition-colors hover:border-sky-500 hover:text-sky-600"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => go(1)}
                    aria-label="Next testimonial"
                    className="grid h-9 w-9 place-items-center rounded-full border border-slate-300 text-slate-500 transition-colors hover:border-sky-500 hover:text-sky-600"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </Reveal>

      </div>
    </section>
  )
}