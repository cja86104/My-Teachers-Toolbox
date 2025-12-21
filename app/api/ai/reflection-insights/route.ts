import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { generateWithClaude } from '@/lib/ai/anthropic'
import { generateEmbedding } from '@/lib/ai/embeddings'
import { calculateCost } from '@/lib/utils/cost-calculator'
import { logApiUsage } from '@/lib/database/mutations'
import {
  REFLECTION_INSIGHTS_SYSTEM_PROMPT,
  SEMANTIC_SEARCH_SYSTEM_PROMPT,
  buildInsightsSummaryPrompt,
  buildSemanticSearchPrompt,
} from '@/lib/ai/prompts/reflection-coach'

// GET - Fetch recent reflections and aggregated insights
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Check subscription
    const { data: profile } = await supabase
      .from('profiles')
      .select('subscription_tier, subscription_status')
      .eq('id', user.id)
      .single()

    if (profile?.subscription_tier !== 'professional' || profile?.subscription_status !== 'active') {
      return NextResponse.json(
        { error: 'AI Reflection Coach requires a Professional subscription' },
        { status: 403 }
      )
    }

    // Parse query params
    const { searchParams } = new URL(request.url)
    const period = parseInt(searchParams.get('period') || '30', 10)
    const limit = Math.min(parseInt(searchParams.get('limit') || '10', 10), 50)

    const adminClient = createAdminClient()

    // Fetch recent reflections
    const { data: reflections, error: reflectionsError } = await adminClient
      .from('teacher_reflections')
      .select('id, created_at, summary, wins, challenges, next_steps, tags, subject, class_name, mood')
      .eq('user_id', user.id)
      .gte('created_at', new Date(Date.now() - period * 24 * 60 * 60 * 1000).toISOString())
      .order('created_at', { ascending: false })
      .limit(limit)

    if (reflectionsError) {
      console.error('Failed to fetch reflections:', reflectionsError)
      return NextResponse.json({ error: 'Failed to fetch reflections' }, { status: 500 })
    }

    // Get aggregated stats using the database function
    const { data: statsData, error: statsError } = await adminClient
      .rpc('get_reflection_stats', {
        p_user_id: user.id,
        p_days: period,
      })

    let stats = {
      totalReflections: reflections?.length || 0,
      avgPerWeek: 0,
      commonTags: [] as string[],
      commonMood: null as string | null,
      recentSubjects: [] as string[],
    }

    if (statsData && statsData.length > 0) {
      const s = statsData[0]
      stats = {
        totalReflections: Number(s.total_reflections) || 0,
        avgPerWeek: Number(s.avg_reflections_per_week) || 0,
        commonTags: s.most_common_tags || [],
        commonMood: s.most_common_mood,
        recentSubjects: s.recent_subjects || [],
      }
    }

    // Generate AI insights if there are reflections
    let insightsSummary = ''
    if (reflections && reflections.length >= 3) {
      try {
        const recentSummaries = reflections
          .slice(0, 10)
          .map(r => r.summary)
          .filter(Boolean) as string[]

        const insightsPrompt = buildInsightsSummaryPrompt(stats, recentSummaries, period)

        const response = await generateWithClaude(
          REFLECTION_INSIGHTS_SYSTEM_PROMPT,
          insightsPrompt,
          500
        )

        insightsSummary = response.content

        // Log usage
        const costBreakdown = calculateCost({
          input_tokens: response.usage.input_tokens,
          output_tokens: response.usage.output_tokens,
          cache_creation_tokens: response.usage.cache_creation_input_tokens,
          cache_read_tokens: response.usage.cache_read_input_tokens,
        })

        await logApiUsage(
          user.id,
          'reflection_insights',
          response.usage.input_tokens,
          response.usage.output_tokens,
          response.usage.cache_read_input_tokens || 0,
          response.usage.cache_creation_input_tokens || 0,
          costBreakdown.total_cost
        )
      } catch (insightError) {
        console.error('Failed to generate insights:', insightError)
        // Continue without insights
      }
    }

    return NextResponse.json({
      reflections: reflections || [],
      stats,
      insightsSummary,
      period,
    })
  } catch (error) {
    console.error('Insights API error:', error)
    return NextResponse.json({ error: 'Failed to fetch insights' }, { status: 500 })
  }
}

// POST - Semantic search through reflections
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Check subscription
    const { data: profile } = await supabase
      .from('profiles')
      .select('subscription_tier, subscription_status')
      .eq('id', user.id)
      .single()

    if (profile?.subscription_tier !== 'professional' || profile?.subscription_status !== 'active') {
      return NextResponse.json(
        { error: 'AI Reflection Coach requires a Professional subscription' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const { query } = body

    if (!query || query.trim().length < 3) {
      return NextResponse.json(
        { error: 'Search query must be at least 3 characters' },
        { status: 400 }
      )
    }

    // Generate embedding for the search query
    let queryEmbedding: number[]
    try {
      const embeddingResult = await generateEmbedding(query)
      queryEmbedding = embeddingResult.embedding
    } catch (embeddingError) {
      console.error('Query embedding failed:', embeddingError)
      return NextResponse.json(
        { error: 'Failed to process search query' },
        { status: 500 }
      )
    }

    // Perform vector search
    const adminClient = createAdminClient()
    const { data: matches, error: searchError } = await adminClient
      .rpc('match_reflections', {
        query_embedding: `[${queryEmbedding.join(',')}]`,
        match_user_id: user.id,
        match_threshold: 0.65,
        match_count: 5,
      })

    if (searchError) {
      console.error('Vector search failed:', searchError)
      return NextResponse.json(
        { error: 'Search failed' },
        { status: 500 }
      )
    }

    if (!matches || matches.length === 0) {
      return NextResponse.json({
        answer: "I couldn't find any reflections that closely match your question. Try rephrasing or searching for different keywords.",
        matches: [],
      })
    }

    // Generate synthesized answer using Claude
    const formattedMatches = matches.map((m: any) => ({
      date: new Date(m.created_at).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      summary: m.summary,
      wins: m.wins,
      challenges: m.challenges,
    }))

    const searchPrompt = buildSemanticSearchPrompt(query, formattedMatches)

    const response = await generateWithClaude(
      SEMANTIC_SEARCH_SYSTEM_PROMPT,
      searchPrompt,
      800
    )

    // Log usage
    const costBreakdown = calculateCost({
      input_tokens: response.usage.input_tokens,
      output_tokens: response.usage.output_tokens,
      cache_creation_tokens: response.usage.cache_creation_input_tokens,
      cache_read_tokens: response.usage.cache_read_input_tokens,
    })

    await logApiUsage(
      user.id,
      'reflection_search',
      response.usage.input_tokens,
      response.usage.output_tokens,
      response.usage.cache_read_input_tokens || 0,
      response.usage.cache_creation_input_tokens || 0,
      costBreakdown.total_cost
    )

    return NextResponse.json({
      answer: response.content,
      matches: matches.map((m: any) => ({
        id: m.id,
        date: m.created_at,
        summary: m.summary,
        subject: m.subject,
        mood: m.mood,
        similarity: m.similarity,
      })),
    })
  } catch (error) {
    console.error('Search API error:', error)
    return NextResponse.json({ error: 'Search failed' }, { status: 500 })
  }
}