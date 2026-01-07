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

    const { grade_level, reset_type } = body



    const prompt = `Create a detailed room reset checklist for a ${grade_level} classroom.



Reset Type: ${reset_type}



Generate a comprehensive, actionable checklist with:

- 4-6 sections appropriate for ${reset_type}

- 5-8 specific tasks per section

- Tasks appropriate for ${grade_level} classroom setup

- Logical order of operations



Tasks should be specific and actionable (not vague like "clean up"). Include details where helpful.



Format as JSON:

{

  "checklist": [

    {

      "title": "Section Name",

      "tasks": ["specific task 1", "specific task 2", ...]

    }

  ]

}



Provide 4-6 sections with 5-8 tasks each.`



    const message = await anthropic.messages.create({

      model: 'claude-sonnet-4-20250514',

      max_tokens: 3000,

      messages: [{ role: 'user', content: prompt }],

    })



    const content = message.content[0]

    if (content.type !== 'text') {

      throw new Error('Unexpected response type')

    }



    const result = parseAIResponse<{ checklist: string[] }>(content.text)

    return NextResponse.json({ checklist: result.checklist })

  } catch (error) {

    console.error('Room reset error:', error)

    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })

  }

}