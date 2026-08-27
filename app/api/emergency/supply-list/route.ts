export const maxDuration = 120

import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { parseAIResponse } from '@/lib/api-utils'

import { createClient } from '@/lib/supabase/server'

import { generateSimple } from '@/lib/ai/deepseek'
import { recordAIUsage } from '@/lib/ai/usage'
import { requireActiveSubscription } from '@/lib/supabase/subscription'
import { parseRequestBody } from '@/lib/validation/request'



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



    const message = await generateSimple(prompt, 3000, undefined, { tier: 'lite', json: true })

    // Cost/usage audit trail. Recorded immediately after the call because
    // the OpenRouter bill is incurred here — a parse failure further down
    // does not make the spend disappear, and must not hide it from
    // api_usage. recordAIUsage never throws.
    await recordAIUsage({
      userId: user.id,
      actionType: 'document_generation',
      usage: message.usage,
      model: message.model,
      route: '/api/emergency/supply-list',
    })



    const content = message.content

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