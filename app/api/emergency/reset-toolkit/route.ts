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



    const message = await anthropic.messages.create({

      model: 'claude-sonnet-4-20250514',

      max_tokens: 2000,

      messages: [{ role: 'user', content: prompt }],

    })



    const content = message.content[0]

    if (content.type !== 'text') {

      throw new Error('Unexpected response type')

    }



    const strategies = parseAIResponse(content.text)

    return NextResponse.json({ strategies })

  } catch (error) {

    console.error('Reset toolkit error:', error)

    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })

  }

}