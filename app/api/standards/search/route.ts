import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import OpenAI from 'openai'
import { parseAIResponse } from '@/lib/api-utils'

const openrouter = new OpenAI({
  apiKey: process.env.OPENROUTER_API_KEY!,
  baseURL: 'https://openrouter.ai/api/v1',
})

// Complete list of US states and territories with their standards frameworks
const STATE_STANDARDS_INFO: Record<string, { name: string; framework: string; abbreviation: string }> = {
  'alabama': { name: 'Alabama', framework: 'Alabama Course of Study', abbreviation: 'AL' },
  'alaska': { name: 'Alaska', framework: 'Alaska Content Standards', abbreviation: 'AK' },
  'arizona': { name: 'Arizona', framework: 'Arizona Academic Standards', abbreviation: 'AZ' },
  'arkansas': { name: 'Arkansas', framework: 'Arkansas Academic Standards', abbreviation: 'AR' },
  'california': { name: 'California', framework: 'California Common Core State Standards', abbreviation: 'CA' },
  'colorado': { name: 'Colorado', framework: 'Colorado Academic Standards', abbreviation: 'CO' },
  'connecticut': { name: 'Connecticut', framework: 'Connecticut Core Standards', abbreviation: 'CT' },
  'delaware': { name: 'Delaware', framework: 'Delaware Content Standards', abbreviation: 'DE' },
  'florida': { name: 'Florida', framework: 'Florida BEST Standards (B.E.S.T.)', abbreviation: 'FL' },
  'georgia': { name: 'Georgia', framework: 'Georgia Standards of Excellence (GSE)', abbreviation: 'GA' },
  'hawaii': { name: 'Hawaii', framework: 'Hawaii Common Core Standards', abbreviation: 'HI' },
  'idaho': { name: 'Idaho', framework: 'Idaho Content Standards', abbreviation: 'ID' },
  'illinois': { name: 'Illinois', framework: 'Illinois Learning Standards', abbreviation: 'IL' },
  'indiana': { name: 'Indiana', framework: 'Indiana Academic Standards', abbreviation: 'IN' },
  'iowa': { name: 'Iowa', framework: 'Iowa Core Standards', abbreviation: 'IA' },
  'kansas': { name: 'Kansas', framework: 'Kansas College and Career Ready Standards', abbreviation: 'KS' },
  'kentucky': { name: 'Kentucky', framework: 'Kentucky Academic Standards', abbreviation: 'KY' },
  'louisiana': { name: 'Louisiana', framework: 'Louisiana Student Standards', abbreviation: 'LA' },
  'maine': { name: 'Maine', framework: 'Maine Learning Results', abbreviation: 'ME' },
  'maryland': { name: 'Maryland', framework: 'Maryland College and Career Ready Standards', abbreviation: 'MD' },
  'massachusetts': { name: 'Massachusetts', framework: 'Massachusetts Curriculum Frameworks', abbreviation: 'MA' },
  'michigan': { name: 'Michigan', framework: 'Michigan Academic Standards', abbreviation: 'MI' },
  'minnesota': { name: 'Minnesota', framework: 'Minnesota Academic Standards', abbreviation: 'MN' },
  'mississippi': { name: 'Mississippi', framework: 'Mississippi College and Career Readiness Standards', abbreviation: 'MS' },
  'missouri': { name: 'Missouri', framework: 'Missouri Learning Standards', abbreviation: 'MO' },
  'montana': { name: 'Montana', framework: 'Montana Content Standards', abbreviation: 'MT' },
  'nebraska': { name: 'Nebraska', framework: 'Nebraska College and Career Ready Standards', abbreviation: 'NE' },
  'nevada': { name: 'Nevada', framework: 'Nevada Academic Content Standards', abbreviation: 'NV' },
  'new_hampshire': { name: 'New Hampshire', framework: 'New Hampshire College and Career Ready Standards', abbreviation: 'NH' },
  'new_jersey': { name: 'New Jersey', framework: 'New Jersey Student Learning Standards', abbreviation: 'NJ' },
  'new_mexico': { name: 'New Mexico', framework: 'New Mexico Content Standards', abbreviation: 'NM' },
  'new_york': { name: 'New York', framework: 'New York State Learning Standards', abbreviation: 'NY' },
  'north_carolina': { name: 'North Carolina', framework: 'North Carolina Standard Course of Study', abbreviation: 'NC' },
  'north_dakota': { name: 'North Dakota', framework: 'North Dakota Content Standards', abbreviation: 'ND' },
  'ohio': { name: 'Ohio', framework: "Ohio's Learning Standards", abbreviation: 'OH' },
  'oklahoma': { name: 'Oklahoma', framework: 'Oklahoma Academic Standards', abbreviation: 'OK' },
  'oregon': { name: 'Oregon', framework: 'Oregon State Standards', abbreviation: 'OR' },
  'pennsylvania': { name: 'Pennsylvania', framework: 'Pennsylvania Core Standards', abbreviation: 'PA' },
  'rhode_island': { name: 'Rhode Island', framework: 'Rhode Island Core Standards', abbreviation: 'RI' },
  'south_carolina': { name: 'South Carolina', framework: 'South Carolina College and Career Ready Standards', abbreviation: 'SC' },
  'south_dakota': { name: 'South Dakota', framework: 'South Dakota Content Standards', abbreviation: 'SD' },
  'tennessee': { name: 'Tennessee', framework: 'Tennessee Academic Standards', abbreviation: 'TN' },
  'texas': { name: 'Texas', framework: 'Texas Essential Knowledge and Skills (TEKS)', abbreviation: 'TX' },
  'utah': { name: 'Utah', framework: 'Utah Core Standards', abbreviation: 'UT' },
  'vermont': { name: 'Vermont', framework: 'Vermont Learning Standards', abbreviation: 'VT' },
  'virginia': { name: 'Virginia', framework: 'Virginia Standards of Learning (SOL)', abbreviation: 'VA' },
  'washington': { name: 'Washington', framework: 'Washington State Learning Standards', abbreviation: 'WA' },
  'west_virginia': { name: 'West Virginia', framework: 'West Virginia College and Career Readiness Standards', abbreviation: 'WV' },
  'wisconsin': { name: 'Wisconsin', framework: 'Wisconsin Academic Standards', abbreviation: 'WI' },
  'wyoming': { name: 'Wyoming', framework: 'Wyoming Content and Performance Standards', abbreviation: 'WY' },
  'district_of_columbia': { name: 'District of Columbia', framework: 'DC Common Core State Standards', abbreviation: 'DC' },
}

export async function POST(request: NextRequest) {
  const startTime = Date.now()
  
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { state, grade_level, subject, topic, specific_request } = body

    if (!state) {
      return NextResponse.json({ error: 'State is required' }, { status: 400 })
    }

    const stateInfo = STATE_STANDARDS_INFO[state.toLowerCase().replace(/\s+/g, '_')]
    if (!stateInfo) {
      return NextResponse.json({ error: 'Invalid state' }, { status: 400 })
    }

    const systemPrompt = `You are an expert educational standards specialist with comprehensive knowledge of K-12 academic standards across all 50 US states. Your role is to provide ACCURATE, CURRENT educational standards.

CRITICAL REQUIREMENTS:
1. NEVER reference any standards, curriculum, or content from before 2018. All content must be current (2018 or later).
2. You must provide REAL, ACCURATE standards for the specified state
3. Standards must match the state's official framework - DO NOT use Common Core for states that don't use it
4. Include the EXACT standard codes used by that state
5. If you're uncertain about a specific standard code, clearly indicate this
6. Always prioritize accuracy over completeness

STATE INFORMATION:
- State: ${stateInfo.name}
- Standards Framework: ${stateInfo.framework}
- Abbreviation: ${stateInfo.abbreviation}

RESPONSE FORMAT:
Return a JSON object with this structure:
{
  "state": "${stateInfo.name}",
  "framework": "${stateInfo.framework}",
  "standards": [
    {
      "code": "exact standard code",
      "text": "full standard text",
      "grade": "grade level",
      "subject": "subject area",
      "category": "strand or domain if applicable",
      "kid_friendly": "simple explanation for students",
      "teaching_tips": ["tip 1", "tip 2"]
    }
  ],
  "notes": "any important notes about these standards or recent changes",
  "source_info": "where teachers can verify these standards"
}

If you cannot find exact standards for the request, explain what you know and provide the closest relevant standards while being transparent about limitations.`

    const userMessage = `Find ${stateInfo.name} ${stateInfo.framework} standards for:
${grade_level ? `Grade Level: ${grade_level}` : 'Grade Level: Not specified (provide K-5 elementary options)'}
${subject ? `Subject: ${subject}` : 'Subject: Not specified'}
${topic ? `Topic/Concept: ${topic}` : ''}
${specific_request ? `Specific Request: ${specific_request}` : ''}

Provide the most relevant and accurate standards. Include standard codes, full text, and teaching tips.`

    const response = await openrouter.chat.completions.create({
      model: 'qwen/qwen3-coder-30b-a3b-instruct',
      max_tokens: 4096,
      messages: [
        {
          role: 'system',
          content: systemPrompt,
        },
        {
          role: 'user',
          content: userMessage
        }
      ],
    })

    const content = response.choices[0]?.message?.content || ''
    if (!content) {
      throw new Error('Unexpected response type')
    }

    const data = parseAIResponse<Record<string, unknown>>(content)

    const processingTime = Date.now() - startTime

    return NextResponse.json({
      ...data,
      usage: {
        input_tokens: response.usage?.prompt_tokens || 0,
        output_tokens: response.usage?.completion_tokens || 0,
        cache_creation_input_tokens: 0,
        cache_read_input_tokens: 0,
        processing_time_ms: processingTime,
      }
    })

  } catch (error) {
    console.error('Standards search error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to search standards' },
      { status: 500 }
    )
  }
}

// GET endpoint to return list of states
export async function GET() {
  const states = Object.entries(STATE_STANDARDS_INFO).map(([key, info]) => ({
    value: key,
    label: info.name,
    framework: info.framework,
    abbreviation: info.abbreviation,
  }))

  return NextResponse.json({ states })
}
