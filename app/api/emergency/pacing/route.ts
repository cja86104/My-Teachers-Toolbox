export const maxDuration = 120

import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { parseAIResponse } from '@/lib/api-utils'
import { createClient } from '@/lib/supabase/server'
import { requireActiveSubscription } from '@/lib/supabase/subscription'
import { generateWithAI } from '@/lib/ai/deepseek'
import { recordAIUsage } from '@/lib/ai/usage'
import { toSSEResponse } from '@/lib/ai/sse'
import { getCurriculumContext } from '@/lib/database/curriculum'
import { parseRequestBody } from '@/lib/validation/request'

const POSTRequestSchema = z.object({
  grade_level: z.string().min(1).max(100),
  subject: z.string().min(1).max(500),
  time_period: z.string().min(1).max(100),
  current_unit: z.string().max(500).optional().default(''),
})

const PACING_SYSTEM_PROMPT = `You are an expert curriculum pacing specialist. Your job is to create realistic, classroom-ready pacing guides.

CRITICAL: You must respond with ONLY valid JSON. No markdown, no code blocks, no explanations.

IMPORTANT: If the teacher has provided curriculum documents, pacing guides, or curriculum maps, you MUST use those as your PRIMARY source. The teacher's district curriculum and uploaded pacing guides take ABSOLUTE priority over generic suggestions.`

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
    const { grade_level, subject, time_period, current_unit } = body

    // Fetch curriculum context for this user, grade, and subject
    let curriculumSection = ""
    try {
      const curriculumContext = await getCurriculumContext({
        userId: user.id,
        gradeLevel: grade_level,
        subject: subject,
        maxDocumentTextLength: 35000,
      })

      if (curriculumContext.stats.hasContent) {
        curriculumSection = `
${curriculumContext.promptText}

**CRITICAL: USE THE TEACHER'S CURRICULUM ABOVE!**
- If there is a pacing guide in the documents, follow it exactly
- Use the standards from their curriculum maps
- Follow the unit sequence from their curriculum
- Reference their specific unit names and content

`
      }
    } catch (curriculumError) {
      console.error("Error fetching curriculum context:", curriculumError)
    }

    const prompt = `Create a realistic pacing guide for a ${grade_level} ${subject} class.

Time Period: ${time_period}
Current Unit/Topic: ${current_unit}
${curriculumSection}
Create a detailed pacing guide that includes:

1. Weekly Breakdown (what to cover each week)
2. For each week:
   - Main topics/skills
   - Estimated time allocation
   - Key standards addressed ${curriculumSection ? "(USE STANDARDS FROM CURRICULUM CONTEXT ABOVE)" : ""}
   - Assessment checkpoints
3. Catch-up time built in
4. Adjustment suggestions for if you fall behind

Make it realistic for actual classroom pacing, accounting for assemblies, testing, and real-world interruptions.

Format as JSON:
{
  "weeklyBreakdown": [
    {
      "week": "Week 1",
      "topics": ["topic 1", "topic 2"],
      "timeAllocation": "description",
      "standards": ["standard codes"],
      "assessments": ["assessment types"]
    }
  ],
  "catchUpTime": "when and how to build in catch-up time",
  "adjustmentTips": "what to do if behind schedule"
}`


    const response = await generateWithAI(PACING_SYSTEM_PROMPT, prompt, 3000, undefined, { tier: 'lite', json: true })

    // Cost/usage audit trail. Recorded immediately after the call because
    // the OpenRouter bill is incurred here — a parse failure further down
    // does not make the spend disappear, and must not hide it from
    // api_usage. recordAIUsage never throws.
    await recordAIUsage({
      userId: user.id,
      actionType: 'document_generation',
      usage: response.usage,
      model: response.model,
      route: '/api/emergency/pacing',
    })

    const content = response.content || ''
    if (!content) {
      throw new Error('Unexpected response type')
    }

    const guide = parseAIResponse(content)

    return toSSEResponse(JSON.stringify({
      guide,
      curriculum_used: curriculumSection.length > 0,
    }))
  } catch (error) {
    console.error('Pacing guide error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
