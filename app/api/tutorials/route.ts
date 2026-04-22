import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { parseRequestBody } from '@/lib/validation/request'

// Quick topic suggestions for the UI
const QUICK_TOPICS = [
  { name: 'Google Classroom', query: 'google classroom tutorial for teachers' },
  { name: 'Canva', query: 'canva for education tutorial teachers' },
  { name: 'Seesaw', query: 'seesaw app tutorial for teachers' },
  { name: 'Kahoot', query: 'kahoot tutorial for teachers classroom' },
  { name: 'Google Slides', query: 'google slides tutorial for teachers' },
  { name: 'Google Forms', query: 'google forms quiz tutorial teachers' },
  { name: 'Nearpod', query: 'nearpod tutorial for teachers' },
  { name: 'Padlet', query: 'padlet tutorial for teachers classroom' },
  { name: 'Edpuzzle', query: 'edpuzzle tutorial for teachers' },
  { name: 'ClassDojo', query: 'classdojo tutorial for teachers' },
  { name: 'Flipgrid', query: 'flipgrid tutorial for teachers' },
  { name: 'Pear Deck', query: 'pear deck tutorial for teachers' },
]

const POSTSchema = z
  .object({
    query: z.string().trim().min(2).max(500),
  })
  .strict()

function createYouTubeSearchUrl(query: string): string {
  const searchQuery = encodeURIComponent(query)
  return `https://www.youtube.com/results?search_query=${searchQuery}`
}

function generateSearchSuggestions(userQuery: string): Array<{ title: string; description: string; url: string }> {
  const baseQuery = userQuery.toLowerCase().trim()

  const suggestions = [
    {
      title: `${userQuery} - Tutorial for Teachers`,
      description: 'Step-by-step tutorials designed for educators',
      url: createYouTubeSearchUrl(`${baseQuery} tutorial for teachers`),
    },
    {
      title: `${userQuery} - Getting Started Guide`,
      description: 'Beginner-friendly introductions and setup guides',
      url: createYouTubeSearchUrl(`${baseQuery} getting started beginners guide`),
    },
    {
      title: `${userQuery} - Tips & Tricks`,
      description: 'Advanced tips to save time and boost productivity',
      url: createYouTubeSearchUrl(`${baseQuery} tips and tricks for teachers`),
    },
    {
      title: `${userQuery} - Classroom Ideas`,
      description: 'Creative ways to use this tool in your classroom',
      url: createYouTubeSearchUrl(`${baseQuery} classroom ideas activities`),
    },
    {
      title: `${userQuery} - 2024 Updates`,
      description: 'Latest features and recent updates',
      url: createYouTubeSearchUrl(`${baseQuery} new features 2024`),
    },
  ]

  return suggestions
}

export async function GET() {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    return NextResponse.json({
      quickTopics: QUICK_TOPICS,
    })
  } catch (error) {
    console.error('Tutorials GET error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { data: body, response: invalid } = await parseRequestBody(request, POSTSchema)
    if (invalid) return invalid
    const { query } = body

    // Generate YouTube search suggestions
    const suggestions = generateSearchSuggestions(query.trim())

    return NextResponse.json({
      query: query.trim(),
      suggestions,
      directSearch: {
        title: `Search YouTube for "${query}"`,
        url: createYouTubeSearchUrl(query),
      },
    })
  } catch (error) {
    console.error('Tutorials POST error:', error)
    return NextResponse.json({ error: 'Failed to generate search links' }, { status: 500 })
  }
}
