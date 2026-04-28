export const maxDuration = 120

import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { parseAIResponse } from '@/lib/api-utils'

import { createClient } from '@/lib/supabase/server'

import OpenAI from 'openai'
import { requireActiveSubscription } from '@/lib/supabase/subscription'
import { parseRequestBody } from '@/lib/validation/request'



const openrouter = new OpenAI({
  apiKey: process.env.OPENROUTER_API_KEY!,
  baseURL: 'https://openrouter.ai/api/v1',
  defaultHeaders: {
    'HTTP-Referer': process.env.NEXT_PUBLIC_SITE_URL || 'https://myteacherstoolbox.com',
    'X-Title': 'My Teachers Toolbox',
  },
})

const POSTRequestSchema = z.object({
  grade_level: z.string().min(1).max(100),
  list_type: z.string().min(1).max(100),
  specific_need: z.string().max(5_000).optional().default(''),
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



    const message = await openrouter.chat.completions.create({

      model: 'deepseek/deepseek-chat',

      max_tokens: 3000,

      messages: [{ role: 'user', content: prompt }],

    })



    const content = message.choices[0]?.message?.content || ''

    if (!content) {

      throw new Error('Unexpected response type')

    }



    const result = parseAIResponse<{ list: string[] }>(content)

    return NextResponse.json({ list: result.list })

  } catch (error) {

    console.error('Supply list error:', error)

    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })

  }

}