export const maxDuration = 300

import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { parseAIResponse } from '@/lib/api-utils'
import { createClient } from '@/lib/supabase/server'
import { generateWithAI } from '@/lib/ai/deepseek'
import { recordAIUsage } from '@/lib/ai/usage'
import { toSSEResponse } from '@/lib/ai/sse'
import { getCurriculumContext } from '@/lib/database/curriculum'
import { requireActiveSubscription } from '@/lib/supabase/subscription'
import { parseRequestBody } from '@/lib/validation/request'

const POSTRequestSchema = z.object({
  grade_level: z.string().min(1).max(100),
  subject: z.string().max(500).optional(),
  assignment_type: z.string().min(1).max(100),
  assignment_title: z.string().min(1).max(500),
  focus_areas: z.string().max(5_000).optional(),
})

const RUBRIC_SYSTEM_PROMPT = `You are an expert assessment specialist. Your job is to create clear, grade-appropriate rubrics that are aligned to standards.

CRITICAL: You must respond with ONLY valid JSON. No markdown, no code blocks, no explanations.

IMPORTANT: If the teacher has provided curriculum documents or curriculum maps, use the standards from those documents to inform the rubric criteria. The teacher's district curriculum takes priority.`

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
    const { grade_level, subject, assignment_type, assignment_title, focus_areas } = body

    // Fetch curriculum context for this user, grade, and subject
    let curriculumSection = ""
    try {
      const curriculumContext = await getCurriculumContext({
        userId: user.id,
        gradeLevel: grade_level,
        subject: subject,
        maxDocumentTextLength: 20000,
      })

      if (curriculumContext.stats.hasContent) {
        curriculumSection = `
${curriculumContext.promptText}

**ALIGN RUBRIC TO CURRICULUM ABOVE!**
- Use standards from the teacher's curriculum to inform criteria
- Reference specific skills and expectations from their documents
- Ensure rubric language matches their curriculum framework

`
      }
    } catch (curriculumError) {
      console.error("Error fetching curriculum context:", curriculumError)
    }

    const prompt = `Create a 4-point rubric for a ${grade_level} ${assignment_type}.

Assignment: ${assignment_title}
${subject ? `Subject: ${subject}` : ''}
Focus Areas: ${focus_areas || 'Standard criteria for this assignment type'}
${curriculumSection}
Create a rubric with 4-6 criteria. For each criterion:
- Level 4 (Exemplary): Exceeds expectations
- Level 3 (Proficient): Meets expectations
- Level 2 (Developing): Approaching expectations
- Level 1 (Beginning): Below expectations

Make criteria SPECIFIC to this assignment and grade level. Use language appropriate for ${grade_level}.${curriculumSection ? ' Align criteria to the standards in the curriculum context above.' : ''} If focus areas are provided, make sure those are included as criteria.

Format as JSON:
{
  "title": "${assignment_title} Rubric",
  "standards_aligned": ["list any specific standards this rubric addresses"],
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


    const response = await generateWithAI(RUBRIC_SYSTEM_PROMPT, prompt, 3000, undefined, { tier: 'pro', json: true })

    // Cost/usage audit trail. Recorded immediately after the call because
    // the OpenRouter bill is incurred here — a parse failure further down
    // does not make the spend disappear, and must not hide it from
    // api_usage. recordAIUsage never throws.
    await recordAIUsage({
      userId: user.id,
      actionType: 'document_generation',
      usage: response.usage,
      model: response.model,
      route: '/api/emergency/rubric',
    })

    const content = response.content || ''
    if (!content) {
      throw new Error('Unexpected response type')
    }

    const rubric = parseAIResponse(content)

    return toSSEResponse(JSON.stringify({
      rubric,
      curriculum_used: curriculumSection.length > 0,
    }))
  } catch (error) {
    console.error('Rubric generation error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
