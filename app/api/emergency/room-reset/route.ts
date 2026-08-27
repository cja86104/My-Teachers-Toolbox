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
      route: '/api/emergency/room-reset',
    })



    const content = message.content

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