import { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft, Accessibility as AccessibilityIcon } from 'lucide-react'

export const metadata: Metadata = {
  title: 'Accessibility | My Teachers Toolbox',
  description:
    'Our accessibility commitment, what is in place today, the gaps we know about, and how to report a barrier you hit.',
  openGraph: {
    title: 'Accessibility | My Teachers Toolbox',
    description:
      'What is in place today, the gaps we know about, and how to report a barrier.',
    type: 'article',
    // Explicit, not inferred — see app/page.tsx for why this is needed even
    // though app/opengraph-image.tsx already generates the image itself.
    images: [
      {
        url: 'https://myteacherstoolbox.com/opengraph-image',
        width: 1200,
        height: 630,
        alt: 'My Teachers Toolbox — AI Lesson Plans & Survival System for Teachers',
      },
    ],
  },
}

export default function AccessibilityPage() {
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
              <AccessibilityIcon className="h-5 w-5 text-blue-700" />
            </div>
            <h1 className="text-4xl font-bold text-slate-900">Accessibility</h1>
          </div>
          <p className="text-slate-500 mb-8">Last updated: August 21, 2026</p>

          <div className="prose prose-slate max-w-none">
            <p className="lead">
              Teachers are not a uniform group of people, and neither are the devices and
              assistive technologies they work with. This page says plainly what works
              today, what does not yet, and how to tell us when we have got in your way.
            </p>

            <div className="not-prose my-8 rounded-xl border border-amber-200 bg-amber-50 p-6">
              <h2 className="mb-2 text-lg font-bold text-slate-900">
                An honest statement, not a badge
              </h2>
              <p className="text-slate-700">
                My Teachers Toolbox has not yet had an independent accessibility audit, so
                we do not claim conformance to WCAG 2.1 AA. We would rather tell you that
                than display a badge we have not earned. Below is what we have actually
                built and what we know is still missing.
              </p>
            </div>

            <h2>What Is in Place Today</h2>
            <p>These are things we have deliberately built and can point to:</p>
            <ul>
              <li>
                <strong>Semantic structure.</strong> Pages use real landmarks — header,
                navigation, main, footer — and headings in a meaningful order, so screen
                readers and reader modes can navigate the page structure.
              </li>
              <li>
                <strong>Labelled controls.</strong> Buttons, menus and icon-only controls
                carry accessible names rather than relying on a visual symbol alone.
              </li>
              <li>
                <strong>Visible keyboard focus.</strong> Interactive elements show a clear
                focus ring when reached by keyboard, so you can see where you are without
                a mouse.
              </li>
              <li>
                <strong>Expandable controls announce their state.</strong> Menus and
                accordions report whether they are open or closed.
              </li>
              <li>
                <strong>Decorative elements are hidden from assistive tech.</strong>{' '}
                Background glows, ornamental icons and similar are marked so they are not
                read aloud as meaningless noise.
              </li>
              <li>
                <strong>Text you can resize.</strong> Layouts use relative units and
                reflow rather than breaking when you zoom.
              </li>
              <li>
                <strong>Some reduced-motion support.</strong> Where you have asked your
                operating system to reduce motion, our scrolling ticker stops animating
                and the demo respects the setting.
              </li>
            </ul>

            <h2>Gaps We Know About</h2>
            <p>
              Listing these is the point of the page. If one of them is the thing standing
              between you and using the product, we want to hear it — it moves up the
              queue.
            </p>
            <ul>
              <li>
                <strong>Reduced motion is not honoured everywhere.</strong> Several
                marketing pages use entrance and scroll animations that currently play
                regardless of your system setting. This is the gap we consider most
                pressing.
              </li>
              <li>
                <strong>Colour contrast has not been systematically verified.</strong> We
                have not measured every text and background combination against the
                4.5:1 standard. Some lighter secondary text very likely falls short.
              </li>
              <li>
                <strong>No end-to-end screen reader testing.</strong> We have built with
                assistive technology in mind, but we have not sat down and worked through
                every flow in the product with NVDA, JAWS or VoiceOver. Until we have, we
                cannot promise those flows are clean.
              </li>
              <li>
                <strong>No independent audit.</strong> Everything above is our own
                assessment of our own work, which is exactly the kind of assessment worth
                being sceptical of.
              </li>
            </ul>

            <h2>Report a Barrier</h2>
            <p>
              If something here stopped you — a control you could not reach with a
              keyboard, text you could not read, a screen reader announcing nonsense —
              please email{' '}
              <a href="mailto:support@myteacherstoolbox.com?subject=Accessibility">
                support@myteacherstoolbox.com
              </a>{' '}
              with &ldquo;Accessibility&rdquo; in the subject.
            </p>
            <p>Anything you can tell us helps, but the most useful details are:</p>
            <ul>
              <li>What page or tool you were using</li>
              <li>What you were trying to do</li>
              <li>Your browser, and any assistive technology you use</li>
            </ul>
            <p>
              We aim to reply within two business days, and we will tell you honestly
              whether a fix is quick or whether it is going to take a while.
            </p>

            <h2>If You Need Something Now</h2>
            <p>
              If a barrier is blocking work you need to do today, say so in the email. We
              are a very small team, which is slow for some things and fast for others —
              we can often get the material you need to you directly while the underlying
              fix is still in progress.
            </p>

            <h2>How This Page Changes</h2>
            <p>
              When we close one of the gaps above, we move it from that list to the list
              of what is in place, and update the date at the top. If this page ever
              claims conformance, it will be because an independent audit said so and we
              will name the auditor.
            </p>

            <div className="not-prose my-10 rounded-xl border border-slate-200 bg-slate-50 p-6">
              <p className="text-sm text-slate-600">
                See also our{' '}
                <Link href="/student-data" className="font-medium text-blue-600 hover:text-blue-700">Student Data Policy</Link>,{' '}
                <Link href="/privacy" className="font-medium text-blue-600 hover:text-blue-700">Privacy Policy</Link> and{' '}
                <Link href="/terms" className="font-medium text-blue-600 hover:text-blue-700">Terms of Service</Link>.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
