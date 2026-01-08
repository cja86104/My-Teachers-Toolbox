import { NextRequest, NextResponse } from 'next/server'
import { parseAIResponse } from '@/lib/api-utils'

import { createClient } from '@/lib/supabase/server'

import OpenAI from 'openai'



const openrouter = new OpenAI({
  apiKey: process.env.OPENROUTER_API_KEY!,
  baseURL: 'https://openrouter.ai/api/v1',
  defaultHeaders: {
    'HTTP-Referer': process.env.NEXT_PUBLIC_SITE_URL || 'https://myteacherstoolbox.com',
    'X-Title': 'My Teachers Toolbox',
  },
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



    const message = await openrouter.chat.completions.create({

      model: 'deepseek/deepseek-r1-distill-llama-70b',

      max_tokens: 3000,

      messages: [{ role: 'user', content: prompt }],

    })



    const content = message.choices[0]?.message?.content || ''

    if (!content) {

      throw new Error('Unexpected response type')

    }



    const rubric = parseAIResponse(content)

    return NextResponse.json({ rubric })

  } catch (error) {

    console.error('Rubric generation error:', error)

    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })

  }

}