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
  meeting_type: z.string().min(1).max(100),
  data_type: z.string().min(1).max(100),
  data_points: z.string().min(1).max(5_000),
  context: z.string().max(5_000).optional().default(''),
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

    const { grade_level, meeting_type, data_type, data_points, context } = body



    const prompt = `Analyze this data for a ${grade_level} ${meeting_type} meeting.



Data Type: ${data_type}

Data Points: ${data_points}

Additional Context: ${context || 'None provided'}



Create a comprehensive data meeting preparation packet with:



1. Key Findings (3-5 main takeaways from the data)

2. Areas of Concern (3-5 specific concerns with evidence from the data)

3. Success Areas (3-5 bright spots with evidence from the data)

4. Recommended Next Steps (4-6 concrete, specific action items)

5. Discussion Questions (5-7 questions to guide the meeting)



ANALYZE THE ACTUAL DATA PROVIDED. Reference specific numbers, percentages, or trends mentioned. Don't give generic responses.



Format as JSON:

{

  "keyFindings": ["finding 1 with specific data", "finding 2 with specific data", ...],

  "concernAreas": ["concern 1 with evidence", "concern 2 with evidence", ...],

  "successAreas": ["success 1 with evidence", "success 2 with evidence", ...],

  "nextSteps": ["specific action 1", "specific action 2", ...],

  "discussionQuestions": ["question 1", "question 2", ...]

}`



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
      route: '/api/emergency/data-meeting',
    })



    const content = message.content

    if (!content) {

      throw new Error('Unexpected response type')

    }



    const summary = parseAIResponse(content)

    return NextResponse.json({ summary })

  } catch (error) {

    console.error('Data meeting prep error:', error)

    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })

  }

}