import { NextRequest, NextResponse } from 'next/server'
import { parseAIResponse } from '@/lib/api-utils'

import { createClient } from '@/lib/supabase/server'

import Anthropic from '@anthropic-ai/sdk'



const anthropic = new Anthropic({

  apiKey: process.env.ANTHROPIC_API_KEY,

})



export async function POST(request: NextRequest) {

  try {

    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()



    if (!user) {

      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    }



    const body = await request.json()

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



    const message = await anthropic.messages.create({

      model: 'claude-sonnet-4-20250514',

      max_tokens: 3000,

      messages: [{ role: 'user', content: prompt }],

    })



    const content = message.content[0]

    if (content.type !== 'text') {

      throw new Error('Unexpected response type')

    }



    const report = parseAIResponse(content.text)

    return NextResponse.json({ report })

  } catch (error) {

    console.error('Incident report error:', error)

    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })

  }

}