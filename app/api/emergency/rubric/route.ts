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

    const { grade_level, assignment_type, assignment_title, focus_areas } = body



    const prompt = `Create a 4-point rubric for a ${grade_level} ${assignment_type}.



Assignment: ${assignment_title}

Focus Areas: ${focus_areas || 'Standard criteria for this assignment type'}



Create a rubric with 4-6 criteria. For each criterion:

- Level 4 (Exemplary): Exceeds expectations

- Level 3 (Proficient): Meets expectations

- Level 2 (Developing): Approaching expectations

- Level 1 (Beginning): Below expectations



Make criteria SPECIFIC to this assignment and grade level. Use language appropriate for ${grade_level}. If focus areas are provided, make sure those are included as criteria.



Format as JSON:

{

  "title": "${assignment_title} Rubric",

  "criteria": [

    {

      "category": "criterion name",

      "level4": "specific description for exemplary",

      "level3": "specific description for proficient",

      "level2": "specific description for developing",

      "level1": "specific description for beginning"

    }

  ]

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



    const rubric = parseAIResponse(content.text)

    return NextResponse.json({ rubric })

  } catch (error) {

    console.error('Rubric generation error:', error)

    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })

  }

}