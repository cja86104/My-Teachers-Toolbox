import Link from 'next/link'
import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Teacher Tips & Resources Blog | My Teachers Toolbox',
  description: 'Free lesson plan templates, classroom management tips, and time-saving strategies for elementary teachers.',
}

// This would come from a CMS or MDX files in production
const posts = [
  {
    slug: 'free-weekly-lesson-plan-template-elementary',
    title: 'Free Weekly Lesson Plan Template for Elementary Teachers [Printable]',
    description: 'Download our free weekly lesson plan template designed specifically for K-5 teachers. Includes editable sections for standards, objectives, materials, and more.',
    date: '2026-01-25',
    category: 'Lesson Planning',
    readTime: '5 min read',
  },
  {
    slug: 'how-to-write-sub-plans-fast',
    title: 'How to Write Sub Plans in 15 Minutes (With Free Template)',
    description: 'Stop spending hours on sub plans. Learn the system that lets you create thorough substitute teacher plans in under 15 minutes.',
    date: '2026-01-20',
    category: 'Time Savers',
    readTime: '7 min read',
  },
  {
    slug: 'emergency-sub-plans-template',
    title: 'Emergency Sub Plans That Actually Work - Ready to Print',
    description: 'Be prepared for sick days with these ready-to-go emergency sub plans. Just print and leave in your desk drawer.',
    date: '2026-01-15',
    category: 'Lesson Planning',
    readTime: '6 min read',
  },
  {
    slug: 'classroom-management-strategies-elementary',
    title: 'Classroom Management Strategies That Work for Elementary',
    description: 'Proven classroom management techniques from veteran elementary teachers. Includes scripts for common situations.',
    date: '2026-01-10',
    category: 'Classroom Management',
    readTime: '10 min read',
  },
  {
    slug: 'parent-teacher-conference-questions',
    title: 'Parent Teacher Conference Questions and Answers [Free Script]',
    description: 'Never feel unprepared for conferences again. Get our complete script with questions to ask parents and answers to their common questions.',
    date: '2026-01-05',
    category: 'Parent Communication',
    readTime: '8 min read',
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
            className="px-4 py-2 rounded-full bg-white border border-gray-200 text-gray-600 hover:border-orange-300 hover:text-orange-600 transition-colors"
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
            className="block bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md hover:border-orange-200 transition-all"
          >
            <div className="flex items-center gap-3 text-sm text-gray-500 mb-3">
              <span className="bg-orange-100 text-orange-700 px-2 py-1 rounded">
                {post.category}
              </span>
              <span>{post.date}</span>
              <span>·</span>
              <span>{post.readTime}</span>
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2 group-hover:text-orange-600">
              {post.title}
            </h2>
            <p className="text-gray-600">
              {post.description}
            </p>
          </Link>
        ))}
      </div>

      {/* CTA */}
      <div className="mt-16 text-center bg-gradient-to-r from-orange-500 to-rose-500 rounded-2xl p-8 text-white">
        <h2 className="text-2xl font-bold mb-2">
          Stop Spending Sundays on Lesson Plans
        </h2>
        <p className="mb-6 opacity-90">
          My Teachers Toolbox uses AI to generate your weekly plans in minutes.
        </p>
        <Link
          href="/signup"
          className="inline-block bg-white text-orange-600 font-semibold px-6 py-3 rounded-lg hover:bg-orange-50"
        >
          Try Free for 14 Days
        </Link>
      </div>
    </div>
  )
}
