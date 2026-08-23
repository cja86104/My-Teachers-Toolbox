import Link from 'next/link'
import { Metadata } from 'next'

const post = {
  title: 'Parent-Teacher Conference Prep in 20 Minutes',
  description:
    'A batch method for prepping a whole class of conferences in one sitting, a one-page card for each child, and a 15-minute script that keeps you on time.',
  slug: 'parent-teacher-conference-prep-checklist',
  date: '2026-08-18T12:00:00Z',
  modified: '2026-08-18T12:00:00Z',
  category: 'Parent Communication',
  readTime: '6 min read',
}

export const metadata: Metadata = {
  title: `${post.title} | My Teachers Toolbox`,
  description: post.description,
  openGraph: {
    title: post.title,
    description: post.description,
    type: 'article',
    publishedTime: post.date,
    modifiedTime: post.modified,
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

export default function ConferencePrepPost() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    dateModified: post.modified,
    author: {
      '@type': 'Organization',
      name: 'My Teachers Toolbox',
      url: 'https://myteacherstoolbox.com',
    },
    publisher: {
      '@type': 'Organization',
      name: 'My Teachers Toolbox',
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `https://myteacherstoolbox.com/blog/${post.slug}`,
    },
  }

  // Matches the visible Blog › {category} breadcrumb nav below, but points
  // the second item at this actual post URL (not the category label, which
  // isn't a real route) so the structured data stays a valid, navigable path.
  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Blog',
        item: 'https://myteacherstoolbox.com/blog',
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: post.title,
        item: `https://myteacherstoolbox.com/blog/${post.slug}`,
      },
    ],
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <article className="prose prose-lg max-w-none">
        {/* Breadcrumb */}
        <nav className="text-sm text-gray-500 mb-8 not-prose">
          <Link href="/blog" className="hover:text-blue-600">Blog</Link>
          <span className="mx-2">›</span>
          <span>{post.category}</span>
        </nav>

        {/* Header */}
        <header className="mb-8 not-prose">
          <div className="flex items-center gap-3 text-sm text-gray-500 mb-4">
            <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded">
              {post.category}
            </span>
            <span>August 18, 2026</span>
            <span>·</span>
            <span>{post.readTime}</span>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            {post.title}
          </h1>
          <p className="text-xl text-gray-600">
            {post.description}
          </p>
        </header>

        {/* Content */}
        <p>
          Twenty-four conferences. Two evenings. Fifteen minutes each, back to back, with
          a parent already waiting in the hallway while you are still finishing the one
          in front of you.
        </p>

        <p>
          Most teachers prep for this by pulling every piece of data they have on every
          child — running records, math assessments, work samples, behavior notes — and
          then discovering at 6:40pm that they cannot find any of it while a parent
          watches them shuffle paper.
        </p>

        <p>
          The fix is not more prep. It is prepping a different thing.
        </p>

        <h2>Prep the Message, Not the Evidence</h2>

        <p>
          Here is what actually happens in a fifteen-minute conference: you say roughly
          three things, the parent asks roughly two questions, and everyone agrees on one
          next step. That is the entire event.
        </p>

        <p>
          So the prep is not &ldquo;gather everything about this child.&rdquo; It is
          <strong> decide the three things</strong>, and have one piece of evidence ready
          for each. Evidence you do not show is prep you wasted.
        </p>

        <h2>The One-Page Conference Card</h2>

        <p>
          One page per child. Nothing on the back. You should be able to read it in eight
          seconds while the parent sits down.
        </p>

        <div className="not-prose my-8 bg-gray-50 rounded-xl p-6 border border-gray-200">
          <h4 className="font-bold text-lg mb-4">Conference Card — [Student]</h4>

          <p className="mb-2"><strong>The strength (say this first):</strong></p>
          <p className="text-gray-600 mb-4 ml-4">
            One specific thing this child does well, with an example from the last two
            weeks. Not &ldquo;a joy to have.&rdquo;
          </p>

          <p className="mb-2"><strong>Where they are (say this second):</strong></p>
          <p className="text-gray-600 mb-4 ml-4">
            Reading level, math fluency, whatever your grade reports. One number or band,
            plus what it means in plain language.
          </p>

          <p className="mb-2"><strong>The one growth area (say this third):</strong></p>
          <p className="text-gray-600 mb-4 ml-4">
            One. Not four. Parents cannot act on four, and four sounds like a list of
            complaints.
          </p>

          <p className="mb-2"><strong>The ask:</strong></p>
          <p className="text-gray-600 mb-4 ml-4">
            The single thing you want them to do at home, stated concretely enough to
            actually happen on a Tuesday night.
          </p>

          <p className="mb-2"><strong>Evidence on the table:</strong></p>
          <p className="text-gray-600 ml-4">
            Two work samples, maximum. One that shows the strength, one that shows the
            growth area.
          </p>
        </div>

        <h2>Batch It — Do Not Go Child by Child</h2>

        <p>
          This is the twenty-minute part, and it only works if you resist doing one
          complete card at a time. Go across the whole class, one row at a time:
        </p>

        <ul>
          <li><strong>Minutes 1–5:</strong> Write the strength for every child. All of them, in one pass. You are already in that headspace, so it flows.</li>
          <li><strong>Minutes 6–10:</strong> Fill in where each child is academically, straight off your gradebook or assessment sheet. Pure transcription, no thinking.</li>
          <li><strong>Minutes 11–16:</strong> One growth area each. Doing these consecutively makes you notice class-wide patterns you would otherwise miss.</li>
          <li><strong>Minutes 17–20:</strong> The ask. Most will fall into four or five categories — read nightly, practice facts, check the folder, build stamina — so this goes fast.</li>
        </ul>

        <p>
          Then pull work samples in one trip through the folders. Twenty minutes, whole
          class, done.
        </p>

        {/* CTA Box */}
        <div className="not-prose my-12 bg-gradient-to-r from-blue-50 to-sky-50 rounded-xl p-8 border border-blue-200">
          <h3 className="text-xl font-bold text-gray-900 mb-2">
            Generate the Whole Conference Kit
          </h3>
          <p className="text-gray-600 mb-4">
            My Teachers Toolbox builds conference prep sheets from your notes on each
            child — strength, growth area, and a concrete ask, in language parents
            actually use. It will translate them too, so a family that reads more
            comfortably in another language gets the same page you do.
          </p>
          <Link
            href="/signup"
            className="inline-block bg-blue-500 text-white font-semibold px-6 py-3 rounded-lg hover:bg-blue-600"
          >
            Try Free for 14 Days →
          </Link>
        </div>

        <h2>The 15-Minute Script</h2>

        <p>Four blocks. Watch the clock at each transition.</p>

        <ul>
          <li><strong>0:00–2:00 — Open warm and specific.</strong> The strength, with the example. This sets whether the next thirteen minutes are collaborative or defensive.</li>
          <li><strong>2:00–6:00 — Where they are.</strong> Show the work sample. Let the parent hold it; people listen better with something in their hands.</li>
          <li><strong>6:00–10:00 — The growth area and the ask.</strong> Say the ask out loud, then stop talking. The silence is where the parent tells you what is realistic at home.</li>
          <li><strong>10:00–15:00 — Their turn.</strong> &ldquo;What are you seeing at home?&rdquo; This is the most valuable block and the one most likely to get squeezed. Protect it.</li>
        </ul>

        <p>
          If you are at minute twelve and still talking, you have not left room for the
          part that actually changes anything.
        </p>

        <h2>The Hard Ones</h2>

        <h3>The parent who disagrees with your assessment</h3>
        <p>
          Do not defend the number. Go to the work sample: &ldquo;Let me show you what
          I&apos;m seeing — tell me if this looks like what you see at home.&rdquo; You
          are inviting them to look at the same evidence rather than to accept your
          verdict. Half the time they add context that genuinely changes your read.
        </p>

        <h3>The parent who needs forty minutes</h3>
        <p>
          Say it at minute thirteen, before they run over: &ldquo;This deserves more time
          than we have tonight. Can I call you Thursday?&rdquo; Naming it early is kind.
          Cutting them off at minute sixteen is not.
        </p>

        <h3>The no-show</h3>
        <p>
          Send the card home. Not a note saying they missed it — the actual card, with a
          line offering a phone call. The families who miss conferences are frequently the
          ones who most need the information, and a missed slot should not cost them it.
        </p>

        <h3>The family who needs an interpreter</h3>
        <p>
          Arrange it in advance through your school, and send the written card home ahead
          of the meeting in the family&apos;s language so they arrive already knowing what
          you will say. A conference where someone is decoding in real time is not
          fifteen minutes of conversation — it is seven.
        </p>

        <h2>On the Table Before the First Parent Arrives</h2>

        <ul>
          <li>Cards in schedule order, face down, so you are never hunting.</li>
          <li>Work samples clipped to their card. Not in a folder somewhere.</li>
          <li>A visible clock, positioned so you can see it without looking at your wrist.</li>
          <li>A notepad for follow-ups you promise. You will promise several and remember none.</li>
          <li>Tissues. Every conference season needs them at least once.</li>
          <li>Adult-sized chairs, if you can borrow them. Small chairs make a hard conversation harder.</li>
        </ul>

        <h2>The Point</h2>

        <p>
          A good conference is not a data transfer. It is fifteen minutes that end with a
          parent knowing one true good thing about their child, one thing to work on, and
          the clear sense that the person across the table likes their kid.
        </p>

        <p>
          Everything else is paperwork, and paperwork can be batched.
        </p>

        <h2>More Parent Communication Resources</h2>

        <ul>
          <li><Link href="/blog/how-to-email-parents-about-behavior">How to Email a Parent About Behavior Without It Blowing Up</Link></li>
          <li><Link href="/blog/first-two-weeks-of-school-checklist-elementary">The First Two Weeks: A K–5 Setup Checklist</Link></li>
          <li><Link href="/blog/classroom-management-strategies-elementary">Classroom Management Strategies That Actually Work for Elementary</Link></li>
        </ul>

        {/* Author */}
        <div className="not-prose mt-12 pt-8 border-t">
          <p className="text-sm text-gray-500">
            Written by the team at My Teachers Toolbox — built by teachers, for teachers.
          </p>
        </div>
      </article>
    </>
  )
}
