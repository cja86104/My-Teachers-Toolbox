import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { parseAIResponse } from '@/lib/api-utils'
import { createClient } from '@/lib/supabase/server'
import { requireActiveSubscription } from '@/lib/supabase/subscription'
import { generateWithClaude } from '@/lib/ai/deepseek'
import { calculateCost } from '@/lib/utils/cost-calculator'
import { logApiUsage } from '@/lib/database/mutations'
import { parseRequestBody } from '@/lib/validation/request'

const POSTRequestSchema = z.object({
  scenario: z.string().min(1).max(5_000),
  context: z.string().max(5_000).optional().default(''),
  grade_level: z.string().min(1).max(100),
})

const EMERGENCY_SYSTEM_PROMPT = `You are an expert elementary school teacher providing emergency classroom solutions.

Your role is to provide IMMEDIATE, PRACTICAL solutions for urgent classroom situations.

Key principles:
1. Give solutions that work RIGHT NOW (not long-term strategies)
2. Be specific with step-by-step instructions
3. Include time estimates for each solution
4. Provide 3-5 options of varying approaches
5. Include materials needed (or state "no materials")
6. Add quick tips from veteran teachers

Tone: Calm, supportive, like a mentor teacher helping in a crisis.

Output: JSON format with clear structure.`

function buildEmergencyPrompt(scenario: string, context: string, gradeLevel: string): string {
  return `Emergency Scenario: ${scenario}

Grade Level: ${gradeLevel}
${context ? `Additional Context: ${context}` : ''}

Generate immediate solutions in this JSON format:
{
  "scenario": "${scenario}",
  "solutions": [
    {
      "title": "Quick solution name",
      "description": "Brief description",
      "duration_minutes": 10,
      "instructions": [
        "Step 1",
        "Step 2",
        "Step 3"
      ],
      "materials_needed": ["item1", "item2"],
      "tips": [
        "Pro tip 1",
        "Pro tip 2"
      ]
    }
  ]
}

Provide 3-5 different solution approaches.`
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const subscriptionBlock = await requireActiveSubscription(supabase, user.id)
    if (subscriptionBlock) return subscriptionBlock

    const { data: body, response: invalid } = await parseRequestBody(
      request,
      POSTRequestSchema,
    )
    if (invalid) return invalid
    const { scenario, context, grade_level } = body

    const userPrompt = buildEmergencyPrompt(scenario, context, grade_level)

    const response = await generateWithClaude(
      EMERGENCY_SYSTEM_PROMPT,
      userPrompt,
      2000
    )

    let solutions: { solutions: string[] }
    try {
      solutions = parseAIResponse<{ solutions: string[] }>(response.content)
    } catch (parseError) {
      console.error('Failed to parse AI response:', parseError)
      return NextResponse.json(
        { error: 'Failed to parse solutions' },
        { status: 500 }
      )
    }

    const costBreakdown = calculateCost({
      input_tokens: response.usage.input_tokens,
      output_tokens: response.usage.output_tokens,
      cache_creation_tokens: response.usage.cache_creation_input_tokens,
      cache_read_tokens: response.usage.cache_read_input_tokens,
    })

    await logApiUsage(
      user.id,
      'emergency_solution',
      response.usage.input_tokens,
      response.usage.output_tokens,
      response.usage.cache_read_input_tokens || 0,
      response.usage.cache_creation_input_tokens || 0,
      costBreakdown.total_cost
    )

    return NextResponse.json({
      success: true,
      solutions: solutions.solutions,
    })
  } catch (error) {
    console.error('Error generating emergency solution:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}