import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import Anthropic from '@anthropic-ai/sdk'
import { handleAPIError, parseAIResponse } from '@/lib/api-utils'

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
    const { grade_level, subjects, notes } = body

    if (!subjects) {
      return NextResponse.json(
        { error: 'Subjects are required' },
        { status: 400 }
      )
    }

    const prompt = `You are creating emergency substitute teacher plans for a ${grade_level} classroom.

Subjects to cover: ${subjects}
Additional context: ${notes || 'None provided'}

Create detailed, ready-to-use substitute plans that include:

1. Morning Routine (detailed step-by-step for first 30 minutes)
2. For EACH subject in ${subjects}:
   - Lesson objective
   - Detailed activity instructions (step-by-step)
   - Materials needed
   - Time allocation
   - Assessment/completion criteria
3. Transition tips between activities
4. Afternoon routine
5. Helpful tips for the substitute about this grade level

Make it SPECIFIC, DETAILED, and ACTIONABLE. A substitute should be able to run the entire day from these plans without any additional information.

Format your response as JSON:
{
  "morningRoutine": "detailed text",
  "lessonPlans": [
    {
      "subject": "subject name",
      "objective": "what students will learn/do",
      "instructions": "step by step detailed instructions",
      "materials": "list of materials",
      "duration": "time needed",
      "assessment": "how to know students completed it"
    }
  ],
  "transitions": "tips for moving between activities",
  "afternoonRoutine": "detailed text",
  "subTips": "helpful information for the substitute"
}

Return ONLY valid JSON, no other text.`

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4000,
      messages: [{ role: 'user', content: prompt }],
    })

    const content = message.content[0]
    if (content.type !== 'text') {
      throw new Error('Unexpected response type from AI')
    }

    const plans = parseAIResponse(content.text)

    return NextResponse.json({ plans })
  } catch (error) {
    return handleAPIError(error)
  }
}