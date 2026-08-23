import Link from 'next/link'
import { Metadata } from 'next'

const post = {
  title: 'What to Do When a Lesson Falls Apart Halfway Through',
  description:
    'A 30-second diagnosis for why a lesson is dying, three fixes that work in the moment, and the rule for what to cut when you are out of time.',
  slug: 'what-to-do-when-a-lesson-falls-apart',
  date: '2026-08-17T12:00:00Z',
  modified: '2026-08-17T12:00:00Z',
  category: 'Time Savers',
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

export default function LessonFallsApartPost() {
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
            <span>August 17, 2026</span>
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
          You are twelve minutes into a forty-five minute lesson. You have explained the
          thing twice. The faces looking back at you are politely blank, three kids have
          quietly given up, and one has started an unrelated conversation.
        </p>

        <p>
          You have about ninety seconds to decide what to do, and the instinct — explain
          it a third time, louder and slower — is almost always the wrong one.
        </p>

        <h2>The 30-Second Diagnosis</h2>

        <p>
          A lesson dies mid-flight for one of exactly three reasons. Working out which
          one takes half a minute and determines everything that follows.
        </p>

        <p>
          Ask the room a question you are certain they could answer if the lesson were
          landing. Not the hard one — the one from two steps back. Then watch:
        </p>

        <ul>
          <li>
            <strong>Almost nobody can answer it →</strong> you are missing a prerequisite.
            They cannot access today&apos;s content because something underneath it is not
            there.
          </li>
          <li>
            <strong>They can answer it, slowly, with effort →</strong> your pace is wrong.
            The content is reachable; you moved faster than they could consolidate.
          </li>
          <li>
            <strong>They can answer it instantly but are not with you →</strong> you have
            lost the room. This is not an academic problem and no amount of re-explaining
            will fix it.
          </li>
        </ul>

        <p>Three different problems. Three different responses.</p>

        <h2>If You Are Missing a Prerequisite</h2>

        <p>
          Stop teaching today&apos;s objective. Genuinely stop — pushing forward from here
          produces a lesson nobody can access and a class that learns the subject is
          confusing.
        </p>

        <p>Instead, drop back one step and make it concrete:</p>

        <ul>
          <li>Go to materials. Blocks, counters, a number line, a drawing. Whatever makes the missing idea physical.</li>
          <li>Work one problem together, out loud, with them narrating and you writing.</li>
          <li>Do a second one where they narrate and you deliberately make a small mistake for them to catch.</li>
          <li>End there. Today&apos;s objective moves to tomorrow.</li>
        </ul>

        <p>
          You will feel like you wasted the period. You did the opposite — you found the
          hole before it cost you the whole unit.
        </p>

        <h2>If Your Pace Is Wrong</h2>

        <p>
          Do not restart the lesson. Change who is doing the work.
        </p>

        <ul>
          <li><strong>Turn and talk, sixty seconds.</strong> &ldquo;Explain to your partner what we just did.&rdquo; This alone rescues more lessons than any other single move.</li>
          <li><strong>Then have two pairs report.</strong> You will hear precisely where the misunderstanding sits, in their words.</li>
          <li><strong>Re-teach only that piece.</strong> Not the whole lesson. The one step.</li>
          <li><strong>Cut your examples in half.</strong> If you planned six practice problems, do three well.</li>
        </ul>

        <p>
          A slow lesson that lands beats a complete lesson that does not. Nobody has ever
          been rescued in May by a lesson that was technically covered in October.
        </p>

        <h2>If You Have Lost the Room</h2>

        <p>
          This one is not fixed with content, and trying to fix it with content makes it
          worse. Change state first:
        </p>

        <ul>
          <li><strong>Everybody stand up.</strong> Thirty seconds. Stretch, shake out, sit back down. It is not a gimmick — it resets attention physically.</li>
          <li><strong>Change the medium.</strong> If you were talking, they write. If they were writing, they talk. If it was abstract, make it a drawing.</li>
          <li><strong>Name it honestly.</strong> &ldquo;This is not landing. Let&apos;s do it a different way.&rdquo; Kids respect this enormously and it costs you nothing.</li>
          <li><strong>Check the clock and the calendar.</strong> Last period on a Friday, the day before a break, ten minutes after a fire drill — sometimes the room is not the problem and the schedule is.</li>
        </ul>

        {/* CTA Box */}
        <div className="not-prose my-12 bg-gradient-to-r from-blue-50 to-sky-50 rounded-xl p-8 border border-blue-200">
          <h3 className="text-xl font-bold text-gray-900 mb-2">
            When You Are Behind and Have to Cut
          </h3>
          <p className="text-gray-600 mb-4">
            My Teachers Toolbox has a planning triage tool that takes the unit you are
            behind on and tells you what to keep, what to compress, and what to drop —
            with the reasoning, so you can disagree with it. It will also generate a
            re-teach activity for the step that did not land.
          </p>
          <Link
            href="/signup"
            className="inline-block bg-blue-500 text-white font-semibold px-6 py-3 rounded-lg hover:bg-blue-600"
          >
            Try Free for 14 Days →
          </Link>
        </div>

        <h2>The Rule for What to Cut</h2>

        <p>
          A dead lesson costs you a day, and by November those days have compounded into
          being genuinely behind. At that point most teachers sprint — covering more
          content faster, which is how you get four more dead lessons.
        </p>

        <p>Cut instead. The rule for deciding what:</p>

        <ul>
          <li><strong>Keep what the next unit depends on.</strong> If Unit 4 collapses without it, it is not optional.</li>
          <li><strong>Keep what is hard to relearn alone.</strong> Conceptual foundations stay. Facts a motivated kid could look up can go.</li>
          <li><strong>Compress the practice, not the teaching.</strong> Six worksheets become two. The explanation stays whole.</li>
          <li><strong>Drop the enrichment first,</strong> however much you love it. It is called enrichment because the structure survives without it.</li>
        </ul>

        <h2>Keep Three Things in Your Back Pocket</h2>

        <p>
          Every teacher should have three activities that need zero prep, work at any
          point in any unit, and can absorb twenty minutes at no notice. Not busywork —
          real work you would be happy to be observed teaching.
        </p>

        <ul>
          <li><strong>A discussion prompt</strong> tied to your current unit that has no single right answer.</li>
          <li><strong>A partner review game</strong> using whatever is already on the wall.</li>
          <li><strong>A written reflection</strong> — &ldquo;explain today&apos;s idea to a third grader&rdquo; is worth more than it looks, and it tells you exactly who has it.</li>
        </ul>

        <p>
          Write them on an index card and tape it inside a cupboard. The whole point is
          that you do not have to think of one while twenty-five children watch you think.
        </p>

        <h2>The Two-Minute Note Afterwards</h2>

        <p>
          Before you leave the room, write down three things: which of the three problems
          it was, what you changed, and whether it worked.
        </p>

        <p>
          Two minutes. Do it for a term and you will have something more useful than any
          professional development day — a record of how <em>your</em> lessons fail, in
          your room, with these kids. Almost everyone discovers the same pattern shows up
          again and again, and that it is fixable at the planning stage once you can see
          it.
        </p>

        <h2>The Point</h2>

        <p>
          A lesson falling apart is information, not failure. The teacher who notices at
          minute twelve and changes course is doing the job better than the one who
          delivers all forty-five minutes to a room that stopped following at minute ten.
        </p>

        <p>
          Diagnose, adjust, cut what you must, and write the note. Then go home.
        </p>

        <h2>More Time-Saving Resources</h2>

        <ul>
          <li><Link href="/blog/free-weekly-lesson-plan-template-elementary">Free Weekly Lesson Plan Template for Elementary Teachers</Link></li>
          <li><Link href="/blog/how-to-write-sub-plans-fast">How to Write Sub Plans in 15 Minutes</Link></li>
          <li><Link href="/blog/indoor-recess-ideas-no-prep">25 Indoor Recess Ideas That Require Zero Prep</Link></li>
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
