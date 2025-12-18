import { NextRequest, NextResponse } from 'next/server'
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
    const { grade_level, email_type, student_name, specific_details, tone } = body

    const { data: profile } = await supabase
      .from('profiles')
      .select('full_name')
      .eq('id', user.id)
      .single()

    const teacherName = profile?.full_name || 'Teacher'

    const prompt = `Write a professional parent email for a ${grade_level} teacher.

Student Name: ${student_name}
Email Purpose: ${email_type}
Specific Details: ${specific_details || 'None provided'}
Desired Tone: ${tone}
Teacher Name: ${teacherName}

Write a complete, ready-to-send email with:
- Appropriate subject line
- Professional greeting
- Clear, specific content that addresses the purpose and incorporates the details provided
- Professional closing with teacher signature

Tone should be ${tone === 'warm' ? 'warm and friendly' : tone === 'professional' ? 'professional and formal' : tone === 'direct' ? 'direct and clear' : 'empathetic and supportive'}.

IMPORTANT: Use the SPECIFIC DETAILS provided. Don't write generic content. Reference actual information about ${student_name} and the situation described.

Return ONLY the complete email text, ready to copy and send.`

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 2000,
      messages: [{ role: 'user', content: prompt }],
    })

    const content = message.content[0]
    if (content.type !== 'text') {
      throw new Error('Unexpected response type')
    }

    const email = content.text
    return NextResponse.json({ email })
  } catch (error) {
    console.error('Email generation error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}