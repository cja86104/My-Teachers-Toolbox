export const maxDuration = 120

import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import OpenAI from 'openai'
import { parseAIResponse } from '@/lib/api-utils'
import { requireActiveSubscription } from '@/lib/supabase/subscription'
import { parseRequestBody } from '@/lib/validation/request'
import { recordAIUsage } from '@/lib/ai/usage'

const POSTRequestSchema = z.object({
  state: z.string().min(1).max(100),
  grade_level: z.string().max(100).optional(),
  subject: z.string().max(500).optional(),
  topic: z.string().max(500).optional(),
  specific_request: z.string().max(5_000).optional(),
})

// OpenRouter client for Perplexity Sonar Pro (web search enabled)
const openrouter = new OpenAI({
  apiKey: process.env.OPENROUTER_API_KEY!,
  baseURL: 'https://openrouter.ai/api/v1',
  defaultHeaders: {
    'HTTP-Referer': process.env.NEXT_PUBLIC_APP_URL || 'https://myteacherstoolbox.com',
    'X-Title': 'My Teachers Toolbox',
  },
})

// Complete list of US states and territories with their standards frameworks
const STATE_STANDARDS_INFO: Record<string, { name: string; framework: string; abbreviation: string; doeDomain: string }> = {
  'alabama': { name: 'Alabama', framework: 'Alabama Course of Study', abbreviation: 'AL', doeDomain: 'alsde.edu' },
  'alaska': { name: 'Alaska', framework: 'Alaska Content Standards', abbreviation: 'AK', doeDomain: 'education.alaska.gov' },
  'arizona': { name: 'Arizona', framework: 'Arizona Academic Standards', abbreviation: 'AZ', doeDomain: 'azed.gov' },
  'arkansas': { name: 'Arkansas', framework: 'Arkansas Academic Standards', abbreviation: 'AR', doeDomain: 'dese.ade.arkansas.gov' },
  'california': { name: 'California', framework: 'California Common Core State Standards', abbreviation: 'CA', doeDomain: 'cde.ca.gov' },
  'colorado': { name: 'Colorado', framework: 'Colorado Academic Standards', abbreviation: 'CO', doeDomain: 'cde.state.co.us' },
  'connecticut': { name: 'Connecticut', framework: 'Connecticut Core Standards', abbreviation: 'CT', doeDomain: 'portal.ct.gov/sde' },
  'delaware': { name: 'Delaware', framework: 'Delaware Content Standards', abbreviation: 'DE', doeDomain: 'doe.k12.de.us' },
  'florida': { name: 'Florida', framework: 'Florida BEST Standards (B.E.S.T.)', abbreviation: 'FL', doeDomain: 'fldoe.org' },
  'georgia': { name: 'Georgia', framework: 'Georgia Standards of Excellence (GSE)', abbreviation: 'GA', doeDomain: 'georgiastandards.org' },
  'hawaii': { name: 'Hawaii', framework: 'Hawaii Common Core Standards', abbreviation: 'HI', doeDomain: 'hawaiipublicschools.org' },
  'idaho': { name: 'Idaho', framework: 'Idaho Content Standards', abbreviation: 'ID', doeDomain: 'sde.idaho.gov' },
  'illinois': { name: 'Illinois', framework: 'Illinois Learning Standards', abbreviation: 'IL', doeDomain: 'isbe.net' },
  'indiana': { name: 'Indiana', framework: 'Indiana Academic Standards', abbreviation: 'IN', doeDomain: 'doe.in.gov' },
  'iowa': { name: 'Iowa', framework: 'Iowa Core Standards', abbreviation: 'IA', doeDomain: 'educateiowa.gov' },
  'kansas': { name: 'Kansas', framework: 'Kansas College and Career Ready Standards', abbreviation: 'KS', doeDomain: 'ksde.org' },
  'kentucky': { name: 'Kentucky', framework: 'Kentucky Academic Standards', abbreviation: 'KY', doeDomain: 'education.ky.gov' },
  'louisiana': { name: 'Louisiana', framework: 'Louisiana Student Standards', abbreviation: 'LA', doeDomain: 'louisianabelieves.com' },
  'maine': { name: 'Maine', framework: 'Maine Learning Results', abbreviation: 'ME', doeDomain: 'maine.gov/doe' },
  'maryland': { name: 'Maryland', framework: 'Maryland College and Career Ready Standards', abbreviation: 'MD', doeDomain: 'marylandpublicschools.org' },
  'massachusetts': { name: 'Massachusetts', framework: 'Massachusetts Curriculum Frameworks', abbreviation: 'MA', doeDomain: 'doe.mass.edu' },
  'michigan': { name: 'Michigan', framework: 'Michigan Academic Standards', abbreviation: 'MI', doeDomain: 'michigan.gov/mde' },
  'minnesota': { name: 'Minnesota', framework: 'Minnesota Academic Standards', abbreviation: 'MN', doeDomain: 'education.mn.gov' },
  'mississippi': { name: 'Mississippi', framework: 'Mississippi College and Career Readiness Standards', abbreviation: 'MS', doeDomain: 'mdek12.org' },
  'missouri': { name: 'Missouri', framework: 'Missouri Learning Standards', abbreviation: 'MO', doeDomain: 'dese.mo.gov' },
  'montana': { name: 'Montana', framework: 'Montana Content Standards', abbreviation: 'MT', doeDomain: 'opi.mt.gov' },
  'nebraska': { name: 'Nebraska', framework: 'Nebraska College and Career Ready Standards', abbreviation: 'NE', doeDomain: 'education.ne.gov' },
  'nevada': { name: 'Nevada', framework: 'Nevada Academic Content Standards', abbreviation: 'NV', doeDomain: 'doe.nv.gov' },
  'new_hampshire': { name: 'New Hampshire', framework: 'New Hampshire College and Career Ready Standards', abbreviation: 'NH', doeDomain: 'education.nh.gov' },
  'new_jersey': { name: 'New Jersey', framework: 'New Jersey Student Learning Standards', abbreviation: 'NJ', doeDomain: 'nj.gov/education' },
  'new_mexico': { name: 'New Mexico', framework: 'New Mexico Content Standards', abbreviation: 'NM', doeDomain: 'webnew.ped.state.nm.us' },
  'new_york': { name: 'New York', framework: 'New York State Learning Standards', abbreviation: 'NY', doeDomain: 'nysed.gov' },
  'north_carolina': { name: 'North Carolina', framework: 'North Carolina Standard Course of Study', abbreviation: 'NC', doeDomain: 'dpi.nc.gov' },
  'north_dakota': { name: 'North Dakota', framework: 'North Dakota Content Standards', abbreviation: 'ND', doeDomain: 'nd.gov/dpi' },
  'ohio': { name: 'Ohio', framework: "Ohio's Learning Standards", abbreviation: 'OH', doeDomain: 'education.ohio.gov' },
  'oklahoma': { name: 'Oklahoma', framework: 'Oklahoma Academic Standards', abbreviation: 'OK', doeDomain: 'sde.ok.gov' },
  'oregon': { name: 'Oregon', framework: 'Oregon State Standards', abbreviation: 'OR', doeDomain: 'oregon.gov/ode' },
  'pennsylvania': { name: 'Pennsylvania', framework: 'Pennsylvania Core Standards', abbreviation: 'PA', doeDomain: 'education.pa.gov' },
  'rhode_island': { name: 'Rhode Island', framework: 'Rhode Island Core Standards', abbreviation: 'RI', doeDomain: 'ride.ri.gov' },
  'south_carolina': { name: 'South Carolina', framework: 'South Carolina College and Career Ready Standards', abbreviation: 'SC', doeDomain: 'ed.sc.gov' },
  'south_dakota': { name: 'South Dakota', framework: 'South Dakota Content Standards', abbreviation: 'SD', doeDomain: 'doe.sd.gov' },
  'tennessee': { name: 'Tennessee', framework: 'Tennessee Academic Standards', abbreviation: 'TN', doeDomain: 'tn.gov/education' },
  'texas': { name: 'Texas', framework: 'Texas Essential Knowledge and Skills (TEKS)', abbreviation: 'TX', doeDomain: 'tea.texas.gov' },
  'utah': { name: 'Utah', framework: 'Utah Core Standards', abbreviation: 'UT', doeDomain: 'schools.utah.gov' },
  'vermont': { name: 'Vermont', framework: 'Vermont Learning Standards', abbreviation: 'VT', doeDomain: 'education.vermont.gov' },
  'virginia': { name: 'Virginia', framework: 'Virginia Standards of Learning (SOL)', abbreviation: 'VA', doeDomain: 'doe.virginia.gov' },
  'washington': { name: 'Washington', framework: 'Washington State Learning Standards', abbreviation: 'WA', doeDomain: 'k12.wa.us' },
  'west_virginia': { name: 'West Virginia', framework: 'West Virginia College and Career Readiness Standards', abbreviation: 'WV', doeDomain: 'wvde.us' },
  'wisconsin': { name: 'Wisconsin', framework: 'Wisconsin Academic Standards', abbreviation: 'WI', doeDomain: 'dpi.wi.gov' },
  'wyoming': { name: 'Wyoming', framework: 'Wyoming Content and Performance Standards', abbreviation: 'WY', doeDomain: 'edu.wyoming.gov' },
  'district_of_columbia': { name: 'District of Columbia', framework: 'DC Common Core State Standards', abbreviation: 'DC', doeDomain: 'osse.dc.gov' },
}

export async function POST(request: NextRequest) {
  const startTime = Date.now()
  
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
    const { state, grade_level, subject, topic, specific_request } = body

    const stateInfo = STATE_STANDARDS_INFO[state.toLowerCase().replace(/\s+/g, '_')]
    if (!stateInfo) {
      return NextResponse.json({ error: 'Invalid state' }, { status: 400 })
    }

    // Build search query for web search
    const searchTerms = [
      stateInfo.name,
      stateInfo.framework,
      grade_level ? `grade ${grade_level}` : 'elementary K-5',
      subject || '',
      topic || '',
      'academic standards',
      'current',
    ].filter(Boolean).join(' ')

    const systemPrompt = `You are an expert educational standards researcher. Your job is to search the web and find CURRENT, ACCURATE educational standards for the specified state.

CRITICAL INSTRUCTIONS:
1. SEARCH THE WEB to find the most current ${stateInfo.framework} standards
2. Look for standards on official state education department websites (${stateInfo.doeDomain})
3. Prioritize standards documents from 2020 or later
4. Return REAL standard codes exactly as they appear in official documents
5. If you find the actual standard codes and text, use those exact codes
6. If standards have been recently updated, note the year of the current standards

STATE INFORMATION:
- State: ${stateInfo.name}
- Standards Framework: ${stateInfo.framework}
- State Abbreviation: ${stateInfo.abbreviation}
- Official DOE Website: ${stateInfo.doeDomain}

RESPONSE FORMAT - Return ONLY a valid JSON object:
{
  "state": "${stateInfo.name}",
  "framework": "${stateInfo.framework}",
  "standards_year": "year of current standards (e.g., 2023)",
  "standards": [
    {
      "code": "exact standard code from official documents",
      "text": "full standard text",
      "grade": "grade level",
      "subject": "subject area",
      "category": "strand/domain/cluster",
      "kid_friendly": "student-friendly explanation",
      "teaching_tips": ["practical tip 1", "practical tip 2"]
    }
  ],
  "notes": "important information about these standards including any recent changes",
  "source_info": "direct URL or official source where teachers can verify these standards"
}

ACCURACY REQUIREMENTS:
- Standard codes MUST match the format used by ${stateInfo.name} (e.g., for Texas use TEKS format like "111.4.b.4.A", for Florida use BEST format, etc.)
- Do NOT use Common Core codes for states that have their own standards
- Include the actual text of the standard, not paraphrased versions
- If you cannot find exact information for a specific grade/subject, say so clearly`

    const userMessage = `Search the web for current ${stateInfo.name} ${stateInfo.framework} standards:

Grade Level: ${grade_level || 'Elementary (K-5)'}
Subject: ${subject || 'All core subjects'}
${topic ? `Topic/Concept: ${topic}` : ''}
${specific_request ? `Specific Request: ${specific_request}` : ''}

Search terms to use: ${searchTerms}

Find and return the most current, accurate standards with their official codes. Search official state education websites and standards databases.`

    // Use Perplexity Sonar Pro for web search capability
    const response = await openrouter.chat.completions.create({
      model: 'perplexity/sonar-pro',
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

    // perplexity/sonar-pro, not DeepSeek. At $3/$15 per million tokens against
    // DeepSeek's $0.32/$0.89 this is by some distance the most expensive route
    // in the product — roughly $0.06 a call versus $0.003 — so the model is
    // named explicitly and priced from MODEL_PRICING. Recording it at the
    // default rate would understate this route by about twentyfold.
    //
    // Logged before the empty-content check below: a response we could not use
    // was still billed, and dropping it here is exactly how spend goes missing.
    //
    // cost_usd is null because this route calls OpenRouter through the OpenAI
    // SDK, which does not send the usage-accounting flag that makes OpenRouter
    // return its own cost figure. The rate table is the source of truth here.
    await recordAIUsage({
      userId: user.id,
      actionType: 'document_generation',
      usage: {
        input_tokens: response.usage?.prompt_tokens ?? 0,
        output_tokens: response.usage?.completion_tokens ?? 0,
        cache_creation_input_tokens: 0,
        cache_read_input_tokens: 0,
        cost_usd: null,
      },
      route: '/api/standards/search',
      model: 'perplexity/sonar-pro',
    })

    const content = response.choices[0]?.message?.content || ''
    if (!content) {
      throw new Error('No response from AI')
    }

    const data = parseAIResponse<Record<string, unknown>>(content)

    const processingTime = Date.now() - startTime

    return NextResponse.json({
      ...data,
      search_enabled: true,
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
  try {
    const states = Object.entries(STATE_STANDARDS_INFO).map(([key, info]) => ({
      value: key,
      label: info.name,
      framework: info.framework,
      abbreviation: info.abbreviation,
    }))

    return NextResponse.json({ states })
  } catch (error) {
    console.error('Standards GET error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch states list' },
      { status: 500 }
    )
  }
}
