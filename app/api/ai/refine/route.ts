import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { requireActiveSubscription } from '@/lib/supabase/subscription'
import { generateWithClaude } from '@/lib/ai/deepseek'
import { calculateCost } from '@/lib/utils/cost-calculator'
import { logApiUsage } from '@/lib/database/mutations'
import { parseRequestBody } from '@/lib/validation/request'

const POSTRequestSchema = z.object({
  content: z.string().min(1).max(50_000),
  modification: z.string().min(1).max(100),
  style: z.string().max(100).optional(),
  length: z.string().max(100).optional(),
  customInstruction: z.string().max(2_000).optional(),
  contentType: z.string().max(100).optional().default('general'),
})

const REFINE_SYSTEM_PROMPT = `You are an expert content editor helping teachers refine their educational content.

Your task is to modify the provided content according to the user's instructions while:
1. Maintaining the core message and information
2. Keeping it appropriate for the educational context
3. Preserving any formatting structure (sections, bullet points, etc.)
4. Making the requested changes clearly and completely

Be precise and make only the changes requested. Do not add unnecessary content.`

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const subscriptionBlock = await requireActiveSubscription(supabase, user.id)
    if (subscriptionBlock) return subscriptionBlock

    const { data: body, response: invalid } = await parseRequestBody(
      request,
      POSTRequestSchema,
    )
    if (invalid) return invalid
    const {
      content,
      modification,
      style,
      length,
      customInstruction,
      contentType,
    } = body

    // Build the modification instruction
    let instruction = ''

    if (modification === 'style' && style) {
      const styleInstructions: Record<string, string> = {
        formal: 'Rewrite this in a more formal, professional tone. Use complete sentences and proper grammar.',
        casual: 'Rewrite this in a friendly, conversational tone. Make it warm and approachable.',
        detailed: 'Expand this with more specific details, examples, and explanations. Add depth where appropriate.',
        brief: 'Condense this to be more concise. Keep only the essential information. Remove redundancy.',
        enthusiastic: 'Rewrite this with an upbeat, enthusiastic tone. Add energy and excitement.',
        simple: 'Simplify the language. Use shorter sentences and simpler words. Make it easy to understand.',
      }
      instruction = styleInstructions[style] || `Adjust the tone to be more ${style}.`
    } else if (modification === 'length' && length) {
      const lengthInstructions: Record<string, string> = {
        shorter: 'Make this about 50% shorter. Keep the key points but remove extra details.',
        longer: 'Expand this to about 50% longer. Add more details, examples, or explanations.',
        'much-shorter': 'Reduce this to just the essential points. Make it as concise as possible.',
        'much-longer': 'Significantly expand this with additional details, examples, context, and explanations.',
      }
      instruction = lengthInstructions[length] || `Adjust the length to be ${length}.`
    } else if (modification === 'custom' && customInstruction) {
      instruction = customInstruction
    } else if (modification === 'regenerate') {
      instruction = 'Regenerate this content with a fresh approach. Keep the same topic and purpose but present it differently.'
    } else {
      return NextResponse.json({ error: 'Invalid modification type' }, { status: 400 })
    }

    // Add content type context
    const contextMap: Record<string, string> = {
      newsletter: 'This is a parent newsletter. Keep it appropriate for parent communication.',
      lesson_plan: 'This is part of a lesson plan. Keep it practical and classroom-ready.',
      activity: 'This is a classroom activity. Keep it engaging and age-appropriate.',
      email: 'This is a parent email. Keep it professional yet warm.',
      general: 'This is educational content for teachers.',
    }

    const contextNote = contextMap[contentType] || contextMap.general

    const userPrompt = `${contextNote}

Here is the original content:
---
${content}
---

Please modify this content according to these instructions:
${instruction}

Return ONLY the modified content, no explanations or preamble.`

    const response = await generateWithClaude(
      REFINE_SYSTEM_PROMPT,
      userPrompt,
      4000
    )

    // Log API usage
    const costBreakdown = calculateCost({
      input_tokens: response.usage.input_tokens,
      output_tokens: response.usage.output_tokens,
      cache_creation_tokens: response.usage.cache_creation_input_tokens,
      cache_read_tokens: response.usage.cache_read_input_tokens,
    })

    await logApiUsage(
      user.id,
      'content_refine',
      response.usage.input_tokens,
      response.usage.output_tokens,
      response.usage.cache_read_input_tokens || 0,
      response.usage.cache_creation_input_tokens || 0,
      costBreakdown.total_cost
    )

    return NextResponse.json({
      success: true,
      content: response.content,
      usage: response.usage,
    })
  } catch (error) {
    console.error('Refine API error:', error)
    return NextResponse.json({ error: 'Failed to refine content' }, { status: 500 })
  }
}
