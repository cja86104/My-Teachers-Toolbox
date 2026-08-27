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
  time_available: z.string().min(1).max(100),
  subjects: z.string().min(1).max(5_000),
  current_situation: z.string().min(1).max(5_000),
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

    const { grade_level, time_available, subjects, current_situation } = body



    const prompt = `You're helping a ${grade_level} teacher who is behind on planning.



Time Available: ${time_available}

Subjects to Plan: ${subjects}

Current Situation: ${current_situation}



Create a ruthlessly prioritized action plan that:



1. Identifies the 3 MUST-DO items (non-negotiable, students need this tomorrow)

2. Identifies 3 SHOULD-DO items (important but can adapt if needed)

3. Identifies what to CUT or simplify (be honest about what can wait)

4. Gives time estimates for each priority item

5. Suggests quick shortcuts or resources for each item



Be realistic about time. ${time_available} is ALL the time available.



Format as JSON:

{

  "mustDo": [

    {

      "task": "specific task",

      "why": "why this is critical",

      "timeNeeded": "realistic estimate",

      "quickWin": "fastest way to complete this"

    }

  ],

  "shouldDo": [

    {

      "task": "specific task",

      "why": "why this matters",

      "timeNeeded": "realistic estimate",

      "adaptation": "how to simplify if needed"

    }

  ],

  "canWait": [

    "what can be postponed and why"

  ]

}`



    const message = await generateSimple(prompt, 3000, undefined, { tier: 'lite', json: true })

    // Cost/usage audit trail. Recorded immediately after the call because
    // the OpenRouter bill is incurred here — a parse failure further down
    // does not make the spend disappear, and must not hide it from
    // api_usage. recordAIUsage never throws.
    await recordAIUsage({
      userId: user.id,
      actionType: 'document_generation',
      usage: message.usage,
      model: message.model,
      route: '/api/emergency/priority',
    })



    const content = message.content

    if (!content) {

      throw new Error('Unexpected response type')

    }



    const plan = parseAIResponse(content)

    return NextResponse.json({ plan })

  } catch (error) {

    console.error('Priority planner error:', error)

    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })

  }

}