import Link from 'next/link'
import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Teacher Tips & Resources Blog | My Teachers Toolbox',
  description: 'Free lesson plan templates, classroom management tips, and time-saving strategies for elementary teachers.',
  alternates: {
    canonical: 'https://myteacherstoolbox.com/blog',
  },
}

const posts = [
  {
    slug: 'first-two-weeks-of-school-checklist-elementary',
    title: 'The First Two Weeks: A K–5 Setup Checklist You Can Actually Finish',
    description: 'Most back-to-school checklists have 80 items and make you feel worse. This one has the things that actually matter in the first ten days, in the order you need them.',
    date: 'August 20, 2026',
    category: 'Classroom Management',
    readTime: '8 min read',
  },
  {
    slug: 'how-to-email-parents-about-behavior',
    title: 'How to Email a Parent About Behavior Without It Blowing Up',
    description: 'A four-part structure for the email you have rewritten six times at 9pm, plus three worked examples and the four things you should never put in writing.',
    date: 'August 19, 2026',
    category: 'Parent Communication',
    readTime: '7 min read',
  },
  {
    slug: 'parent-teacher-conference-prep-checklist',
    title: 'Parent-Teacher Conference Prep in 20 Minutes',
    description: 'A batch method for prepping a whole class of conferences in one sitting, a one-page card for each child, and a 15-minute script that keeps you on time.',
    date: 'August 18, 2026',
    category: 'Parent Communication',
    readTime: '6 min read',
  },
  {
    slug: 'what-to-do-when-a-lesson-falls-apart',
    title: 'What to Do When a Lesson Falls Apart Halfway Through',
    description: 'A 30-second diagnosis for why a lesson is dying, three fixes that work in the moment, and the rule for what to cut when you are out of time.',
    date: 'August 17, 2026',
    category: 'Time Savers',
    readTime: '6 min read',
  },
  {
    slug: 'indoor-recess-ideas-no-prep',
    title: '25 Indoor Recess Ideas That Require Zero Prep',
    description: 'Stuck inside with 25 energetic kids? These no-prep indoor recess activities will save your sanity on rainy days.',
    date: 'January 25, 2026',
    category: 'Classroom Management',
    readTime: '6 min read',
  },
  {
    slug: 'how-to-write-sub-plans-fast',
    title: 'How to Write Sub Plans in 15 Minutes (With Free Template)',
    description: 'Stop spending hours on sub plans. This simple system lets you create thorough substitute teacher plans in under 15 minutes.',
    date: 'January 24, 2026',
    category: 'Lesson Planning',
    readTime: '7 min read',
  },
  {
    slug: 'classroom-management-strategies-elementary',
    title: 'Classroom Management Strategies That Actually Work for Elementary',
    description: 'Proven classroom management techniques from veteran elementary teachers. Includes scripts for common situations.',
    date: 'January 23, 2026',
    category: 'Classroom Management',
    readTime: '10 min read',
  },
  {
    slug: 'free-weekly-lesson-plan-template-elementary',
    title: 'Free Weekly Lesson Plan Template for Elementary Teachers [Printable]',
    description: 'Download our free weekly lesson plan template designed specifically for K-5 teachers. Includes editable sections for standards, objectives, materials, and more.',
    date: 'January 20, 2026',
    category: 'Lesson Planning',
    readTime: '5 min read',
  },
]

export default function BlogPage() {
  return (
    <div>
      {/* Hero */}
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Teacher Tips & Resources
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          Free templates, classroom management strategies, and time-saving tips 
          for busy elementary teachers.
        </p>
      </div>

      {/* Categories */}
      <div className="flex flex-wrap gap-2 justify-center mb-12">
        {['All', 'Lesson Planning', 'Classroom Management', 'Parent Communication', 'Time Savers'].map((cat) => (
          <button
            key={cat}
            className="px-4 py-2 rounded-full bg-white border border-gray-200 text-gray-600 hover:border-blue-300 hover:text-blue-600 transition-colors"
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Posts Grid */}
      <div className="grid gap-8">
        {posts.map((post) => (
          <Link 
            key={post.slug} 
            href={`/blog/${post.slug}`}
            className="block bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md hover:border-blue-200 transition-all"
          >
            <div className="flex items-center gap-3 text-sm text-gray-500 mb-3">
              <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded">
                {post.category}
              </span>
              <span>{post.date}</span>
              <span>·</span>
              <span>{post.readTime}</span>
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              {post.title}
            </h2>
            <p className="text-gray-600">
              {post.description}
            </p>
          </Link>
        ))}
      </div>

      {/* CTA */}
      <div className="mt-16 text-center bg-gradient-to-r from-blue-500 to-sky-500 rounded-2xl p-8 text-white">
        <h2 className="text-2xl font-bold mb-2">
          Stop Spending Sundays on Lesson Plans
        </h2>
        <p className="mb-6 opacity-90">
          My Teachers Toolbox uses AI to generate your weekly plans in minutes.
        </p>
        <Link
          href="/signup"
          className="inline-block bg-white text-blue-600 font-semibold px-6 py-3 rounded-lg hover:bg-blue-50"
        >
          Try Free for 14 Days
        </Link>
      </div>
    </div>
  )
}
