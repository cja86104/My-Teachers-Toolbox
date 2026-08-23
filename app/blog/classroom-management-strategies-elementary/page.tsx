import Link from 'next/link'
import { Metadata } from 'next'

const post = {
  title: 'Classroom Management Strategies That Actually Work for Elementary',
  description: 'Proven classroom management techniques from veteran elementary teachers. Includes scripts for common situations and what to do when nothing works.',
  slug: 'classroom-management-strategies-elementary',
  date: '2026-01-23T12:00:00Z',
  modified: '2026-01-23T12:00:00Z',
  category: 'Classroom Management',
  readTime: '10 min read',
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

export default function ClassroomManagementPost() {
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
            <span>January 23, 2026</span>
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
          Let's be honest: most classroom management advice sounds great in 
          professional development but falls apart by Tuesday with real kids.
        </p>

        <p>
          "Build relationships!" Sure, but what do you do when Marcus is throwing 
          pencils <em>right now</em>?
        </p>

        <p>
          This guide is different. These are <strong>strategies that veteran elementary 
          teachers actually use</strong> — the stuff that works in real classrooms with 
          real 7-year-olds who haven't slept enough and had sugar for breakfast.
        </p>

        <h2>The Foundation: Procedures Over Rules</h2>

        <p>
          Here's what most new teachers get wrong: they focus on rules ("No running!") 
          instead of procedures ("We walk in the hallway like this...").
        </p>

        <p>
          Rules tell kids what NOT to do. Procedures tell kids what TO do. 
          Kids need the second one.
        </p>

        <p>
          <strong>For everything that matters, teach a procedure:</strong>
        </p>

        <ul>
          <li>How to enter the classroom</li>
          <li>What to do when you need a pencil</li>
          <li>How to ask for help when the teacher is busy</li>
          <li>What to do when you finish early</li>
          <li>How to line up for specials</li>
          <li>How to transition between activities</li>
        </ul>

        <p>
          Spend the first two weeks of school practicing these. Model them. Have kids 
          practice them. Praise when you see them done right. It feels slow, but it 
          pays off by October.
        </p>

        <h2>Proactive Strategies (Prevent Problems)</h2>

        <h3>1. Proximity</h3>
        <p>
          Stand near the kid who's about to make a bad choice. Don't say anything. 
          Just be there. Works 80% of the time.
        </p>

        <h3>2. The Look</h3>
        <p>
          Make eye contact. Raise your eyebrows slightly. Wait. Most kids will correct 
          themselves without you saying a word. Practice this in the mirror until it's 
          natural.
        </p>

        <h3>3. Positive Narration</h3>
        <p>
          Instead of saying "Marcus, sit down," say "I see Table 3 is ready. Table 1 
          is ready. I'm looking for Table 2..." Marcus will sit.
        </p>

        <h3>4. First Five Minutes</h3>
        <p>
          The first five minutes of class set the tone for everything. Have a routine 
          that starts immediately: morning work on desks, a greeting at the door, a 
          quick community circle. No dead time.
        </p>

        <h3>5. Transitions</h3>
        <p>
          Most behavior problems happen during transitions. Tighten them up:
        </p>
        <ul>
          <li>Give a time warning ("Two minutes until cleanup")</li>
          <li>Use a signal (chime, countdown, call-and-response)</li>
          <li>Make it a game ("Let's see if we can be ready in 60 seconds")</li>
          <li>Have the next thing already prepared</li>
        </ul>

        <h2>In-the-Moment Strategies (When Things Go Sideways)</h2>

        <h3>The Private Conversation</h3>
        <p>
          Public correction embarrasses kids and escalates situations. Walk over quietly:
        </p>
        <p className="italic pl-4 border-l-4 border-blue-200">
          "Hey Marcus, can you step over here with me for a second?"
          (Away from other students)
          "I noticed you're having a hard time staying focused. What's going on?"
        </p>
        <p>
          This works 10x better than calling them out from across the room.
        </p>

        <h3>The Redirect</h3>
        <p>
          Don't focus on the behavior. Focus on the task:
        </p>
        <ul>
          <li>Instead of: "Stop talking!"</li>
          <li>Try: "What are you supposed to be working on right now?"</li>
        </ul>
        <p>
          The goal is to get them back on track, not to lecture.
        </p>

        <h3>The Choice</h3>
        <p>
          Give two acceptable options:
        </p>
        <p className="italic pl-4 border-l-4 border-blue-200">
          "You can finish this at your desk or at the back table. Which works better for you?"
        </p>
        <p>
          Kids feel in control. You get what you need. Everyone wins.
        </p>

        <h3>The Break</h3>
        <p>
          Sometimes kids just need space:
        </p>
        <p className="italic pl-4 border-l-4 border-blue-200">
          "I can see you're frustrated. Take a few minutes at the calm-down corner 
          and come back when you're ready."
        </p>
        <p>
          This isn't punishment — it's teaching self-regulation. Have a designated 
          spot with fidgets or books where kids can reset.
        </p>

        <h2>Scripts for Common Situations</h2>

        <h3>Kid refuses to work:</h3>
        <p className="italic pl-4 border-l-4 border-gray-200">
          "I notice you haven't started. Is there something confusing about the directions?" 
          (Often they're stuck, not defiant)
        </p>

        <h3>Two kids in a conflict:</h3>
        <p className="italic pl-4 border-l-4 border-gray-200">
          "I can see you're both upset. Let's take a breath. [Student 1], tell me what 
          happened from your perspective. [Student 2], listen without interrupting, 
          then you'll get your turn."
        </p>

        <h3>Blurting out:</h3>
        <p className="italic pl-4 border-l-4 border-gray-200">
          "I love your enthusiasm. Remember to raise your hand so everyone gets a turn."
        </p>

        <h3>Kid says "This is boring":</h3>
        <p className="italic pl-4 border-l-4 border-gray-200">
          "I hear you. What would make it more interesting?" (Sometimes they have good ideas)
        </p>

        <h3>Kid melts down:</h3>
        <p className="italic pl-4 border-l-4 border-gray-200">
          (Low voice, calm) "I'm here. You're safe. Let's take some breaths together."
          (Don't try to problem-solve until they're calm)
        </p>

        <h2>Building Relationships (The Long Game)</h2>

        <p>
          All the strategies above work better when kids feel connected to you. 
          A few small things that add up:
        </p>

        <p>
          <strong>Greet every kid by name at the door.</strong> Every day. No exceptions. 
          It takes 2 minutes and completely changes the vibe.
        </p>

        <p>
          <strong>Notice non-academic things.</strong> "Nice haircut!" "How was your 
          soccer game?" "Is your dog feeling better?" Kids remember that you remember.
        </p>

        <p>
          <strong>2x10 strategy.</strong> For your toughest kid: spend 2 minutes a day 
          for 10 days talking about non-school stuff. Just connecting. It changes everything.
        </p>

        <p>
          <strong>Apologize when you mess up.</strong> "I was frustrated earlier and 
          I raised my voice. That wasn't fair to you. I'm sorry." Models accountability 
          and builds trust.
        </p>

        {/* CTA Box */}
        <div className="not-prose my-12 bg-gradient-to-r from-blue-50 to-sky-50 rounded-xl p-8 border border-blue-200">
          <h3 className="text-xl font-bold text-gray-900 mb-2">
            Need Help with Specific Students?
          </h3>
          <p className="text-gray-600 mb-4">
            My Teachers Toolbox includes AI-powered behavior plan generators. 
            Describe the situation and get personalized strategies, parent 
            communication templates, and tracking tools.
          </p>
          <Link
            href="/signup"
            className="inline-block bg-blue-500 text-white font-semibold px-6 py-3 rounded-lg hover:bg-blue-600"
          >
            Try Free for 14 Days →
          </Link>
        </div>

        <h2>When Nothing Works</h2>

        <p>
          Sometimes you try everything and a kid still struggles. That's not failure — 
          that's information. Some things to consider:
        </p>

        <p>
          <strong>Is something else going on?</strong> Hunger, trauma, learning 
          differences, sleep, family stress — behavior is communication.
        </p>

        <p>
          <strong>Do you need more support?</strong> Talk to your counselor, 
          intervention specialist, or admin. You're not supposed to do this alone.
        </p>

        <p>
          <strong>Is your relationship solid?</strong> Sometimes the kid who drives 
          you craziest needs the most connection. Hard truth.
        </p>

        <p>
          <strong>Have you talked to the family?</strong> Parents often have insights 
          and want to be partners. Call early, not just when things are bad.
        </p>

        <h2>The Mindset Shift</h2>

        <p>
          Here's the thing nobody tells you: classroom management isn't about control. 
          It's about creating conditions where kids can learn.
        </p>

        <p>
          Some days will be hard. Some kids will challenge you. That's not evidence 
          that you're bad at this — it's evidence that teaching is hard and kids are 
          complex.
        </p>

        <p>
          Be consistent. Be patient. Be human. It gets better.
        </p>

        <h2>More Classroom Resources</h2>

        <ul>
          <li><Link href="/blog/indoor-recess-ideas-no-prep">25 Indoor Recess Ideas (No Prep)</Link></li>
          <li><Link href="/blog/first-two-weeks-of-school-checklist-elementary">The First Two Weeks: A K–5 Setup Checklist</Link></li>
          <li><Link href="/blog/what-to-do-when-a-lesson-falls-apart">What to Do When a Lesson Falls Apart Halfway Through</Link></li>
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
