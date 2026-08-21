import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Check, ArrowRight, Play, Minus, Plus, ShieldCheck, Sparkles } from 'lucide-react'
import Reveal from './Reveal.jsx'

// One plan, two billing intervals. Both unlock exactly the same product —
// the feature lists are identical on purpose.
const PLANS = [
  {
    id: 'monthly',
    name: 'Monthly',
    tagline: 'Month to month. Stop whenever you want.',
    monthly: 10,
    priceNote: 'per month',
    cta: 'Start Free Trial',
    href: 'https://myteacherstoolbox.com/signup',
    features: [
      'Unlimited AI lesson plans',
      'Full Emergency Toolkit access',
      'Standards search & alignment',
      'Newsletter & email builder',
      'Student team collaboration',
      'Grade team resource sharing',
      'Downloadable materials generation',
      'AI activity library',
      'Conference prep tools',
      'PDF exports',
      'Tech tutorials library',
      'Priority support',
    ],
  },
  {
    id: 'yearly',
    name: 'Yearly',
    tagline: 'For teachers who would rather not pay through the summer.',
    monthly: 69,
    priceNote: 'per year',
    highlight: true,
    badge: 'Save $51',
    cta: 'Start Free Trial',
    href: 'https://myteacherstoolbox.com/signup',
    features: [
      'Unlimited AI lesson plans',
      'Full Emergency Toolkit access',
      'Standards search & alignment',
      'Newsletter & email builder',
      'Student team collaboration',
      'Grade team resource sharing',
      'Downloadable materials generation',
      'AI activity library',
      'Conference prep tools',
      'PDF exports',
      'Tech tutorials library',
      'Priority support',
    ],
  },
]

const FAQ = [
  {
    q: 'Will it sound like a robot wrote it?',
    a: 'It is tuned on real K–5 materials, so output arrives in teacher voice — objectives, timings, sentence stems, warm parent notes. And everything is editable before you print or hit send.',
  },
  {
    q: 'Does it follow my standards?',
    a: 'Common Core, TEKS, NGSS, the National Curriculum (England), the Australian Curriculum and Ontario are all built in. Pick your framework once and it stays selected.',
  },
  {
    q: 'What if my school pays and I leave?',
    a: 'Your personal library goes with you. Export everything you have made as PDFs or docs at any time, on any plan, any time.',
  },
  {
    q: 'Can I cancel?',
    a: 'One click in settings, no email required. Cancel inside 30 days on any paid plan and we refund it in full — no form, no questions.',
  },
]

function FaqItem({ item, open, onToggle }) {
  return (
    <div className="border-b border-white/10">
      <button
        onClick={onToggle}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-6 py-5 text-left"
      >
        <span
          className={`font-display text-[16px] transition-colors duration-200 sm:text-[18px] ${
            open ? 'text-sky-300' : 'text-white'
          }`}
        >
          {item.q}
        </span>
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-white/15 text-sky-400">
          {open ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
        </span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <p className="max-w-[70ch] pb-6 pr-12 text-[14.5px] leading-relaxed text-slate-400">
              {item.a}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function Pricing({ onOpenDemo }) {
  const [openFaq, setOpenFaq] = useState(0)

  return (
    <section
      id="pricing"
      className="grain relative isolate overflow-hidden bg-[#060a13] py-24 sm:py-28 lg:py-36"
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 h-[560px] w-[860px] -translate-x-1/2 rounded-full bg-sky-500/10 blur-[150px]"
      />

      <div className="relative z-10 mx-auto max-w-[1320px] px-5 sm:px-8">
        <Reveal y={32} className="mx-auto max-w-2xl text-center">
          <p className="wide-kern text-[11px] font-semibold uppercase text-sky-400">Pricing</p>
          <h2 className="font-display mt-5 text-[34px] leading-[1.04] text-white sm:text-[42px] lg:text-[50px]">
            Less per month than you've already spent on your classroom this week.
          </h2>
          <p className="mt-5 text-[16px] leading-relaxed text-slate-400">
            Start with a 14-day free trial. No card required. Cancel anytime.
          </p>
        </Reveal>



        {/* Plans */}
        <div className="mt-14 grid grid-cols-1 items-start gap-6 lg:grid-cols-2 lg:max-w-3xl lg:mx-auto">
          {PLANS.map((plan, i) => {
            const price = plan.monthly
            return (
              <Reveal key={plan.id} y={44} delay={0.08 * i} amount={0.2} className="h-full">
                <div
                  className={`relative flex h-full flex-col rounded-2xl border p-7 transition-all duration-300 sm:p-8 ${
                    plan.highlight
                      ? 'border-sky-400/45 bg-gradient-to-b from-sky-500/[0.13] to-white/[0.02] shadow-[0_50px_100px_-50px_rgba(14,165,233,0.65)] lg:-mt-6 lg:pb-10 lg:pt-10'
                      : 'border-white/10 bg-white/[0.03] hover:border-white/20'
                  }`}
                >
                  {plan.badge && (
                    <span className="absolute -top-3 left-7 inline-flex items-center gap-1.5 rounded-full bg-sky-500 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white shadow-[0_10px_26px_-10px_rgba(14,165,233,1)]">
                      <Sparkles className="h-3 w-3" />
                      {plan.badge}
                    </span>
                  )}

                  <h3 className="font-display text-[20px] text-white">{plan.name}</h3>
                  <p className="mt-2 min-h-[40px] max-w-[30ch] text-[13.5px] leading-snug text-slate-400">
                    {plan.tagline}
                  </p>

                  <div className="mt-7 flex items-end gap-2">
                    <span className="font-display tight-kern text-[48px] leading-none text-white">
                      {`$${price.toFixed(2)}`}
                    </span>
                    <span className="pb-1.5 text-[12.5px] font-medium text-slate-400">
                      {plan.priceNote}
                    </span>
                  </div>
                  <p className="mt-2.5 text-[11.5px] text-slate-500">
                    14-day free trial · cancel anytime
                  </p>

                  <ul className="mt-7 flex-1 space-y-3 border-t border-white/10 pt-7">
                    {plan.features.map((f) => (
                      <li key={f} className="flex gap-2.5 text-[13.5px] leading-snug text-slate-300">
                        <Check
                          className={`mt-[3px] h-3.5 w-3.5 shrink-0 ${
                            plan.highlight ? 'text-sky-300' : 'text-sky-500'
                          }`}
                        />
                        {f}
                      </li>
                    ))}
                  </ul>

                  <a
                    href={plan.href}
                    className={`group mt-8 inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-[14px] font-semibold transition-all duration-300 ${
                      plan.highlight
                        ? 'bg-sky-500 text-white ring-1 ring-inset ring-white/20 hover:bg-sky-400 hover:shadow-[0_22px_54px_-18px_rgba(14,165,233,0.95)]'
                        : 'border border-white/20 bg-white/[0.03] text-slate-100 hover:border-sky-400/70 hover:bg-white/[0.07]'
                    }`}
                  >
                    {plan.cta}
                    <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </a>
                </div>
              </Reveal>
            )
          })}
        </div>

        <Reveal y={24} delay={0.1}>
          <div className="mx-auto mt-12 flex max-w-3xl flex-col items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.03] px-6 py-5 text-center sm:flex-row sm:text-left">
            <ShieldCheck className="h-6 w-6 shrink-0 text-sky-400" />
            <p className="text-[13.5px] leading-relaxed text-slate-400">
              <span className="font-semibold text-slate-200">
                No credit card required — your 14-day trial is completely free.
              </span>{' '}
              Teacher-owned, teacher-built. We never train models on your students&apos; data and we
              never sell it — not to anyone, not ever.
            </p>
            <button
              onClick={onOpenDemo}
              className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-white/15 px-4 py-2.5 text-[12.5px] font-semibold text-slate-200 transition-colors hover:border-sky-400/70 hover:text-white"
            >
              <Play className="h-3.5 w-3.5 text-sky-400" />
              Try the demo
            </button>
          </div>
        </Reveal>

        {/* FAQ */}
        <div className="mx-auto mt-24 max-w-3xl">
          <Reveal y={28}>
            <h3 className="font-display text-center text-[26px] leading-tight text-white sm:text-[32px]">
              Questions teachers actually ask
            </h3>
          </Reveal>
          <div className="mt-10 border-t border-white/10">
            {FAQ.map((item, i) => (
              <Reveal key={item.q} y={20} delay={0.04 * i} amount={0.4}>
                <FaqItem
                  item={item}
                  open={openFaq === i}
                  onToggle={() => setOpenFaq(openFaq === i ? -1 : i)}
                />
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}