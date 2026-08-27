export const maxDuration = 120

import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { parseAIResponse } from '@/lib/api-utils'

import { createClient } from '@/lib/supabase/server'

import { generateSimple } from '@/lib/ai/deepseek'
import { recordAIUsage } from '@/lib/ai/usage'
import { requireActiveSubscription } from '@/lib/supabase/subscription'
import { parseRequestBody } from '@/lib/validation/request'



const POSTRequestSchema = z.object({
  grade_level: z.string().min(1).max(100),
  issue: z.string().min(1).max(500),
  description: z.string().min(1).max(5_000),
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

    const { grade_level, issue, description } = body



    const prompt = `You're helping a ${grade_level} teacher reset their classroom.



Issue Type: ${issue}

Situation: ${description}



Provide a three-tiered action plan:



1. IMMEDIATE (Do This NOW) - 3-5 actions to take in the next 5 minutes to stabilize

2. THIS WEEK - 3-5 strategies to implement this week to improve the situation

3. LONG-TERM - 3-5 systemic changes to prevent this from happening again



Be SPECIFIC to the situation described. Reference the actual details provided. Give concrete, actionable steps, not generic advice.



Format as JSON:

{

  "immediate": ["action 1", "action 2", "action 3"],

  "thisWeek": ["strategy 1", "strategy 2", "strategy 3"],

  "longTerm": ["change 1", "change 2", "change 3"]

}`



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
      route: '/api/emergency/reset-toolkit',
    })



    const content = message.content

    if (!content) {

      throw new Error('Unexpected response type')

    }



    const strategies = parseAIResponse(content)

    return NextResponse.json({ strategies })

  } catch (error) {

    console.error('Reset toolkit error:', error)

    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })

  }

}