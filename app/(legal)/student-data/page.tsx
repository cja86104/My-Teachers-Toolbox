import { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft, ShieldCheck } from 'lucide-react'

export const metadata: Metadata = {
  title: 'Student Data Policy | My Teachers Toolbox',
  description:
    'Exactly what happens to student information you enter into My Teachers Toolbox: what we store, who processes it, what we never do with it, and how to get it out or delete it.',
  openGraph: {
    title: 'Student Data Policy | My Teachers Toolbox',
    description:
      'What happens to student information you enter into My Teachers Toolbox — in plain language, without the legal fog.',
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

export default function StudentDataPolicyPage() {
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
              <ShieldCheck className="h-5 w-5 text-blue-700" />
            </div>
            <h1 className="text-4xl font-bold text-slate-900">Student Data Policy</h1>
          </div>
          <p className="text-slate-500 mb-8">Last updated: August 22, 2026</p>

          <div className="prose prose-slate max-w-none">
            <p className="lead">
              You are a teacher deciding whether to type a child&apos;s name into
              someone else&apos;s software. That deserves a straight answer, not a
              scavenger hunt through a privacy policy. This page is the straight answer.
            </p>

            <div className="not-prose my-8 rounded-xl border border-blue-200 bg-blue-50 p-6">
              <h2 className="mb-3 text-lg font-bold text-slate-900">The short version</h2>
              <ul className="space-y-2 text-slate-700">
                <li>• We never sell student data. Not to anyone, not ever.</li>
                <li>• We never use student data for advertising or marketing.</li>
                <li>• We never train AI models on your students&apos; information.</li>
                <li>• You can export everything you have entered, at any time.</li>
                <li>• You can delete your account and we remove it within 30 days.</li>
                <li>• You decide what goes in. The Service works without student names.</li>
              </ul>
            </div>

            <h2>1. You Are Always in Control of What Goes In</h2>
            <p>
              Every student field in My Teachers Toolbox is optional. You can plan
              lessons, build newsletters, generate sub plans, search standards and use
              the entire Emergency Toolkit without entering a single student&apos;s name.
            </p>
            <p>
              Where student information helps — a behavior plan, a conference kit, a
              class snapshot for a substitute — you decide how much detail to give.
              Initials work. &ldquo;Student A&rdquo; works. Our recommendation is simple:
              <strong> enter the least you need for the tool to be useful to you.</strong>
            </p>

            <h2>2. What We Store</h2>
            <p>
              When you choose to enter it, we store student names, notes, goals, and
              similar classroom information you type into the Service, along with the
              documents you generate from it. It is stored in our database with
              row-level access rules so it is reachable by your account, and by
              teammates only where you have explicitly shared something with them.
            </p>
            <p>Data is encrypted in transit (HTTPS/TLS) and at rest.</p>

            <h2>3. Who Processes It</h2>
            <p>
              We use third-party infrastructure and AI providers to run the Service.
              Here is the complete list of who can process information you enter, and
              what for:
            </p>
            <ul>
              <li><strong>Supabase</strong> — database hosting and authentication.</li>
              <li><strong>Vercel</strong> — application hosting.</li>
              <li><strong>Stripe</strong> — payment processing. Stripe never receives classroom or student data.</li>
              <li><strong>OpenRouter</strong> — routes our AI text generation requests to the model providers below.</li>
              <li><strong>DeepSeek</strong> — the default model behind lesson plans, newsletters, emails and Emergency Toolkit documents.</li>
              <li><strong>Perplexity</strong> — used only for standards search and alignment.</li>
              <li><strong>Groq</strong> — voice transcription, only when you use a voice feature.</li>
              <li><strong>OpenAI</strong> — text embeddings only, used to make your own saved material searchable.</li>
              <li><strong>Google</strong> — only if you connect Google Drive. See below.</li>
            </ul>
            <p>
              These providers are bound by contractual obligations to keep information
              confidential and to use it only to provide the service we have asked them
              for.
            </p>

            <h3>Google Drive — only if you connect it</h3>
            <p>
              Connecting Google Drive is optional and off by default. If you do
              connect it, a document is sent to Google only at the moment you
              click <strong>Save to Google Drive</strong> on that specific
              document, so that Google can create it as an editable Google Doc
              in your own Drive.
            </p>
            <p>
              We request one narrow permission: the ability to create and manage{' '}
              <em>files this app creates</em>. We cannot see, open or list
              anything else in your Drive — not files you made yourself, not
              folders shared with you by colleagues. We never read files back,
              and connecting does not send your student records anywhere.
            </p>
            <p>
              You can disconnect at any time from Settings → Privacy &amp;
              Security. That revokes our access with Google as well as deleting
              it here, so it also disappears from your own Google account
              permissions page. Documents you already saved stay in your Drive —
              they are yours.
            </p>

            <h2>4. What Reaches an AI Provider</h2>
            <p>
              This is the question teachers ask most, so we want to be precise about it.
            </p>
            <p>
              When you use an AI feature, the text you supply for that request is sent to
              the provider handling it. We do not attach your student roster, your saved
              student records, or any other stored data to that request — only what that
              specific tool needs.
            </p>
            <p>
              <strong>That means a student&apos;s name reaches an AI provider only if you
              type it into the box for that request.</strong> If you write &ldquo;a
              student in my class&rdquo; instead of a name, no name leaves our system.
              Most Emergency Toolkit tools work exactly as well either way, and we
              suggest using them that way as a habit.
            </p>
            <p>
              We do not use your content, or your students&apos; information, to train
              any AI model.
            </p>

            <h2>5. What We Never Do</h2>
            <ul>
              <li>We do not sell student data, or any other data, to anyone.</li>
              <li>We do not use student data for advertising, marketing, or profiling.</li>
              <li>We do not train models on your students&apos; information.</li>
              <li>We do not share student information with other teachers unless you deliberately share it.</li>
              <li>We do not allow students to create accounts. This is a tool for adult educators.</li>
            </ul>

            <h2>6. FERPA and Your Responsibilities</h2>
            <p>
              Where you use My Teachers Toolbox to hold student information, we act as a
              <strong> &ldquo;school official&rdquo; with a &ldquo;legitimate educational
              interest&rdquo;</strong> under FERPA, processing that information only as
              directed by you.
            </p>
            <p>
              Because the relationship with families is yours and not ours, some
              responsibilities stay with you and your school:
            </p>
            <ul>
              <li>Obtaining any consent your district or state requires before entering student data.</li>
              <li>Entering only what is necessary for the educational purpose at hand.</li>
              <li>Complying with FERPA and any applicable state student-privacy laws.</li>
              <li>Following your district&apos;s own rules about approved software — some districts require review before any tool holds student information.</li>
            </ul>
            <p>
              If your district needs a review, a data-processing agreement, or a
              completed vendor questionnaire, email{' '}
              <a href="mailto:support@myteacherstoolbox.com">support@myteacherstoolbox.com</a>{' '}
              and we will work through it with them directly.
            </p>

            <h2>7. Children Under 13</h2>
            <p>
              The Service is built for adult educators and is not intended for use by
              children. Students should not create accounts or use the Service directly.
            </p>
            <p>
              If you are a parent or guardian and believe a child has provided us with
              personal information, contact{' '}
              <a href="mailto:support@myteacherstoolbox.com">support@myteacherstoolbox.com</a>{' '}
              and we will delete it.
            </p>

            <h2>8. Getting Your Data Out</h2>
            <p>
              Everything you create is exportable. Lesson plans, documents and student
              information can be exported from Settings at any time, on any plan,
              including during a free trial. Your material is yours — if you leave, it
              leaves with you.
            </p>

            <h2>9. Deletion</h2>
            <p>
              You can delete individual student records at any time from within the
              Service, and they are removed immediately.
            </p>
            <p>
              If you delete your account, we delete your personal information within 30
              days, except anything we are required to retain for legal or legitimate
              business purposes — billing records, for example, which contain no
              classroom data.
            </p>
            <p>
              At the end of a school year, deleting a class removes those records. We
              recommend doing it as part of your end-of-year routine rather than leaving
              old rosters in place.
            </p>

            <h2>10. If Something Goes Wrong</h2>
            <p>
              If we become aware of a breach affecting your data, we will notify affected
              users and comply with the notification requirements that apply to us. If
              you think you have found a security problem, tell us at{' '}
              <a href="mailto:support@myteacherstoolbox.com">support@myteacherstoolbox.com</a>{' '}
              — we would much rather hear it from you than not hear it.
            </p>
            <p>
              No system is perfectly secure, and we will not claim otherwise. What we can
              promise is that we take it seriously and that we will tell you the truth
              about it.
            </p>

            <h2>11. Questions</h2>
            <p>
              A real person reads this address:{' '}
              <a href="mailto:support@myteacherstoolbox.com">support@myteacherstoolbox.com</a>.
              If something on this page is unclear, that is a fault in the page and we
              want to know.
            </p>

            <div className="not-prose my-10 rounded-xl border border-slate-200 bg-slate-50 p-6">
              <p className="text-sm text-slate-600">
                This page explains our practices around student information specifically.
                It sits alongside — and does not replace — our{' '}
                <Link href="/privacy" className="font-medium text-blue-600 hover:text-blue-700">Privacy Policy</Link>{' '}
                and{' '}
                <Link href="/terms" className="font-medium text-blue-600 hover:text-blue-700">Terms of Service</Link>,
                which cover the full legal terms of using the Service.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
