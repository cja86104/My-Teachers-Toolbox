export const maxDuration = 300

import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

import { createClient } from '@/lib/supabase/server'
import { requireActiveSubscription } from '@/lib/supabase/subscription'
import { parseRequestBody } from '@/lib/validation/request'

import { generateStreamSimple } from '@/lib/ai/deepseek'
import { recordAIUsage } from '@/lib/ai/usage'
import { toSSEStreamResponse } from '@/lib/ai/sse'



const POSTRequestSchema = z.object({
  grade_level: z.string().min(1).max(100),
  student_name: z.string().min(1).max(500),
  behavior: z.string().min(1).max(5_000),
  context: z.string().max(5_000).optional().default(''),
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

    const { grade_level, student_name, behavior, context } = body



    const prompt = `Create a behavior intervention plan for a ${grade_level} student.



Student: ${student_name}

Behavior Concern: ${behavior}

Context: ${context}



Create a comprehensive behavior plan with:



1. Target Behavior (specific, observable description)

2. Replacement Behavior (what we want them to do instead)

3. Triggers & Antecedents (what sets off this behavior based on context provided)

4. Teaching Strategies (5-7 specific strategies to teach the replacement behavior)

5. Reinforcement (specific rewards/incentives appropriate for this age)

6. Consequences (logical consequences for continued behavior)

7. Data Tracking (simple method to track progress)



Be SPECIFIC to the context provided. Reference the actual situation. Make it implementable tomorrow.



Format as JSON:

{

  "targetBehavior": "specific description",

  "replacement": "what to do instead",

  "triggers": "analysis of what causes this",

  "strategies": ["strategy 1", "strategy 2", ...],

  "rewards": "reinforcement plan",

  "consequences": "consequence plan",

  "dataTracking": "how to measure progress"

}`



    // Streamed generations report usage in OpenRouter's final SSE chunk,
    // which generateStreamWithAI awaits before closing the stream. Passing
    // this callback is the only way these four routes get into api_usage at
    // all — until usage accounting was enabled they had no token data to
    // log. The explicit undefined is the unset temperature argument.
    const textStream = await generateStreamSimple(prompt, 3000, undefined, (usage, model) =>
      recordAIUsage({
        userId: user.id,
        actionType: 'document_generation',
        usage,
        route: '/api/emergency/behavior-plan',
        model,
      }),
      { tier: 'pro' },
    )

    return toSSEStreamResponse(textStream)

  } catch (error) {

    console.error('Behavior plan error:', error)

    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })

  }

}