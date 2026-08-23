import { Metadata } from 'next'
import Link from 'next/link'
import {
  ArrowLeft,
  Mail,
  BookOpen,
  Settings,
  CreditCard,
  Wrench,
  ChevronDown,
} from 'lucide-react'

export const metadata: Metadata = {
  title: 'Help Center | My Teachers Toolbox',
  description: 'Answers to common questions about My Teachers Toolbox.',
  alternates: {
    canonical: 'https://myteacherstoolbox.com/help',
  },
}

const SECTIONS = [
  {
    icon: BookOpen,
    title: 'Getting Started',
    items: [
      {
        q: 'How does the 14-day free trial work?',
        a: 'Sign up with just your email — no credit card required. You get full access to every tool for 14 days. If you decide not to continue, your account simply becomes inactive. No charge, no hassle.',
      },
      {
        q: 'What grade levels does it work for?',
        a: 'We build everything specifically for K–5. Specify your grade when you use any tool and the output adjusts automatically — vocabulary, timing, activity style, differentiation levels.',
      },
      {
        q: 'How fast is it?',
        a: 'Most tools return a result in under 90 seconds. Lesson plans take a little longer because they include objectives, lesson flow, differentiation, and materials. Parent emails and activities are typically under 30 seconds.',
      },
    ],
  },
  {
    icon: Wrench,
    title: 'Tools & Features',
    items: [
      {
        q: 'Can I edit what the AI generates?',
        a: 'Yes — everything is editable before you print or copy. Click into any section and type. Nothing is locked.',
      },
      {
        q: 'Does it follow my state standards?',
        a: 'Common Core, TEKS, NGSS, the National Curriculum (England), the Australian Curriculum, and Ontario are all built in. Set your framework once in your profile and it stays selected.',
      },
      {
        q: 'What\'s the Emergency Toolkit?',
        a: 'A set of sub plans, behavior documentation, and parent contact templates designed to be grabbed in under two minutes — for the days when everything goes sideways. Available on both plans.',
      },
      {
        q: 'Is my students\' data used to train the AI?',
        a: 'No. We never train models on your content or your students\' data, and we never sell any of it — not to anyone, not ever.',
      },
    ],
  },
  {
    icon: CreditCard,
    title: 'Account & Billing',
    items: [
      {
        q: 'How do I cancel?',
        a: 'One click in Settings → Subscription. No email required, no form to fill out. If you cancel within 30 days of a paid charge we\'ll refund it in full — no questions asked.',
      },
      {
        q: 'Can I switch plans?',
        a: 'Yes, anytime from Settings → Subscription. Upgrades take effect immediately. Downgrades take effect at the next billing cycle.',
      },
      {
        q: 'What happens to my content if I cancel?',
        a: 'Everything you\'ve made stays in your account and is exportable. You can download your lesson plans and documents as PDFs at any time.',
      },
    ],
  },
  {
    icon: Settings,
    title: 'Technical Issues',
    items: [
      {
        q: 'A tool isn\'t generating — what do I do?',
        a: 'First, try refreshing the page. If the issue continues, clear your browser cache or try a different browser. If it\'s still broken, email chris@allencodeco.com with a screenshot and what you were trying to do.',
      },
      {
        q: 'The output doesn\'t match my grade level.',
        a: 'Make sure your grade is set correctly in the tool before generating. If results still feel off, try being more specific in your topic — for example, "2nd grade phonics: silent e rule" rather than just "phonics."',
      },
      {
        q: 'I can\'t log in.',
        a: 'Use the Forgot Password link on the login page — it sends a reset link instantly. If you don\'t see the email, check your spam folder. Still stuck? Email chris@allencodeco.com.',
      },
    ],
  },
]

export default function HelpPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-sky-50 to-blue-100">
      <div className="mx-auto max-w-4xl px-4 py-12">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-[14px] text-slate-600 hover:text-slate-900 mb-8"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to home
        </Link>

        <div className="mb-10">
          <h1 className="text-4xl font-bold text-slate-900">Help Center</h1>
          <p className="mt-3 text-[17px] text-slate-500">
            Common questions, answered. Can&apos;t find what you need?{' '}
            <a
              href="mailto:chris@allencodeco.com"
              className="text-blue-600 hover:text-blue-700 font-medium"
            >
              Email Chris directly.
            </a>
          </p>
        </div>

        <div className="space-y-8">
          {SECTIONS.map((section) => {
            const Icon = section.icon
            return (
              <div
                key={section.title}
                className="rounded-2xl bg-white shadow-sm border border-slate-100 overflow-hidden"
              >
                <div className="flex items-center gap-3 px-7 py-5 border-b border-slate-100">
                  <div className="grid h-9 w-9 place-items-center rounded-lg bg-blue-50">
                    <Icon className="h-4.5 w-4.5 text-blue-500" />
                  </div>
                  <h2 className="text-[18px] font-bold text-slate-900">{section.title}</h2>
                </div>
                <div className="divide-y divide-slate-100">
                  {section.items.map((item) => (
                    <details key={item.q} className="group px-7 py-5">
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-4">
                        <span className="text-[15px] font-semibold text-slate-800 group-open:text-blue-600">
                          {item.q}
                        </span>
                        <ChevronDown className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-open:rotate-180" />
                      </summary>
                      <p className="mt-3 text-[14.5px] leading-relaxed text-slate-600">
                        {item.a}
                      </p>
                    </details>
                  ))}
                </div>
              </div>
            )
          })}
        </div>

        {/* Bottom contact */}
        <div className="mt-12 rounded-2xl bg-blue-500 px-8 py-10 text-center">
          <h2 className="text-[22px] font-bold text-white">Still have a question?</h2>
          <p className="mt-2 text-blue-100">
            Email Chris directly — he reads and responds to every message.
          </p>
          <a
            href="mailto:chris@allencodeco.com"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-[14px] font-semibold text-blue-600 shadow hover:bg-blue-50 transition-colors"
          >
            <Mail className="h-4 w-4" />
            chris@allencodeco.com
          </a>
        </div>

        {/* Quick links */}
        <div className="mt-8 flex flex-wrap justify-center gap-6 text-[13.5px] text-slate-500">
          <Link href="/faq" className="hover:text-blue-600">Full FAQ →</Link>
          <Link href="/privacy" className="hover:text-blue-600">Privacy Policy →</Link>
          <Link href="/terms" className="hover:text-blue-600">Terms of Service →</Link>
          <Link href="/refund" className="hover:text-blue-600">Refund Policy →</Link>
        </div>
      </div>
    </div>
  )
}
