import Link from 'next/link'
import { Metadata } from 'next'

const post = {
  title: 'The First Two Weeks: A K–5 Setup Checklist You Can Actually Finish',
  description:
    'Most back-to-school checklists have 80 items and make you feel worse. This one has the things that actually matter in the first ten days, in the order you need them.',
  slug: 'first-two-weeks-of-school-checklist-elementary',
  date: '2026-08-20T12:00:00Z',
  modified: '2026-08-20T12:00:00Z',
  category: 'Classroom Management',
  readTime: '8 min read',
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

export default function FirstTwoWeeksPost() {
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
            <span>August 20, 2026</span>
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
          Every August, the same thing happens. You find a back-to-school checklist
          with eighty-something items on it, you read about six of them, and you close
          the tab feeling further behind than when you opened it.
        </p>

        <p>
          Here is the thing nobody puts at the top of those lists: <strong>you will not
          finish setting up your classroom before the kids arrive, and it does not
          matter.</strong> The bulletin board can be blank on Day 1. What cannot be
          blank is what happens when a child needs the bathroom, when the fire alarm
          goes off, and when someone finishes early.
        </p>

        <p>
          This checklist is short on purpose. It covers the first ten days, in the
          order the days actually happen.
        </p>

        <h2>The One Rule for the First Two Weeks</h2>

        <p>
          <strong>Routines before content.</strong> Every minute you spend in Week 1
          teaching how the pencil sharpener works buys you back an hour in October.
        </p>

        <p>
          Veteran teachers know this and new teachers usually do not, because the
          curriculum map says you should be on Unit 1 Lesson 3 by Day 3. Be behind.
          Nobody has ever finished the year strong because they started the pacing
          guide on time — but plenty of Octobers have fallen apart because Week 1
          skipped procedures.
        </p>

        <h2>Before Day 1: The Five Documents</h2>

        <p>
          Not decorations. Not laminating. These five pieces of paper, because every
          one of them prevents a specific bad morning:
        </p>

        <ul>
          <li>
            <strong>A class snapshot.</strong> One page: names, any accommodations,
            anyone with a health plan, anyone who has a hard time with transitions.
            This is the page you hand a sub, a specialist, or the person covering your
            room in an emergency.
          </li>
          <li>
            <strong>Allergy and medical cards.</strong> Separate from the snapshot,
            because these need to travel — to the cafeteria, on the field trip, to the
            sub. Do not rely on remembering.
          </li>
          <li>
            <strong>A dismissal chart.</strong> Bus, car, walker, aftercare. Day 1
            dismissal is the single most stressful fifteen minutes of the year and the
            one you cannot improvise.
          </li>
          <li>
            <strong>Emergency procedures, posted.</strong> Fire, lockdown, weather.
            Posted where a stranger standing in your room could find them.
          </li>
          <li>
            <strong>A first-week supply list.</strong> What you actually need in the
            room by Monday, not the aspirational Pinterest version.
          </li>
        </ul>

        <p>
          If you have those five, you can teach on Monday. Everything else is
          decoration and can happen in September.
        </p>

        <h2>Week 1, Day by Day</h2>

        <h3>Day 1: Names, bathroom, lunch, dismissal</h3>
        <p>
          That is the whole list. Learn names — really learn them, use them constantly.
          Teach the bathroom procedure and practice it. Walk the lunch route. Practice
          dismissal <em>before</em> dismissal, in the room, out loud. Any academic work
          today is a diagnostic, not instruction.
        </p>

        <h3>Day 2: Transitions</h3>
        <p>
          Line up. Come to the carpet. Return to desks. Get materials out. Put materials
          away. Practice each one until it is boring, then practice once more. A class
          that transitions in twenty seconds instead of three minutes gives you back
          roughly forty hours of instruction over the year.
        </p>

        <h3>Day 3: What to do when you are stuck</h3>
        <p>
          Teach the &ldquo;ask three before me&rdquo; rule, or whatever your version is.
          Teach what a finished-early student does. Teach how to get your attention
          without shouting. Day 3 is when kids start testing what happens when they need
          something — decide now, not in the moment.
        </p>

        <h3>Day 4: Independent work stamina</h3>
        <p>
          Start with five minutes of genuine independent work. Time it. Build from there.
          You are not measuring the work; you are measuring how long the room can hold
          quiet, and you need that number before you can plan small groups.
        </p>

        <h3>Day 5: Rehearse the mess</h3>
        <p>
          Practice a fire drill. Practice what happens if you have to step into the
          hallway. Practice a substitute morning. Kids are dramatically better in a real
          emergency if they have rehearsed the fake one.
        </p>

        {/* CTA Box */}
        <div className="not-prose my-12 bg-gradient-to-r from-blue-50 to-sky-50 rounded-xl p-8 border border-blue-200">
          <h3 className="text-xl font-bold text-gray-900 mb-2">
            Build the Five Documents in One Sitting
          </h3>
          <p className="text-gray-600 mb-4">
            My Teachers Toolbox generates class snapshots, allergy cards, supply lists,
            and a day-at-a-glance sheet from what you already know about your class —
            so the paperwork that protects your first two weeks takes an evening, not a
            weekend.
          </p>
          <Link
            href="/signup"
            className="inline-block bg-blue-500 text-white font-semibold px-6 py-3 rounded-lg hover:bg-blue-600"
          >
            Try Free for 14 Days →
          </Link>
        </div>

        <h2>Week 2: Hand It Over</h2>

        <p>
          Week 2 is where most classrooms quietly go wrong. The routines worked in Week
          1, so the teacher relaxes and starts running the room themselves again —
          passing out papers, reminding, prompting, managing.
        </p>

        <p>Week 2 has one job: <strong>give the routines to the kids.</strong></p>

        <ul>
          <li><strong>Day 6–7:</strong> Assign classroom jobs. Real ones, with real consequences if undone.</li>
          <li><strong>Day 8:</strong> Stop narrating transitions. Give the signal and wait. Do not rescue.</li>
          <li><strong>Day 9:</strong> Run a full normal day with your real schedule, including specials and small groups.</li>
          <li><strong>Day 10:</strong> Re-teach the two procedures that are already slipping. There will be exactly two, and you will know which.</li>
        </ul>

        <p>
          By the end of Day 10 the measure is simple: if you left the room for ninety
          seconds, would anything change? If yes, spend Week 3 on that instead of
          content. It is still cheaper than fixing it in November.
        </p>

        <h2>What to Skip</h2>

        <p>Genuinely, actively skip these in the first two weeks:</p>

        <ul>
          <li><strong>Elaborate bulletin boards.</strong> Put student work up in Week 3. It looks better and takes less time.</li>
          <li><strong>Laminating anything.</strong> You do not yet know what you will keep.</li>
          <li><strong>A themed classroom transformation.</strong> Nobody has ever cried in October because their room lacked a theme.</li>
          <li><strong>Getting through Unit 1 on schedule.</strong> Covered above. Be behind.</li>
          <li><strong>A perfect seating chart.</strong> You are going to change it in ten days regardless. Sit them alphabetically and learn names faster.</li>
        </ul>

        <h2>The Honest Version</h2>

        <p>
          Two weeks in, the room will not look like the one you pictured in July. The
          calendar will say you are behind. Somebody will still not know which bus they
          ride.
        </p>

        <p>
          That is a normal, well-run start. The classrooms that hum in February are not
          the ones that had the best bulletin boards in August — they are the ones where
          a child who needed a pencil in Week 2 knew exactly what to do about it.
        </p>

        <h2>More Back-to-School Resources</h2>

        <p>If this was useful, these are the natural next reads:</p>

        <ul>
          <li><Link href="/blog/classroom-management-strategies-elementary">Classroom Management Strategies That Actually Work for Elementary</Link></li>
          <li><Link href="/blog/how-to-write-sub-plans-fast">How to Write Sub Plans in 15 Minutes</Link></li>
          <li><Link href="/blog/how-to-email-parents-about-behavior">How to Email a Parent About Behavior Without It Blowing Up</Link></li>
          <li><Link href="/blog/free-weekly-lesson-plan-template-elementary">Free Weekly Lesson Plan Template for Elementary Teachers</Link></li>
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
