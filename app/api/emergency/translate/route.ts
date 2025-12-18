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
    const { text, target_language } = body

    const languageNames: Record<string, string> = {
      spanish: 'Spanish',
      chinese: 'Simplified Chinese',
      vietnamese: 'Vietnamese',
      arabic: 'Arabic',
      french: 'French',
      korean: 'Korean',
      tagalog: 'Tagalog',
      russian: 'Russian',
    }

    const languageName = languageNames[target_language] || target_language

    const prompt = `Translate the following English text to ${languageName}.

English text:
${text}

Provide ONLY the translation in ${languageName}. No explanations, no notes, no English text. Just the translation.

The translation should:
- Be appropriate for parent communication from a school
- Use formal/polite language
- Be accurate and natural-sounding to native speakers`

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 2000,
      messages: [{ role: 'user', content: prompt }],
    })

    const content = message.content[0]
    if (content.type !== 'text') {
      throw new Error('Unexpected response type')
    }

    const translation = content.text
    return NextResponse.json({ translation })
  } catch (error) {
    console.error('Translation error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}