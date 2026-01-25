import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { generateWithClaude } from '@/lib/ai/deepseek'
import { generateEmbedding } from '@/lib/ai/embeddings'
import { calculateCost } from '@/lib/utils/cost-calculator'
import { logApiUsage } from '@/lib/database/mutations'
import {
  REFLECTION_PROCESSING_SYSTEM_PROMPT,
  buildReflectionProcessingPrompt,
} from '@/lib/ai/prompts/reflection-coach'

interface ReflectionRequest {
  transcript: string
  subject?: string
  className?: string
  mood?: string
  goalId?: string | null
}

interface ProcessedReflection {
  summary: string
  wins: string | string[]
  challenges: string | string[]
  next_steps: string | string[]
  tags: string[]
  follow_up_questions: string[]
}

// Helper to convert bullet-point strings to arrays
function parseBulletString(input: string | string[]): string[] {
  if (Array.isArray(input)) return input
  if (!input || typeof input !== 'string') return []
  
  // Split by bullet points (•) or newlines, filter empty strings
  return input
    .split(/[•\n]/)
    .map(s => s.trim())
    .filter(s => s.length > 0)
}

export async function POST(request: NextRequest) {
  try {
    // Authenticate user
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Check subscription tier (Professional plan required)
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

    // Parse request body
    const body: ReflectionRequest = await request.json()
    const { transcript, subject, className, mood, goalId } = body

    if (!transcript || transcript.trim().length < 10) {
      return NextResponse.json(
        { error: 'Transcript is required and must be at least 10 characters' },
        { status: 400 }
      )
    }

    // Get goal context if provided
    let goalContext: string | undefined
    if (goalId) {
      const adminClient = createAdminClient()
      const { data: goal } = await adminClient
        .from('teacher_goals')
        .select('title, description')
        .eq('id', goalId)
        .eq('user_id', user.id)
        .single()

      if (goal) {
        goalContext = `${goal.title}${goal.description ? ` - ${goal.description}` : ''}`
      }
    }

    // Build prompt and call Claude
    const userPrompt = buildReflectionProcessingPrompt(
      transcript,
      subject,
      className,
      mood,
      goalContext
    )

    const response = await generateWithClaude(
      REFLECTION_PROCESSING_SYSTEM_PROMPT,
      userPrompt,
      2000
    )

    // Parse Claude's response
    let processed: ProcessedReflection
    try {
      // Clean response - remove any markdown artifacts
      const cleanContent = response.content
        .replace(/```json\s*/g, '')
        .replace(/```\s*/g, '')
        .trim()
      
      processed = JSON.parse(cleanContent)
    } catch (parseError) {
      console.error('Failed to parse Claude response:', response.content)
      return NextResponse.json(
        { error: 'Failed to process reflection - invalid AI response' },
        { status: 500 }
      )
    }

    // Generate embedding for the transcript
    let embedding: number[] | null = null
    try {
      const embeddingResult = await generateEmbedding(transcript)
      embedding = embeddingResult
    } catch (embeddingError) {
      console.error('Embedding generation failed:', embeddingError)
      // Continue without embedding - semantic search won't work but reflection saves
    }

    // Store reflection in database
    const adminClient = createAdminClient()
    
    // Parse bullet strings into arrays
    const parsedWins = parseBulletString(processed.wins)
    const parsedChallenges = parseBulletString(processed.challenges)
    const parsedNextSteps = parseBulletString(processed.next_steps)
    
    const { data: reflection, error: insertError } = await adminClient
      .from('teacher_reflections')
      .insert({
        user_id: user.id,
        raw_transcript: transcript,
        summary: processed.summary,
        wins: JSON.stringify(parsedWins),
        challenges: JSON.stringify(parsedChallenges),
        next_steps: JSON.stringify(parsedNextSteps),
        follow_up_questions: processed.follow_up_questions,
        tags: processed.tags,
        subject: subject || null,
        class_name: className || null,
        mood: mood || null,
        goal_id: goalId || null,
        embedding: embedding ? `[${embedding.join(',')}]` : null,
      })
      .select()
      .single()

    if (insertError) {
      console.error('Failed to save reflection:', insertError)
      return NextResponse.json(
        { error: 'Failed to save reflection' },
        { status: 500 }
      )
    }

    // Log API usage
    const costBreakdown = calculateCost({
      input_tokens: response.usage.input_tokens,
      output_tokens: response.usage.output_tokens,
      cache_creation_tokens: response.usage.cache_creation_input_tokens,
      cache_read_tokens: response.usage.cache_read_input_tokens,
    })

    await logApiUsage(
      user.id,
      'reflection_process',
      response.usage.input_tokens,
      response.usage.output_tokens,
      response.usage.cache_read_input_tokens || 0,
      response.usage.cache_creation_input_tokens || 0,
      costBreakdown.total_cost
    )

    return NextResponse.json({
      success: true,
      reflection: {
        id: reflection.id,
        created_at: reflection.created_at,
        summary: reflection.summary,
        wins: reflection.wins,
        challenges: reflection.challenges,
        next_steps: reflection.next_steps,
        tags: reflection.tags,
        subject: reflection.subject,
        class_name: reflection.class_name,
        mood: reflection.mood,
        follow_up_questions: processed.follow_up_questions,
      },
    })
  } catch (error) {
    console.error('Reflection API error:', error)
    return NextResponse.json(
      { error: 'Failed to process reflection' },
      { status: 500 }
    )
  }
}

// GET endpoint to fetch user's goals for the dropdown
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const adminClient = createAdminClient()
    const { data: goals, error } = await adminClient
      .from('teacher_goals')
      .select('id, title, status')
      .eq('user_id', user.id)
      .in('status', ['active', 'in_progress'])
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Failed to fetch goals:', error)
      return NextResponse.json({ error: 'Failed to fetch goals' }, { status: 500 })
    }

    return NextResponse.json({ goals: goals || [] })
  } catch (error) {
    console.error('Goals fetch error:', error)
    return NextResponse.json({ error: 'Failed to fetch goals' }, { status: 500 })
  }
}