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
  referral_type: z.string().min(1).max(100),
  student_name: z.string().min(1).max(500),
  concern_details: z.string().min(1).max(5_000),
  urgency: z.string().max(100).optional().default(''),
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

    const { grade_level, referral_type, student_name, concern_details, urgency } = body



    const { data: profile } = await supabase

      .from('profiles')

      .select('full_name')

      .eq('id', user.id)

      .single()



    const teacherName = profile?.full_name || 'Teacher'

    const today = new Date().toLocaleDateString()



    const prompt = `Create a professional student referral form.



Student: ${student_name}

Grade: ${grade_level}

Referral Type: ${referral_type}

Concern Details: ${concern_details}

Urgency: ${urgency}

Teacher: ${teacherName}

Date: ${today}



Generate a complete, professional referral that includes:



1. Student Information (formatted header with all relevant info)

2. Reason for Referral (comprehensive description based on concern details provided)

3. Interventions Already Tried (specific strategies based on the concerns and grade level)

4. Support Requested (what help is needed, specific to referral type)

5. Urgency Level (formatted with appropriate emphasis)



Make it SPECIFIC to ${student_name}, the concerns described, and appropriate for ${referral_type}.

Use professional language. Reference the actual concern details provided.



Format as JSON:

{

  "studentInfo": "formatted student header info",

  "concernDescription": "detailed reason for referral based on concerns provided",

  "interventionsTried": "specific interventions already attempted",

  "supportRequested": "specific support being requested",

  "urgencyLevel": "formatted urgency with description"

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



    const form = parseAIResponse(content)

    return NextResponse.json({ form })

  } catch (error) {

    console.error('Referral template error:', error)

    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })

  }

}