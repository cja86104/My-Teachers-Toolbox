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
  coverage_type: z.string().min(1).max(100),
  date: z.string().min(1).max(100),
  time_needed: z.string().min(1).max(100),
  reason: z.string().min(1).max(5_000),
  special_instructions: z.string().max(5_000).optional().default(''),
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

    const { grade_level, coverage_type, date, time_needed, reason, special_instructions } = body



    const { data: profile } = await supabase

      .from('profiles')

      .select('full_name')

      .eq('id', user.id)

      .single()



    const teacherName = profile?.full_name || 'Teacher'



    const prompt = `Create a professional coverage request for a ${grade_level} teacher.



Coverage Details:

- Teacher Name: ${teacherName}

- Grade Level: ${grade_level}

- Coverage Type: ${coverage_type}

- Date: ${date}

- Time Needed: ${time_needed}

- Reason: ${reason}

- Special Instructions: ${special_instructions || 'None'}



Generate a complete, professional coverage request with:



1. Request Summary (brief overview)

2. Schedule Details (when coverage is needed)

3. Class Information (what the covering teacher needs to know)

4. Lesson Plans Summary (what students should be doing)

5. Special Notes (any important information about students, routines, etc.)

6. Emergency Contact (how to reach the teacher if needed)



Make it clear, professional, and complete. Include all details provided.



Format as JSON:

{

  "summary": "brief request summary",

  "scheduleDetails": "when coverage is needed",

  "classInfo": "essential class information",

  "lessonPlans": "what students will be doing",

  "specialNotes": "important notes for covering teacher",

  "emergencyContact": "contact information"

}`



    const message = await generateSimple(prompt, 2500, undefined, { tier: 'lite', json: true })

    // Cost/usage audit trail. Recorded immediately after the call because
    // the OpenRouter bill is incurred here — a parse failure further down
    // does not make the spend disappear, and must not hide it from
    // api_usage. recordAIUsage never throws.
    await recordAIUsage({
      userId: user.id,
      actionType: 'document_generation',
      usage: message.usage,
      model: message.model,
      route: '/api/emergency/coverage',
    })



    const content = message.content

    if (!content) {

      throw new Error('Unexpected response type')

    }



    const request_data = parseAIResponse(content)

    return NextResponse.json({ coverage: request_data })

  } catch (error) {

    console.error('Coverage request error:', error)

    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })

  }

}