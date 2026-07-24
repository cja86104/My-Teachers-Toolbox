export const maxDuration = 120

import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { generateWithAI } from '@/lib/ai/deepseek'
import { toSSEResponse } from '@/lib/ai/sse'
import { generateEmbedding } from '@/lib/ai/embeddings'
import { calculateCost, type TokenUsage } from '@/lib/utils/cost-calculator'
import { logApiUsage } from '@/lib/ai/usage'
import { requireActiveSubscription } from '@/lib/supabase/subscription'
import { parseRequestBody } from '@/lib/validation/request'
import { parseAndValidateAIResponse } from '@/lib/validation/ai-response'
import {
  REFLECTION_PROCESSING_SYSTEM_PROMPT,
  buildReflectionProcessingPrompt,
} from '@/lib/ai/prompts/reflection-coach'

const POSTRequestSchema = z.object({
  transcript: z.string().min(10).max(50_000),
  subject: z.string().max(500).optional(),
  className: z.string().max(500).optional(),
  mood: z.string().max(100).optional(),
  goalId: z.string().max(100).nullable().optional(),
})

// Shape the reflection-coach system prompt asks the model to return.
// wins / challenges / next_steps are unioned because the model sometimes
// returns a bullet-delimited string and sometimes a pre-split array;
// parseBulletString below normalises both.
const ProcessedReflectionSchema = z
  .object({
    summary: z.string(),
    wins: z.union([z.string(), z.array(z.string())]),
    challenges: z.union([z.string(), z.array(z.string())]),
    next_steps: z.union([z.string(), z.array(z.string())]),
    tags: z.array(z.string()),
    follow_up_questions: z.array(z.string()),
  })
  .passthrough()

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

    // Check subscription — active paid or valid trial required
    const subscriptionBlock = await requireActiveSubscription(supabase, user.id)
    if (subscriptionBlock) return subscriptionBlock

    // Parse request body
    const { data: body, response: invalid } = await parseRequestBody(
      request,
      POSTRequestSchema,
    )
    if (invalid) return invalid
    const { transcript, subject, className, mood, goalId } = body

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

    const response = await generateWithAI(
      REFLECTION_PROCESSING_SYSTEM_PROMPT,
      userPrompt,
      2000
    )

    // Parse and validate the model's JSON output. A 502 is returned on
    // either malformed JSON or schema drift; parseAndValidateAIResponse
    // logs the raw prefix and schema errors for observability.
    const { data: processed, response: aiInvalid } = parseAndValidateAIResponse(
      response.content,
      ProcessedReflectionSchema,
      'ai/reflection',
    )
    if (aiInvalid) return aiInvalid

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

    const tokens: TokenUsage = {
      input_tokens: response.usage.input_tokens,
      output_tokens: response.usage.output_tokens,
      cache_creation_tokens: response.usage.cache_creation_input_tokens,
      cache_read_tokens: response.usage.cache_read_input_tokens,
    }
    const costBreakdown = calculateCost(tokens)

    await logApiUsage(user.id, 'ai_refinement', tokens, costBreakdown.total_cost)

    return toSSEResponse(JSON.stringify({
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
      },
      followUpQuestions: processed.follow_up_questions,
    }))
  } catch (error) {
    console.error('Reflection API error:', error)
    return NextResponse.json(
      { error: 'Failed to process reflection' },
      { status: 500 }
    )
  }
}

// GET endpoint to fetch user's goals for the dropdown
export async function GET() {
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
