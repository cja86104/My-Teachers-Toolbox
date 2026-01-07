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

    const { grade_level, list_type, specific_need } = body



    const prompt = `Create a comprehensive supply list for a ${grade_level} classroom.



List Type: ${list_type}

Specific Need: ${specific_need}



Generate a detailed, organized supply list with:

- 4-6 categories appropriate for ${list_type}

- 6-10 specific items per category

- Items appropriate for ${grade_level}

- Consider ${specific_need} (budget-friendly options, bulk quantities, premium quality, etc.)



Make it practical and comprehensive. Include specific quantities where helpful.



Format as JSON:

{

  "list": [

    {

      "category": "category name",

      "items": ["specific item 1", "specific item 2", ...]

    }

  ]

}



Provide 4-6 categories with 6-10 items each.`



    const message = await anthropic.messages.create({

      model: 'claude-sonnet-4-20250514',

      max_tokens: 3000,

      messages: [{ role: 'user', content: prompt }],

    })



    const content = message.content[0]

    if (content.type !== 'text') {

      throw new Error('Unexpected response type')

    }



    const result = parseAIResponse<{ list: string[] }>(content.text)

    return NextResponse.json({ list: result.list })

  } catch (error) {

    console.error('Supply list error:', error)

    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })

  }

}