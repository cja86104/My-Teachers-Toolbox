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



    const message = await anthropic.messages.create({

      model: 'claude-sonnet-4-20250514',

      max_tokens: 3000,

      messages: [{ role: 'user', content: prompt }],

    })



    const content = message.content[0]

    if (content.type !== 'text') {

      throw new Error('Unexpected response type')

    }



    const summary = parseAIResponse(content.text)

    return NextResponse.json({ summary })

  } catch (error) {

    console.error('Data meeting prep error:', error)

    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })

  }

}