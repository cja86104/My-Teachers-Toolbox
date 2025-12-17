import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { text, target_language } = body

    // For now, provide common Spanish translations (no AI cost)
    // In production, you could integrate Google Translate API or similar
    const commonTranslations: Record<string, Record<string, string>> = {
      spanish: {
        'Please call me at your earliest convenience.': 'Por favor llámeme cuando le sea conveniente.',
        'Your child is doing great work!': '¡Su hijo(a) está haciendo un gran trabajo!',
        'I would like to schedule a conference.': 'Me gustaría programar una conferencia.',
        'Please send the signed form back to school.': 'Por favor envíe el formulario firmado a la escuela.',
        'Your child was absent today.': 'Su hijo(a) estuvo ausente hoy.',
        'Homework is due tomorrow.': 'La tarea se debe entregar mañana.',
        'Please ensure your child arrives on time.': 'Por favor asegúrese de que su hijo(a) llegue a tiempo.',
        'Thank you for your support!': '¡Gracias por su apoyo!',
      },
    }

    // Check if we have a direct translation
    const directTranslation = commonTranslations[target_language]?.[text]

    if (directTranslation) {
      return NextResponse.json({ translation: directTranslation })
    }

    // If no direct translation, return placeholder
    // In production, this would call a translation API
    return NextResponse.json({ 
      translation: `[Translation to ${target_language}]: ${text}\n\n(Note: For production, integrate Google Translate API or similar service)`
    })
  } catch (error) {
    console.error('Translation error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}