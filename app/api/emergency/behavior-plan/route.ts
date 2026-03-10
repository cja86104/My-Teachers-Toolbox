import { NextRequest, NextResponse } from 'next/server'
import { parseAIResponse } from '@/lib/api-utils'

import { createClient } from '@/lib/supabase/server'
import { requireActiveSubscription } from '@/lib/supabase/subscription'

import OpenAI from 'openai'



const openrouter = new OpenAI({
  apiKey: process.env.OPENROUTER_API_KEY!,
  baseURL: 'https://openrouter.ai/api/v1',
  defaultHeaders: {
    'HTTP-Referer': process.env.NEXT_PUBLIC_SITE_URL || 'https://myteacherstoolbox.com',
    'X-Title': 'My Teachers Toolbox',
  },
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



    const body = await request.json()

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



    const message = await openrouter.chat.completions.create({

      model: 'qwen/qwen3-coder-30b-a3b-instruct',

      max_tokens: 3000,

      messages: [{ role: 'user', content: prompt }],

    })



    const content = message.choices[0]?.message?.content || ''

    if (!content) {

      throw new Error('Unexpected response type')

    }



    const plan = parseAIResponse(content)

    return NextResponse.json({ plan })

  } catch (error) {

    console.error('Behavior plan error:', error)

    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })

  }

}