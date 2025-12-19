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



    const message = await anthropic.messages.create({

      model: 'claude-sonnet-4-20250514',

      max_tokens: 2500,

      messages: [{ role: 'user', content: prompt }],

    })



    const content = message.content[0]

    if (content.type !== 'text') {

      throw new Error('Unexpected response type')

    }



    const request_data = parseAIResponse(content.text)

    return NextResponse.json({ coverage: request_data })

  } catch (error) {

    console.error('Coverage request error:', error)

    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })

  }

}