import { NextRequest, NextResponse } from 'next/server'
import { parseAIResponse } from '@/lib/api-utils'

import { createClient } from '@/lib/supabase/server'

import Anthropic from '@anthropic-ai/sdk'



const anthropic = new Anthropic({

  apiKey: process.env.ANTHROPIC_API_KEY,

})



export async function POST(request: NextRequest) {

  try {

    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()



    if (!user) {

      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    }



    const body = await request.json()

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



    const message = await anthropic.messages.create({

      model: 'claude-sonnet-4-20250514',

      max_tokens: 3000,

      messages: [{ role: 'user', content: prompt }],

    })



    const content = message.content[0]

    if (content.type !== 'text') {

      throw new Error('Unexpected response type')

    }



    const plan = parseAIResponse(content.text)

    return NextResponse.json({ plan })

  } catch (error) {

    console.error('Priority planner error:', error)

    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })

  }

}