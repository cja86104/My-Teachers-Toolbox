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



    const message = await anthropic.messages.create({

      model: 'claude-sonnet-4-20250514',

      max_tokens: 2000,

      messages: [{ role: 'user', content: prompt }],

    })



    const content = message.content[0]

    if (content.type !== 'text') {

      throw new Error('Unexpected response type')

    }



    const result = parseAIResponse<{ strategies: string[] }>(content.text)

    return NextResponse.json({ strategies: result.strategies })

  } catch (error) {

    console.error('Calming strategies error:', error)

    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })

  }

}