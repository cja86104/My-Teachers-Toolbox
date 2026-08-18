'use client'

import Reveal from './Reveal'

interface Step {
  n: string
  title: string
  lines: string[]
  align: string
  width: string
  offset: string
}

const STEPS: Step[] = [
  {
    n: '01',
    title: 'Sign up and set up your classroom',
    lines: [
      'Your name, password, grade level and school name. Takes about five minutes.',
      'No credit card.',
    ],
    align: 'lg:mr-auto lg:text-left',
    width: 'lg:max-w-[440px]',
    offset: 'lg:ml-0',
  },
  {
    n: '02',
    title: 'Pick any of 40+ tools',
    lines: [
      'Sub plans, parent emails, rubrics, a full week of lessons \u2014 all built for K\u20135.',
      'No setup, no learning curve.',
    ],
    align: 'lg:text-left',
    width: 'lg:max-w-[440px]',
    offset: 'lg:ml-[26%]',
  },
  {
    n: '03',
    title: 'Use it in your classroom',
    lines: ['Edit, copy, print, or save.', 'Most teachers are done in under 60 seconds.'],
    align: 'lg:text-right',
    width: 'lg:max-w-[440px]',
    offset: 'lg:ml-auto',
  },
]

export default function HowItWorks() {
  return (
    <section id="how" className="relative overflow-hidden bg-[#fbfaf7] py-24 sm:py-28 lg:py-36">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
        <Reveal y={30} className="max-w-xl">
          <p className="wide-kern text-[11px] font-semibold uppercase text-sky-600">How it works</p>
          <h2 className="font-display mt-5 text-[32px] leading-[1.05] text-[#0a0f1e] sm:text-[40px] lg:text-[46px]">
            Three steps. No onboarding call.
          </h2>
        </Reveal>

        <div className="relative mt-20 space-y-20 lg:mt-24 lg:space-y-28">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 hidden lg:block"
            style={{
              background:
                'linear-gradient(to bottom right, transparent calc(50% - 0.5px), rgba(14,165,233,0.18) 50%, transparent calc(50% + 0.5px))',
            }}
          />
          {STEPS.map((s, i) => (
            <Reveal
              key={s.n}
              y={44}
              x={i === 2 ? 30 : i === 0 ? -24 : 0}
              amount={0.4}
              className={`relative ${s.width} ${s.offset} ${s.align}`}
            >
              <div className={`relative ${i === 2 ? 'lg:flex lg:flex-col lg:items-end' : ''}`}>
                <span
                  aria-hidden="true"
                  className="font-display block text-[86px] font-light leading-none text-sky-500/25 sm:text-[110px] lg:text-[120px]"
                  style={{ fontWeight: 300 }}
                >
                  {s.n}
                </span>
                <h3 className="font-display -mt-4 text-[24px] text-[#0a0f1e] sm:text-[30px] lg:-mt-6">
                  {s.title}
                </h3>
                <div className="mt-4 space-y-1.5">
                  {s.lines.map((l) => (
                    <p key={l} className="max-w-[46ch] text-[16px] leading-relaxed text-slate-600">
                      {l}
                    </p>
                  ))}
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal y={38} className="mt-28 border-t border-slate-300/70 pt-16 lg:mt-32">
          <figure className="mx-auto max-w-4xl">
            <blockquote className="font-display text-[26px] italic leading-[1.22] text-[#0a0f1e] sm:text-[34px] lg:text-[42px]">
              <span className="text-sky-500">&ldquo;</span>I made a full week of lesson plans
              during my lunch break. That has never happened before.
              <span className="text-sky-500">&rdquo;</span>
            </blockquote>
            <figcaption className="mt-7 text-[15px] font-semibold text-sky-600">
              — Sarah M., 3rd Grade, Texas
            </figcaption>
          </figure>
        </Reveal>
      </div>
    </section>
  )
}
