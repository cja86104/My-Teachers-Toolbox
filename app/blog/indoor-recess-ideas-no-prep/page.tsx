import Link from 'next/link'
import { Metadata } from 'next'

const post = {
  title: '25 Indoor Recess Ideas That Require Zero Prep',
  description: 'Stuck inside with 25 energetic kids? These no-prep indoor recess activities will save your sanity on rainy days. Printable list included.',
  slug: 'indoor-recess-ideas-no-prep',
  date: '2026-01-25T12:00:00Z',
  modified: '2026-01-25T12:00:00Z',
  category: 'Classroom Management',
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

export default function IndoorRecessPost() {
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
            <span>January 25, 2026</span>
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
          You check the weather app. Rain all day. You look at your class of 24 second graders 
          already bouncing off the walls at 8:15 AM. Indoor recess is coming, and you have 
          nothing planned.
        </p>

        <p>
          We've all been there. That's why we put together this list of <strong>25 indoor recess 
          activities that require absolutely zero prep</strong>. No copies. No materials. No 
          setup. Just you, your kids, and your classroom.
        </p>

        <h2>Movement Activities (Burn Energy)</h2>
        
        <p>These get kids moving without destroying your classroom:</p>

        <h3>1. Freeze Dance</h3>
        <p>
          Play music from your phone or computer. When the music stops, everyone freezes. 
          Anyone who moves sits down. Last one standing wins. Kids never get tired of this.
        </p>

        <h3>2. Four Corners</h3>
        <p>
          Number your corners 1-4. One student closes their eyes and counts to 10 while 
          others pick a corner. The counter calls a number. Everyone in that corner sits down. 
          Repeat until one winner remains.
        </p>

        <h3>3. Simon Says</h3>
        <p>
          Classic for a reason. Pro tip: Let the winner become the next Simon. Keeps them 
          engaged and gives you a break.
        </p>

        <h3>4. Yoga Cards (No Cards Needed)</h3>
        <p>
          Call out poses: tree, downward dog, warrior, cat, cow. YouTube has free 5-minute 
          kids yoga videos if you want to hand it off completely.
        </p>

        <h3>5. Head, Shoulders, Knees, and Toes (Speed Round)</h3>
        <p>
          Start slow, get faster each round until everyone's laughing and failing. 
          Surprisingly tiring for kids.
        </p>

        <h2>Calm Activities (Preserve Your Sanity)</h2>

        <p>Sometimes you need quiet, not chaos:</p>

        <h3>6. Heads Up, Seven Up</h3>
        <p>
          Seven students stand at front. Everyone else puts heads down with thumbs up. 
          The seven each tap one thumb. Tapped students guess who tapped them. 
          Correct guessers switch places. A true classic.
        </p>

        <h3>7. Silent Ball</h3>
        <p>
          Students stand at desks. Toss a soft ball silently. If you make noise, miss a catch, 
          or make a bad throw, you sit. Last one standing wins. Gloriously quiet.
        </p>

        <h3>8. Read Aloud</h3>
        <p>
          Pull out a chapter book and just read to them. Charlotte's Web, Diary of a Wimpy Kid, 
          whatever. They'll melt into it.
        </p>

        <h3>9. Drawing Challenge</h3>
        <p>
          Give everyone scrap paper. Call out a prompt: "Draw your dream house." "Draw what 
          you'd eat for dinner if you could have anything." Share at the end.
        </p>

        <h3>10. Telephone</h3>
        <p>
          Whisper a phrase to one student. They pass it down the line. The last person 
          says it out loud. Laugh at how mangled it got.
        </p>

        <h2>Brain Games (Sneaky Learning)</h2>

        <h3>11. 20 Questions</h3>
        <p>
          Think of something. Students ask yes/no questions to figure it out. 
          Great for logical thinking without feeling like school.
        </p>

        <h3>12. I Spy</h3>
        <p>
          "I spy something blue." Surprisingly engaging for longer than you'd expect.
        </p>

        <h3>13. Categories</h3>
        <p>
          Pick a category (animals, foods, names). Go around the room - each person names 
          something in that category. Repeat and you're out. Gets competitive fast.
        </p>

        <h3>14. Would You Rather</h3>
        <p>
          "Would you rather have a pet dragon or a pet unicorn?" Students move to different 
          sides of the room based on their answer. Defend your choice.
        </p>

        <h3>15. Story Chain</h3>
        <p>
          Start a story with one sentence. Each student adds one sentence. See where it goes. 
          Usually somewhere weird.
        </p>

        <h2>Desk Games (Stay Seated)</h2>

        <h3>16. Thumbs Up, Thumbs Down</h3>
        <p>
          Make statements about your class. "Thumbs up if you have a pet." Quick, easy, 
          and kids love sharing about themselves.
        </p>

        <h3>17. Rock, Paper, Scissors Tournament</h3>
        <p>
          Everyone finds a partner. Loser sits. Winners find new partners. Continue until 
          you have a class champion.
        </p>

        <h3>18. Guess the Number</h3>
        <p>
          Think of a number 1-100. Students guess. You say higher or lower. 
          Simple but they stay locked in.
        </p>

        <h3>19. Hangman</h3>
        <p>
          Whiteboard and a marker. That's it. Use vocabulary words if you want to 
          pretend it's educational.
        </p>

        <h3>20. Two Truths and a Lie</h3>
        <p>
          Student shares three statements about themselves. Class guesses which is the lie. 
          Great for building community.
        </p>

        <h2>Video Options (When You Need a Break)</h2>

        <p>No shame. Sometimes you need 10 minutes to breathe:</p>

        <h3>21. GoNoodle</h3>
        <p>
          Free. Movement videos designed for classrooms. Put it on and let the screen do the work.
        </p>

        <h3>22. Cosmic Kids Yoga</h3>
        <p>
          YouTube. Free. Yoga disguised as adventures. Surprisingly calming.
        </p>

        <h3>23. Just Dance Videos</h3>
        <p>
          YouTube has tons of Just Dance content. Clear some space and let them follow along.
        </p>

        <h3>24. Brain Breaks by Jack Hartmann</h3>
        <p>
          Catchy songs with movements. Kids love him. You'll have the songs stuck in your head.
        </p>

        <h3>25. Mystery Science Mini-Lessons</h3>
        <p>
          Short, fascinating videos about science. Feels more like entertainment than school.
        </p>

        {/* CTA Box */}
        <div className="not-prose my-12 bg-gradient-to-r from-blue-50 to-sky-50 rounded-xl p-8 border border-blue-200">
          <h3 className="text-xl font-bold text-gray-900 mb-2">
            Need More Activity Ideas?
          </h3>
          <p className="text-gray-600 mb-4">
            My Teachers Toolbox has a searchable library of brain breaks, transitions, 
            and activities for every situation. Filter by energy level, time needed, and materials.
          </p>
          <Link
            href="/signup"
            className="inline-block bg-blue-500 text-white font-semibold px-6 py-3 rounded-lg hover:bg-blue-600"
          >
            Try Free for 14 Days →
          </Link>
        </div>

        <h2>Pro Tips for Indoor Recess Survival</h2>

        <p><strong>Rotate activities.</strong> Don't do the same thing every rainy day or they'll get bored.</p>

        <p><strong>Let students lead.</strong> Pick a "recess leader" who chooses the activity. Takes pressure off you.</p>

        <p><strong>Keep a backup list.</strong> Print this post and stick it in your desk drawer. Future you will be grateful.</p>

        <p><strong>Embrace the noise (sometimes).</strong> They need to burn energy. Better 15 minutes of controlled chaos than 2 hours of squirming through lessons.</p>

        <h2>More Classroom Resources</h2>

        <ul>
          <li><Link href="/blog/classroom-management-strategies-elementary">Classroom Management Strategies That Actually Work</Link></li>
          <li><Link href="/blog/first-two-weeks-of-school-checklist-elementary">The First Two Weeks: A K–5 Setup Checklist</Link></li>
          <li><Link href="/blog/how-to-write-sub-plans-fast">How to Write Sub Plans in 15 Minutes</Link></li>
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
