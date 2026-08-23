import Link from 'next/link'
import { Metadata } from 'next'

const post = {
  title: 'How to Write Sub Plans in 15 Minutes (With Free Template)',
  description: 'Stop spending hours on sub plans. This simple system lets you create thorough substitute teacher plans in under 15 minutes. Free template included.',
  slug: 'how-to-write-sub-plans-fast',
  date: '2026-01-24T12:00:00Z',
  modified: '2026-01-24T12:00:00Z',
  category: 'Lesson Planning',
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

export default function SubPlansPost() {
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
            <span>January 24, 2026</span>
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
          It's 5:47 AM. You wake up with a fever and a pounding headache. You have 
          approximately 45 minutes to write sub plans before you need to email them 
          in and collapse back into bed.
        </p>

        <p>
          Or worse — you're standing in your classroom at 7:30 AM when you get the call 
          that you need to leave for a family emergency. Now you have 10 minutes.
        </p>

        <p>
          Writing sub plans doesn't have to take hours. With the right system, you can 
          create <strong>clear, thorough sub plans in 15 minutes or less</strong>. Here's how.
        </p>

        <h2>Why Most Teachers Struggle with Sub Plans</h2>

        <p>
          Most teachers write sub plans like they're writing a novel. They include every 
          possible detail, every contingency, every "just in case." The result is a 
          10-page document that took 2 hours to write and that no substitute will 
          actually read.
        </p>

        <p>
          The truth is: <strong>substitutes need less than you think</strong>. They need 
          to know how to survive the day. That's it.
        </p>

        <h2>The 15-Minute Sub Plan System</h2>

        <p>
          This system has two parts: a <strong>one-time setup</strong> (about 30 minutes) 
          and <strong>day-of plans</strong> (15 minutes or less).
        </p>

        <h3>Part 1: The Sub Binder (One-Time Setup)</h3>

        <p>
          Create this once at the beginning of the year. Keep it on your desk where 
          any sub can find it. This eliminates 80% of what you'd normally include 
          in day-of plans.
        </p>

        <p>Your sub binder should include:</p>

        <ul>
          <li><strong>Class roster</strong> with photos if possible</li>
          <li><strong>Daily schedule</strong> with exact times</li>
          <li><strong>Seating chart</strong></li>
          <li><strong>Classroom rules and procedures</strong> (bathroom, pencils, etc.)</li>
          <li><strong>List of reliable students</strong> who can answer questions</li>
          <li><strong>List of students with special needs</strong> or accommodations</li>
          <li><strong>Emergency procedures</strong> (fire drill, lockdown)</li>
          <li><strong>Nearby teacher to contact</strong> if there's a problem</li>
          <li><strong>Location of supplies</strong> (extra pencils, paper, etc.)</li>
        </ul>

        <p>
          Once this exists, your day-of plans only need to cover <em>what to teach</em> — 
          not how your classroom works.
        </p>

        <h3>Part 2: The 15-Minute Day-Of Template</h3>

        <p>
          When you're sick or have to leave suddenly, you only need to fill in five things:
        </p>

        <div className="not-prose my-8 bg-gray-50 rounded-xl p-6 border border-gray-200">
          <h4 className="font-bold text-lg mb-4">Sub Plans for [Date]</h4>
          
          <p className="mb-2"><strong>1. Morning Work (5 min):</strong></p>
          <p className="text-gray-600 mb-4 ml-4">What do students do when they arrive?</p>
          
          <p className="mb-2"><strong>2. Schedule Changes (2 min):</strong></p>
          <p className="text-gray-600 mb-4 ml-4">Anything different from the normal schedule in the binder?</p>
          
          <p className="mb-2"><strong>3. Subject-by-Subject (8 min):</strong></p>
          <p className="text-gray-600 mb-4 ml-4">
            For each subject: What's the activity? Where are the materials? 
            What do early finishers do?
          </p>
          
          <p className="mb-2"><strong>4. Behavior Notes (2 min):</strong></p>
          <p className="text-gray-600 mb-4 ml-4">Anyone having a tough week? Any rewards/consequences in place?</p>
          
          <p className="mb-2"><strong>5. End of Day (1 min):</strong></p>
          <p className="text-gray-600 ml-4">Dismissal procedures, anything to pack up?</p>
        </div>

        <p>That's it. Five sections. Fifteen minutes.</p>

        <h2>Example: Completed 15-Minute Sub Plan</h2>

        <p>Here's what this looks like filled out:</p>

        <div className="not-prose my-8 bg-blue-50 rounded-xl p-6 border border-blue-200">
          <h4 className="font-bold text-lg mb-4">Sub Plans for Tuesday, January 28</h4>
          
          <p className="mb-4">
            <strong>Morning Work:</strong> Math worksheet on the front table. 
            Students grab one and start independently.
          </p>
          
          <p className="mb-4">
            <strong>Schedule Changes:</strong> Library is cancelled today. 
            Use that time for extra reading.
          </p>
          
          <p className="mb-4">
            <strong>Math (9:00-9:45):</strong> Students complete pages 42-43 in workbooks. 
            They can work with partners. Workbooks are in desks. Early finishers 
            read silently.
          </p>
          
          <p className="mb-4">
            <strong>Reading (9:45-10:30):</strong> Read aloud first 2 chapters of 
            Charlotte's Web (book on my desk). Students follow along in their copies. 
            Discuss predictions at the end.
          </p>
          
          <p className="mb-4">
            <strong>Writing (11:00-11:30):</strong> Journal prompt on board: 
            "Write about a time you were scared but did something anyway." 
            Full page minimum.
          </p>
          
          <p className="mb-4">
            <strong>Science (1:00-1:45):</strong> Bill Nye "Plants" video (DVD player, 
            disc is on top). Worksheet in sub folder — they answer while watching.
          </p>
          
          <p className="mb-4">
            <strong>Behavior Notes:</strong> Marcus is having a tough week. 
            He sits near Mrs. Rodriguez's room — she can help if needed. 
            Emma is our star helper.
          </p>
          
          <p>
            <strong>End of Day:</strong> Homework goes in folders. Stack chairs. 
            Bus riders dismiss first at 3:15.
          </p>
        </div>

        <p>
          Notice what's NOT in there: bathroom procedures, the lunch schedule, where 
          the pencils are. That's all in the sub binder.
        </p>

        <h2>Emergency Sub Plans</h2>

        <p>
          Here's an even faster option: <strong>pre-written emergency sub plans</strong> 
          that live in your sub binder and work any day of the year.
        </p>

        <p>
          These are generic activities that don't depend on where you are in the curriculum. 
          Keep 2-3 days' worth ready to go:
        </p>

        <ul>
          <li>A read-aloud book with discussion questions</li>
          <li>Math review worksheets</li>
          <li>Writing prompts</li>
          <li>A science or social studies video with worksheet</li>
          <li>Art project with simple instructions</li>
        </ul>

        <p>
          When you're too sick to think, just text your principal: "Use emergency 
          sub plans in my binder." Done.
        </p>

        {/* CTA Box */}
        <div className="not-prose my-12 bg-gradient-to-r from-blue-50 to-sky-50 rounded-xl p-8 border border-blue-200">
          <h3 className="text-xl font-bold text-gray-900 mb-2">
            Generate Sub Plans Instantly with AI
          </h3>
          <p className="text-gray-600 mb-4">
            My Teachers Toolbox can create complete sub plans in under 2 minutes. 
            Just enter your grade level and subjects — we'll generate activities, 
            instructions, and materials lists automatically.
          </p>
          <Link
            href="/signup"
            className="inline-block bg-blue-500 text-white font-semibold px-6 py-3 rounded-lg hover:bg-blue-600"
          >
            Try Free for 14 Days →
          </Link>
        </div>

        <h2>What Substitutes Actually Want</h2>

        <p>
          We talked to dozens of substitute teachers. Here's what they said:
        </p>

        <p>
          <strong>"Don't write a novel."</strong> Subs skim. Use bullet points. 
          Bold the important stuff.
        </p>

        <p>
          <strong>"Tell me who the helpful kids are."</strong> Subs rely on students 
          to figure out routines. Name names.
        </p>

        <p>
          <strong>"Leave more than you think."</strong> Activities always take less 
          time than planned. Leave backup options.
        </p>

        <p>
          <strong>"Include your number."</strong> If you can, let them text you 
          questions. It saves everyone stress.
        </p>

        <h2>The Night-Before Hack</h2>

        <p>
          If you feel sickness coming on, spend 5 minutes before bed writing tomorrow's 
          sub plans. You'll sleep better knowing it's done, and morning-you won't have 
          to think.
        </p>

        <p>
          Keep the plans in a Google Doc or email draft — accessible from your phone 
          if you wake up unable to get out of bed.
        </p>

        <h2>More Planning Resources</h2>

        <ul>
          <li><Link href="/blog/first-two-weeks-of-school-checklist-elementary">The First Two Weeks: A K–5 Setup Checklist</Link></li>
          <li><Link href="/blog/free-weekly-lesson-plan-template-elementary">Free Weekly Lesson Plan Template</Link></li>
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
