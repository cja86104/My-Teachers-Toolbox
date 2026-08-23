import Link from 'next/link'
import { Metadata } from 'next'

const post = {
  title: 'How to Email a Parent About Behavior Without It Blowing Up',
  description:
    'A four-part structure for the email you have rewritten six times at 9pm, plus three worked examples and the four things you should never put in writing.',
  slug: 'how-to-email-parents-about-behavior',
  date: '2026-08-19T12:00:00Z',
  modified: '2026-08-19T12:00:00Z',
  category: 'Parent Communication',
  readTime: '7 min read',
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

export default function ParentBehaviorEmailPost() {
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
            <span>August 19, 2026</span>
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
          You have been staring at this email for twenty minutes. You have written it
          three times. Version one was too blunt. Version two apologised so much it did
          not say anything. Version three is somehow both.
        </p>

        <p>
          It is 9:15pm and you still have to decide whether to send it.
        </p>

        <p>
          Behavior emails are hard for a specific, fixable reason: most of them are
          written as a <em>report of a bad thing</em> when they need to be written as
          <em> an invitation to solve something together</em>. Same facts, completely
          different email.
        </p>

        <h2>Why Behavior Emails Blow Up</h2>

        <p>Three mistakes cause almost every defensive reply:</p>

        <ul>
          <li>
            <strong>Leading with the incident.</strong> The parent&apos;s first
            impression is an accusation, so they spend the rest of the email building a
            defence instead of reading it.
          </li>
          <li>
            <strong>Using labels instead of actions.</strong> &ldquo;Disruptive,&rdquo;
            &ldquo;defiant,&rdquo; &ldquo;disrespectful&rdquo; are conclusions. Parents
            argue with conclusions. Nobody argues with &ldquo;he called out eleven times
            during a fifteen-minute lesson,&rdquo; because that is just a number.
          </li>
          <li>
            <strong>Asking the parent to agree with your judgment.</strong> They were
            not there. They cannot confirm it. Ask them for what they actually have —
            information about their own child.
          </li>
        </ul>

        <h2>The Four-Part Structure</h2>

        <p>
          Every effective behavior email has the same four moves, in this order. Deviate
          from the order and it stops working.
        </p>

        <div className="not-prose my-8 bg-gray-50 rounded-xl p-6 border border-gray-200">
          <p className="mb-2"><strong>1. Something true and specific you like about the child</strong></p>
          <p className="text-gray-600 mb-4 ml-4">
            Not flattery — a real observation from this week. It proves you see their
            whole kid, not just the incident.
          </p>

          <p className="mb-2"><strong>2. The facts, with no adjectives</strong></p>
          <p className="text-gray-600 mb-4 ml-4">
            What happened, when, how often. If a video existed, it would show exactly
            what you wrote.
          </p>

          <p className="mb-2"><strong>3. What you have already tried</strong></p>
          <p className="text-gray-600 mb-4 ml-4">
            This is the part teachers skip, and it is the part that keeps a parent from
            feeling ambushed. It shows this is not the first response, it is the next one.
          </p>

          <p className="mb-2"><strong>4. One specific ask</strong></p>
          <p className="text-gray-600 ml-4">
            Not &ldquo;please talk to him.&rdquo; Something a parent can genuinely do or
            tell you.
          </p>
        </div>

        <h2>Three Worked Examples</h2>

        <h3>Calling out during instruction</h3>

        <div className="not-prose my-8 bg-blue-50 rounded-xl p-6 border border-blue-200">
          <p className="mb-4">
            Hi Ms. Rivera — Marcus has been doing genuinely strong work in math this
            week; he explained his regrouping strategy to a partner on Tuesday and got it
            exactly right.
          </p>
          <p className="mb-4">
            I wanted to check in about something separate. During whole-group lessons
            he&apos;s been calling out answers without raising his hand — about ten times
            in a fifteen-minute lesson, most days this week.
          </p>
          <p className="mb-4">
            I&apos;ve moved his seat closer to me, given him a silent signal we agreed
            on, and started calling on him first when I can. It helps for a few minutes
            and then fades.
          </p>
          <p>
            Does he do this at home when he&apos;s excited about something — jump in
            before someone finishes? I&apos;m trying to work out whether this is
            enthusiasm or something harder for him to control, and you&apos;d know better
            than I would.
          </p>
        </div>

        <p>
          Notice the last line. It asks the parent for the one thing they genuinely have
          that you do not, and it makes them a partner in diagnosis rather than a
          defendant.
        </p>

        <h3>A physical incident</h3>

        <p>
          Higher stakes, same structure — but this one has a hard rule attached:
          <strong> if anyone was hurt, call. Do not email.</strong> Email afterwards to
          document what you said on the phone.
        </p>

        <div className="not-prose my-8 bg-blue-50 rounded-xl p-6 border border-blue-200">
          <p className="mb-4">
            Hi Mr. Okafor — following up in writing on our phone call this afternoon, so
            you have it in one place.
          </p>
          <p className="mb-4">
            At 1:20 today during indoor recess, Jayden and another student were both
            reaching for the same game box. Jayden pushed him and he fell against a desk.
            He was not injured; the nurse checked him and cleared him at 1:35.
          </p>
          <p className="mb-4">
            Jayden and I talked it through afterwards. He told me he had asked for a turn
            twice and felt ignored, which I believe. He apologised on his own, without
            being asked to.
          </p>
          <p>
            The thing I&apos;d like your help with is what he can do <em>instead</em>
            when he feels ignored — if there&apos;s a phrase or strategy that works at
            home, I&apos;ll use the same one here so he&apos;s not learning two systems.
          </p>
        </div>

        <h3>Work that never gets finished</h3>

        <div className="not-prose my-8 bg-blue-50 rounded-xl p-6 border border-blue-200">
          <p className="mb-4">
            Hi Ms. Chen — Sofia&apos;s writing has real voice in it. Her personal
            narrative last week made me laugh out loud, which is not a common experience
            with second-grade drafts.
          </p>
          <p className="mb-4">
            I&apos;m reaching out because finishing is becoming a pattern. Over the last
            two weeks she&apos;s turned in four of eleven independent assignments. She
            starts well and stalls at around the ten-minute mark.
          </p>
          <p className="mb-4">
            I&apos;ve tried breaking work into smaller chunks, a checklist on her desk,
            and a timer she controls. The timer helped most, but only for a few days.
          </p>
          <p>
            Would you be open to a quick fifteen-minute call this week? I&apos;d like to
            hear whether homework looks the same at home, because if it does, we&apos;re
            probably looking at stamina rather than motivation and I&apos;d change my
            approach.
          </p>
        </div>

        {/* CTA Box */}
        <div className="not-prose my-12 bg-gradient-to-r from-blue-50 to-sky-50 rounded-xl p-8 border border-blue-200">
          <h3 className="text-xl font-bold text-gray-900 mb-2">
            Stop Rewriting the Same Email Six Times
          </h3>
          <p className="text-gray-600 mb-4">
            My Teachers Toolbox drafts parent emails in this structure from a few notes
            about what happened — warm, specific, and free of the labels that start
            arguments. It will also translate the finished email for families who read
            more comfortably in another language.
          </p>
          <Link
            href="/signup"
            className="inline-block bg-blue-500 text-white font-semibold px-6 py-3 rounded-lg hover:bg-blue-600"
          >
            Try Free for 14 Days →
          </Link>
        </div>

        <h2>Four Things to Never Put in Writing</h2>

        <ul>
          <li>
            <strong>Another child&apos;s name.</strong> Ever. &ldquo;Another
            student&rdquo; covers it, and naming a classmate creates a records problem
            you do not want.
          </li>
          <li>
            <strong>A diagnosis, or a hint of one.</strong> Not &ldquo;I think he may
            have ADHD,&rdquo; not &ldquo;have you considered getting him evaluated.&rdquo;
            Describe behavior and let the referral process do its job.
          </li>
          <li>
            <strong>Anything you would not want read aloud at a meeting.</strong> Assume
            every email will be forwarded to your principal, because some of them will be.
          </li>
          <li>
            <strong>Frustration.</strong> If you can feel it in your chest, the parent
            will feel it in the email. Write the angry version, save it as a draft, send
            nothing until morning.
          </li>
        </ul>

        <h2>Timing Rules That Save You</h2>

        <ul>
          <li><strong>Within 24 hours.</strong> A parent who hears about Monday on Friday is upset about Friday, not Monday.</li>
          <li><strong>Never after 9pm.</strong> Late-night emails read as urgent and alarming even when the content is mild. Schedule it for 7am.</li>
          <li><strong>Never the same hour it happened.</strong> You need the gap. Everyone needs the gap.</li>
          <li><strong>Call instead if it is the third email.</strong> Three written exchanges about the same issue means the format is wrong, not the message.</li>
        </ul>

        <h2>The Point</h2>

        <p>
          The goal of a behavior email is not to make a record, or to be right, or to get
          the parent to punish the child at home. It is to end with the parent on the
          same side of the table as you, with one more piece of information than you had
          before.
        </p>

        <p>
          If your draft would achieve that, send it. If it would not, the four-part
          structure will tell you which part is missing — and it is almost always part
          three.
        </p>

        <h2>More Parent Communication Resources</h2>

        <ul>
          <li><Link href="/blog/parent-teacher-conference-prep-checklist">Parent-Teacher Conference Prep in 20 Minutes</Link></li>
          <li><Link href="/blog/classroom-management-strategies-elementary">Classroom Management Strategies That Actually Work for Elementary</Link></li>
          <li><Link href="/blog/first-two-weeks-of-school-checklist-elementary">The First Two Weeks: A K–5 Setup Checklist</Link></li>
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
