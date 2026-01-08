import { NextRequest, NextResponse } from 'next/server'
import { parseAIResponse } from '@/lib/api-utils'

import { createClient } from '@/lib/supabase/server'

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



    const body = await request.json()

    const { grade_level, subject, time_period, current_unit } = body



    const prompt = `Create a realistic pacing guide for a ${grade_level} ${subject} class.



Time Period: ${time_period}

Current Unit/Topic: ${current_unit}



Create a detailed pacing guide that includes:



1. Weekly Breakdown (what to cover each week)

2. For each week:

   - Main topics/skills

   - Estimated time allocation

   - Key standards addressed

   - Assessment checkpoints

3. Catch-up time built in

4. Adjustment suggestions for if you fall behind



Make it realistic for actual classroom pacing, accounting for assemblies, testing, and real-world interruptions.



Format as JSON:

{

  "weeklyBreakdown": [

    {

      "week": "Week 1",

      "topics": ["topic 1", "topic 2"],

      "timeAllocation": "description",

      "standards": ["standard codes"],

      "assessments": ["assessment types"]

    }

  ],

  "catchUpTime": "when and how to build in catch-up time",

  "adjustmentTips": "what to do if behind schedule"

}`



    const message = await openrouter.chat.completions.create({

      model: 'deepseek/deepseek-r1-distill-llama-70b',

      max_tokens: 3000,

      messages: [{ role: 'user', content: prompt }],

    })



    const content = message.choices[0]?.message?.content || ''

    if (!content) {

      throw new Error('Unexpected response type')

    }



    const guide = parseAIResponse(content)

    return NextResponse.json({ guide })

  } catch (error) {

    console.error('Pacing guide error:', error)

    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })

  }

}