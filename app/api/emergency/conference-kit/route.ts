export const maxDuration = 120

import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

import { createClient } from '@/lib/supabase/server'

import { generateStreamSimple } from '@/lib/ai/deepseek'
import { recordAIUsage } from '@/lib/ai/usage'
import { toSSEStreamResponse } from '@/lib/ai/sse'
import { requireActiveSubscription } from '@/lib/supabase/subscription'
import { parseRequestBody } from '@/lib/validation/request'



const POSTRequestSchema = z.object({
  grade_level: z.string().min(1).max(100),
  student_name: z.string().min(1).max(500),
  conference_type: z.string().min(1).max(100),
  key_topics: z.string().min(1).max(5_000),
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

    const { grade_level, student_name, conference_type, key_topics } = body



    const { data: profile } = await supabase

      .from('profiles')

      .select('full_name')

      .eq('id', user.id)

      .single()



    const teacherName = profile?.full_name || 'Teacher'



    const prompt = `Create a comprehensive parent-teacher conference preparation kit.



Conference Details:

- Student Name: ${student_name}

- Grade Level: ${grade_level}

- Conference Type: ${conference_type}

- Key Topics to Discuss: ${key_topics}

- Teacher Name: ${teacherName}

- Date: ${new Date().toLocaleDateString()}



Generate a detailed conference prep kit with:



1. Agenda (6-8 specific items with time allocations) - SPECIFIC to this student and topics

2. Key Talking Points (5-7 main points) - Address the specific topics provided

3. Strengths to Highlight (3-5 specific strengths) - Based on grade level and topics mentioned

4. Concerns to Address (3-5 concerns) - Based on the key topics provided

5. Questions to Ask Parents (5-7 thoughtful questions) - SPECIFIC to this situation

6. Action Steps (4-6 concrete next steps) - Actionable items for after the conference



CRITICAL: Make everything SPECIFIC to ${student_name}, ${grade_level}, ${conference_type}, and the topics: ${key_topics}. 

Do NOT use generic templates. Reference the actual information provided.



Format as JSON:

{

  "agenda": ["specific item 1", "specific item 2", ...],

  "talkingPoints": ["specific point 1", "specific point 2", ...],

  "strengthsToHighlight": ["specific strength 1", "specific strength 2", ...],

  "concernsToAddress": ["specific concern 1", "specific concern 2", ...],

  "questionsToAsk": ["specific question 1", "specific question 2", ...],

  "actionSteps": ["specific action 1", "specific action 2", ...]

}`



    // Streamed generations report usage in OpenRouter's final SSE chunk,
    // which generateStreamWithAI awaits before closing the stream. Passing
    // this callback is the only way these four routes get into api_usage at
    // all — until usage accounting was enabled they had no token data to
    // log. The explicit undefined is the unset temperature argument.
    const textStream = await generateStreamSimple(prompt, 4000, undefined, (usage, model) =>
      recordAIUsage({
        userId: user.id,
        actionType: 'document_generation',
        usage,
        route: '/api/emergency/conference-kit',
        model,
      }),
      { tier: 'bilingual' },
    )

    return toSSEStreamResponse(textStream)

  } catch (error) {

    console.error('Conference kit error:', error)

    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })

  }

}