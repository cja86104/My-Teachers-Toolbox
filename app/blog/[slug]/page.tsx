import Link from 'next/link'
import { Metadata } from 'next'
import { notFound } from 'next/navigation'

// Keep this set in sync with sitemap.ts and actual blog page files
const PUBLISHED_SLUGS = new Set([
  'free-weekly-lesson-plan-template-elementary',
])

const post = {
  title: 'Free Weekly Lesson Plan Template for Elementary Teachers [Printable]',
  description:
    'Download our free weekly lesson plan template designed specifically for K-5 teachers. Includes editable sections for standards, objectives, materials, and more.',
  slug: 'free-weekly-lesson-plan-template-elementary',
  date: '2026-01-25',
  modified: '2026-01-25',
  category: 'Lesson Planning',
  readTime: '5 min read',
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  if (!PUBLISHED_SLUGS.has(slug)) return {}

  return {
    title: `${post.title} | My Teachers Toolbox`,
    description: post.description,
    openGraph: {
      title: post.title,
      description: post.description,
      type: 'article',
      publishedTime: post.date,
      modifiedTime: post.modified,
      // Explicit, not inferred — see app/page.tsx for why this is needed
      // even though app/opengraph-image.tsx already generates the image.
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
}

export default async function BlogPost({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params

  if (!PUBLISHED_SLUGS.has(slug)) {
    notFound()
  }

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
          <span>Lesson Planning</span>
        </nav>

        {/* Header */}
        <header className="mb-8 not-prose">
          <div className="flex items-center gap-3 text-sm text-gray-500 mb-4">
            <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded">
              Lesson Planning
            </span>
            <span>January 25, 2026</span>
            <span>·</span>
            <span>5 min read</span>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Free Weekly Lesson Plan Template for Elementary Teachers [Printable]
          </h1>
          <p className="text-xl text-gray-600">
            Download our free weekly lesson plan template designed specifically for K-5 teachers.
            Includes editable sections for standards, objectives, materials, and more.
          </p>
        </header>

        {/* Content */}
        <p>
          If you&apos;re spending your Sunday nights hunched over lesson plans, you&apos;re not alone.
          A recent survey found that elementary teachers spend an average of <strong>7-12 hours
          per week</strong> on lesson planning alone.
        </p>

        <p>
          That&apos;s why we created this free weekly lesson plan template — to help you plan
          smarter, not harder.
        </p>

        <h2>What&apos;s Included in This Template</h2>

        <p>Our free weekly lesson plan template includes:</p>

        <ul>
          <li><strong>Monday-Friday grid layout</strong> — See your whole week at a glance</li>
          <li><strong>Subject blocks</strong> — Pre-divided sections for Math, ELA, Science, Social Studies, and Specials</li>
          <li><strong>Standards alignment</strong> — Space to note which standards you&apos;re hitting</li>
          <li><strong>Materials checklist</strong> — Never forget to prep copies again</li>
          <li><strong>Differentiation notes</strong> — Quick reminders for your various learners</li>
        </ul>

        <h2>How to Use This Template</h2>

        <p>Here&apos;s how veteran teachers get the most out of weekly planning templates:</p>

        <h3>1. Start with your non-negotiables</h3>
        <p>
          Fill in specials, lunch, and recess first. These anchor your day and don&apos;t change.
        </p>

        <h3>2. Block your core subjects</h3>
        <p>
          Decide which time blocks work best for Math and ELA based on your students&apos;
          energy levels. Most teachers find morning is best for heavy cognitive work.
        </p>

        <h3>3. Add standards last</h3>
        <p>
          Once you know what you&apos;re teaching, link it to your standards. Don&apos;t let
          standards drive your planning — let good teaching drive it.
        </p>

        {/* CTA Box */}
        <div className="not-prose my-12 bg-gradient-to-r from-blue-50 to-sky-50 rounded-xl p-8 border border-blue-200">
          <h3 className="text-xl font-bold text-gray-900 mb-2">
            Want AI to Write Your Lesson Plans?
          </h3>
          <p className="text-gray-600 mb-4">
            My Teachers Toolbox generates complete, standards-aligned weekly lesson plans
            in under 5 minutes. Just enter your grade level, subjects, and any focus areas.
          </p>
          <Link
            href="/signup"
            className="inline-block bg-blue-500 text-white font-semibold px-6 py-3 rounded-lg hover:bg-blue-600"
          >
            Try Free for 14 Days →
          </Link>
        </div>

        <h2>Download the Free Template</h2>

        <p>
          Click the button below to download your free weekly lesson plan template.
          Available in both PDF and editable Google Docs format.
        </p>

        <div className="not-prose flex gap-4 my-6">
          <button className="bg-white border border-gray-300 px-4 py-2 rounded-lg hover:bg-gray-50">
            📄 Download PDF
          </button>
          <button className="bg-white border border-gray-300 px-4 py-2 rounded-lg hover:bg-gray-50">
            📝 Google Docs Version
          </button>
        </div>

        <h2>More Lesson Planning Resources</h2>

        <p>If you found this template helpful, check out these other resources:</p>

        <ul>
          <li><Link href="/blog/how-to-write-sub-plans-fast">How to Write Sub Plans in 15 Minutes</Link></li>
          <li><Link href="/blog/classroom-management-strategies-elementary">Classroom Management Strategies</Link></li>
          <li><Link href="/blog/indoor-recess-ideas-no-prep">Indoor Recess Ideas (No Prep)</Link></li>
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
