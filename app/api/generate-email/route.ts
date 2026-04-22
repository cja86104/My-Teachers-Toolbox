import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { parseAIResponse } from '@/lib/api-utils'
import { createClient } from '@/lib/supabase/server'
import { generateWithClaude } from '@/lib/ai/deepseek'
import { calculateCost } from '@/lib/utils/cost-calculator'
import { logApiUsage } from '@/lib/database/mutations'
import { requireActiveSubscription } from '@/lib/supabase/subscription'
import { parseRequestBody } from '@/lib/validation/request'

const POSTRequestSchema = z.object({
  template_type: z.string().min(1).max(100),
  student_name: z.string().min(1).max(500),
  context: z.string().min(1).max(5_000),
  tone: z.string().max(100).optional().default('friendly'),
})

const EMAIL_SYSTEM_PROMPT = `You are an expert elementary school teacher helping write parent communications.

Your role is to generate professional, warm, and effective parent emails.

Key principles:
1. Be specific with examples (not general statements)
2. Maintain appropriate tone (friendly, professional, concerned, or celebratory)
3. Keep emails concise (parents are busy)
4. Always include next steps or action items
5. End on a positive note when possible

Tone varies by situation but always remains professional and partnership-focused.

Output: JSON format with subject and body.`

function buildEmailPrompt(
  templateType: string,
  studentName: string,
  context: string,
  tone: string
): string {
  return `Generate a parent email for this situation:

Template Type: ${templateType}
Student Name: ${studentName}
Context/Details: ${context}
Desired Tone: ${tone}

Generate the email in this JSON format:
{
  "subject": "Email subject line",
  "body": "Full email body text with proper formatting",
  "tips": [
    "Tip 1 for using this email",
    "Tip 2"
  ]
}

Make it personal, specific, and actionable.`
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
    const {
      template_type,
      student_name,
      context,
      tone,
    } = body

    const userPrompt = buildEmailPrompt(template_type, student_name, context, tone)

    const response = await generateWithClaude(
      EMAIL_SYSTEM_PROMPT,
      userPrompt,
      1500
    )

    let emailData
    try {
      emailData = parseAIResponse(response.content)
    } catch (parseError) {
      console.error('Failed to parse AI response:', parseError)
      return NextResponse.json(
        { error: 'Failed to parse email' },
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
      'email_generation',
      response.usage.input_tokens,
      response.usage.output_tokens,
      response.usage.cache_read_input_tokens || 0,
      response.usage.cache_creation_input_tokens || 0,
      costBreakdown.total_cost
    )

    return NextResponse.json({
      success: true,
      email: emailData,
    })
  } catch (error) {
    console.error('Error generating email:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}