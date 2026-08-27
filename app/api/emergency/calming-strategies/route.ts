// app/api/emergency/calming-strategies/route.ts

export const maxDuration = 120

import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { parseAIResponse } from '@/lib/api-utils'

import { createClient } from '@/lib/supabase/server'
import { requireActiveSubscription } from '@/lib/supabase/subscription'
import { parseRequestBody } from '@/lib/validation/request'

import { generateSimple } from '@/lib/ai/deepseek'
import { recordAIUsage } from '@/lib/ai/usage'

interface Strategy {
  title: string
  duration: string
  description: string
}

const POSTRequestSchema = z.object({
  grade_level: z.string().min(1).max(100),
  situation: z.string().min(1).max(5_000),
  time_available: z.string().min(1).max(100),
})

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

    const { grade_level, situation, time_available } = body

    const prompt = `Provide calming strategies for a ${grade_level} student experiencing ${situation}.

Time Available: ${time_available} minutes

Generate 3 different calming strategies that:

- Are age-appropriate for ${grade_level}

- Can be completed in ${time_available} minutes or less

- Are specific to helping with ${situation}

- Include step-by-step instructions

- Are practical for a classroom setting

Each strategy should be distinct and use different approaches (breathing, movement, sensory, cognitive, etc).

Format as JSON:

{

  "strategies": [

    {

      "title": "strategy name",

      "duration": "X minutes",

      "description": "Step-by-step instructions:\n1. ...\n2. ...\n3. ..."

    }

  ]

}

Provide exactly 3 strategies.`

    const message = await generateSimple(prompt, 2000, undefined, { tier: 'lite', json: true })

    // Cost/usage audit trail. Recorded immediately after the call because
    // the OpenRouter bill is incurred here — a parse failure further down
    // does not make the spend disappear, and must not hide it from
    // api_usage. recordAIUsage never throws.
    await recordAIUsage({
      userId: user.id,
      actionType: 'document_generation',
      usage: message.usage,
      model: message.model,
      route: '/api/emergency/calming-strategies',
    })

    const content = message.content
    if (!content) {
      throw new Error('Unexpected response type')
    }

    const result = parseAIResponse<{ strategies: Strategy[] }>(content)
    return NextResponse.json({ strategies: result.strategies })
  } catch (error) {
    console.error('Calming strategies error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
