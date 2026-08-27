// app/api/emergency/incident/route.ts

export const maxDuration = 300

import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { parseAIResponse } from '@/lib/api-utils'

import { createClient } from '@/lib/supabase/server'
import { requireActiveSubscription } from '@/lib/supabase/subscription'
import { parseRequestBody } from '@/lib/validation/request'

import { generateSimple } from '@/lib/ai/deepseek'
import { recordAIUsage } from '@/lib/ai/usage'

interface IncidentReport {
  summary: string
  detailedDescription: string
  studentsInvolved: string
  immediateActions: string
  followUpRequired: string
  parentNotification: string
}

const POSTRequestSchema = z.object({
  incident_type: z.string().min(1).max(100),
  student_names: z.string().min(1).max(2_000),
  description: z.string().min(1).max(10_000),
  severity: z.string().min(1).max(50),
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

    const { incident_type, student_names, description, severity } = body

    const { data: profile } = await supabase
      .from('profiles')
      .select('full_name')
      .eq('id', user.id)
      .single()

    const teacherName = profile?.full_name || 'Teacher'

    const prompt = `You are writing a professional incident report for school records.

Incident Type: ${incident_type}

Students Involved: ${student_names}

Description: ${description}

Severity Level: ${severity}

Date/Time: ${new Date().toLocaleString()}

Reporting Teacher: ${teacherName}

Write a complete, professional incident report that includes:

1. Incident Summary (2-3 sentences of what happened)

2. Detailed Description (comprehensive account with timeline if applicable)

3. Students Involved (names and their roles in the incident)

4. Immediate Actions Taken (what the teacher did right away)

5. Follow-Up Required (what needs to happen next)

6. Parent Notification Status (whether parents need to be contacted and why)

Use professional, objective language. Be specific and factual. Include relevant details from the description provided.

Format as JSON:

{

  "summary": "brief summary",

  "detailedDescription": "comprehensive description",

  "studentsInvolved": "details about each student",

  "immediateActions": "what was done immediately",

  "followUpRequired": "next steps needed",

  "parentNotification": "parent contact plan"

}`

    const message = await generateSimple(prompt, 3000, undefined, { tier: 'pro', json: true })

    // Cost/usage audit trail. Recorded immediately after the call because
    // the OpenRouter bill is incurred here — a parse failure further down
    // does not make the spend disappear, and must not hide it from
    // api_usage. recordAIUsage never throws.
    await recordAIUsage({
      userId: user.id,
      actionType: 'document_generation',
      usage: message.usage,
      model: message.model,
      route: '/api/emergency/incident',
    })

    const content = message.content
    if (!content) {
      throw new Error('Unexpected response type')
    }

    const report = parseAIResponse<IncidentReport>(content)
    return NextResponse.json({ report })
  } catch (error) {
    console.error('Incident report error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
