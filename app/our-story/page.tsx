import { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft, Heart } from 'lucide-react'

const BASE_URL = 'https://myteacherstoolbox.com'

export const metadata: Metadata = {
  title: 'Our Story | My Teachers Toolbox',
  description:
    'My Teachers Toolbox was built by a developer and a K–5 teacher who is married to him. Every tool in it started as a real problem in a real classroom.',
  alternates: {
    canonical: `${BASE_URL}/our-story`,
  },
  openGraph: {
    title: 'Our Story | My Teachers Toolbox',
    description:
      'Built by a developer and a K–5 teacher who is married to him. Every tool started as a real problem in a real classroom.',
    type: 'article',
    // Explicit, not inferred — see app/page.tsx for why this is needed even
    // though app/opengraph-image.tsx already generates the image itself.
    images: [
      {
        url: `${BASE_URL}/opengraph-image`,
        width: 1200,
        height: 630,
        alt: 'My Teachers Toolbox — AI Lesson Plans & Survival System for Teachers',
      },
    ],
  },
}

export default function OurStoryPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 via-sky-100 to-blue-200">
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <Link
          href="/"
          className="inline-flex items-center text-slate-600 hover:text-slate-900 mb-8"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Home
        </Link>

        <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12">
          <div className="flex items-center gap-3 mb-2">
            <div className="grid h-10 w-10 place-items-center rounded-lg bg-blue-100">
              <Heart className="h-5 w-5 text-blue-700" />
            </div>
            <h1 className="text-4xl font-bold text-slate-900">Our Story</h1>
          </div>
          <p className="text-slate-500 mb-8">
            Why this exists, and who is actually behind it
          </p>

          <div className="prose prose-slate max-w-none">
            <p className="lead">
              My Teachers Toolbox was not built by a company that researched the
              education market. It was built at a kitchen table, by two people, because
              one of them kept coming home with the same problem.
            </p>

            <h2>Criste</h2>
            <p>
              My wife Criste has been teaching elementary school for more than twenty
              years. Twenty years of Sunday nights spent planning. Twenty years of 5am
              sub plans written with a fever. Twenty years of parent emails rewritten six
              times before sending.
            </p>
            <p>
              She is very good at her job, and she was still losing her evenings to
              paperwork that had nothing to do with teaching children. That is not a
              Criste problem. It is what the job has become, for almost everyone in it.
            </p>

            <h2>Chris</h2>
            <p>
              I am a developer. For a long time my contribution to all of this was
              sympathy, which is worth approximately nothing at 9pm on a Sunday.
            </p>
            <p>
              So I started building things. Not a platform, not a product — just a tool
              for whatever had gone wrong that week. Something to draft the parent email.
              Something to get sub plans written in fifteen minutes instead of two hours.
              Something for the morning a lesson fell apart and there was no plan B.
            </p>
            <p>
              Every single tool in this toolbox came from a real problem she faced in a
              real classroom. Not one of them was invented in a planning meeting.
            </p>

            <h2>The Test We Use</h2>
            <p>
              Criste still uses it every day. That is the whole quality process, and it is
              stricter than any roadmap.
            </p>
            <p>
              If a tool does not survive contact with her actual Tuesday — twenty-five
              children, a fire drill, a schedule change and someone crying about a pencil
              — it does not ship. She has killed features I was pleased with. She was
              right every time.
            </p>
            <p>
              We built it because we wanted something that actually helps, not something
              that looks good in a demo. Those are very different products, and you can
              usually tell within about five minutes which one you are using.
            </p>

            <h2>What We Will Not Do</h2>
            <p>
              Teachers are asked to trust software with a great deal, often without being
              told what happens to it. So we made some decisions early and we are not
              revisiting them:
            </p>
            <ul>
              <li>We do not train AI models on your students&apos; data.</li>
              <li>We do not sell your data — not to anyone, not ever.</li>
              <li>We do not use student information for advertising or marketing.</li>
              <li>Your material is exportable at any time. If you leave, it leaves with you.</li>
            </ul>
            <p>
              Our{' '}
              <Link href="/student-data" className="font-medium text-blue-600 hover:text-blue-700">
                Student Data Policy
              </Link>{' '}
              spells all of that out properly, including exactly which companies process
              what.
            </p>

            <h2>Small on Purpose</h2>
            <p>
              This is a small operation. When you email support, you are not reaching a
              tier-one queue — you are reaching us. When a school asks about licensing, I
              answer it myself.
            </p>
            <p>
              That is slower than a large company for some things. It is dramatically
              faster for others, including the one that matters most: a teacher tells us
              something is broken or missing, and it gets fixed by someone who cares
              whether it works.
            </p>

            <h2>If You Are a Teacher Reading This</h2>
            <p>
              You did not go into teaching to spend your evenings on documentation. This
              exists to give some of those evenings back.
            </p>
            <p>
              If it does not do that for you, tell us why — we would genuinely rather know
              than not. And if there is a problem in your classroom that nothing in here
              solves yet, that is exactly how every other tool in the toolbox got started.
            </p>

            <p className="text-slate-600">— Chris &amp; Criste Allen</p>

            <div className="not-prose my-10 rounded-xl border border-blue-200 bg-blue-50 p-6">
              <h3 className="mb-2 text-lg font-bold text-slate-900">Come and try it</h3>
              <p className="mb-4 text-slate-600">
                Fourteen days free, no card required. If it does not save you time, it has
                not done its job.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/signup"
                  className="inline-block rounded-lg bg-blue-500 px-6 py-3 font-semibold text-white hover:bg-blue-600"
                >
                  Start Free Trial
                </Link>
                <Link
                  href="/demo"
                  className="inline-block rounded-lg border border-blue-200 bg-white px-6 py-3 font-semibold text-blue-700 hover:bg-blue-50"
                >
                  Try the live demo
                </Link>
              </div>
            </div>

            <p className="text-sm text-slate-500">
              Questions, or a school enquiry?{' '}
              <a href="mailto:chris@allencodeco.com">chris@allencodeco.com</a> — I read
              every one.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
