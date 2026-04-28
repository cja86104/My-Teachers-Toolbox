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
  reset_type: z.string().min(1).max(100),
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



    const message = await openrouter.chat.completions.create({

      model: 'deepseek/deepseek-chat',

      max_tokens: 3000,

      messages: [{ role: 'user', content: prompt }],

    })



    const content = message.choices[0]?.message?.content || ''

    if (!content) {

      throw new Error('Unexpected response type')

    }



    const result = parseAIResponse<{ checklist: string[] }>(content)

    return NextResponse.json({ checklist: result.checklist })

  } catch (error) {

    console.error('Room reset error:', error)

    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })

  }

}