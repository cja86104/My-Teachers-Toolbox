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
  incident_type: z.string().min(1).max(100),
  student_names: z.string().min(1).max(5_000),
  description: z.string().min(1).max(5_000),
  severity: z.string().max(100).optional().default(''),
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



    const message = await openrouter.chat.completions.create({

      model: 'deepseek/deepseek-chat',

      max_tokens: 3000,

      messages: [{ role: 'user', content: prompt }],

    })



    const content = message.choices[0]?.message?.content || ''

    if (!content) {

      throw new Error('Unexpected response type')

    }



    const report = parseAIResponse(content)

    return NextResponse.json({ report })

  } catch (error) {

    console.error('Incident report error:', error)

    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })

  }

}