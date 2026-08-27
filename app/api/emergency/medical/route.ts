export const maxDuration = 300

import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { parseAIResponse } from '@/lib/api-utils'

import { createClient } from '@/lib/supabase/server'

import { generateSimple } from '@/lib/ai/deepseek'
import { recordAIUsage } from '@/lib/ai/usage'
import { requireActiveSubscription } from '@/lib/supabase/subscription'
import { parseRequestBody } from '@/lib/validation/request'



const POSTRequestSchema = z.object({
  student_name: z.string().min(1).max(500),
  grade_level: z.string().min(1).max(100),
  incident_type: z.string().min(1).max(100),
  symptoms: z.string().min(1).max(5_000),
  actions_taken: z.string().min(1).max(5_000),
  parent_contacted: z.boolean().optional().default(false),
  notes: z.string().max(5_000).optional().default(''),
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

    const { student_name, grade_level, incident_type, symptoms, actions_taken, parent_contacted, notes } = body



    const { data: profile } = await supabase

      .from('profiles')

      .select('full_name')

      .eq('id', user.id)

      .single()



    const teacherName = profile?.full_name || 'Teacher'

    const timestamp = new Date().toLocaleString()



    const prompt = `Create a professional medical/health log entry for school records.



Student: ${student_name}

Grade: ${grade_level}

Incident Type: ${incident_type}

Symptoms/Observations: ${symptoms}

Actions Taken: ${actions_taken}

Parent Contacted: ${parent_contacted ? 'Yes' : 'No'}

Additional Notes: ${notes || 'None'}

Reporting Teacher: ${teacherName}

Date/Time: ${timestamp}



Generate a complete, professional medical log entry with:



1. Incident Summary (concise overview)

2. Student Presentation (detailed observation of symptoms/condition)

3. Actions Taken (step-by-step what was done)

4. Parent Communication (details of contact or why not contacted)

5. Follow-Up Required (what needs to happen next)

6. Recommendations (any suggestions for monitoring or accommodations)



Use professional, objective medical documentation language. Be specific and factual.



Format as JSON:

{

  "summary": "brief incident summary",

  "studentPresentation": "detailed observation",

  "actionsTaken": "what was done step by step",

  "parentCommunication": "parent contact details",

  "followUpRequired": "next steps needed",

  "recommendations": "monitoring or accommodation suggestions"

}`



    const message = await generateSimple(prompt, 2500, undefined, { tier: 'pro', json: true })

    // Cost/usage audit trail. Recorded immediately after the call because
    // the OpenRouter bill is incurred here — a parse failure further down
    // does not make the spend disappear, and must not hide it from
    // api_usage. recordAIUsage never throws.
    await recordAIUsage({
      userId: user.id,
      actionType: 'document_generation',
      usage: message.usage,
      model: message.model,
      route: '/api/emergency/medical',
    })



    const content = message.content

    if (!content) {

      throw new Error('Unexpected response type')

    }



    const log = parseAIResponse(content)

    return NextResponse.json({ log })

  } catch (error) {

    console.error('Medical log error:', error)

    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })

  }

}