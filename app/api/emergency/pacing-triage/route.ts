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
    const { grade_level, subject, unit, days_remaining, current_lesson, lessons_left, challenges } = body

    // Simple algorithm-based suggestions (no AI needed)
    const lessonsPerDay = lessons_left / days_remaining
    const pace = lessonsPerDay > 1.5 ? 'fast' : lessonsPerDay > 1 ? 'moderate' : 'manageable'

    let suggestions = `PACING ANALYSIS:\n\n`
    suggestions += `📊 Current Situation:\n`
    suggestions += `- ${lessons_left} lessons to cover in ${days_remaining} days\n`
    suggestions += `- Need to cover ${lessonsPerDay.toFixed(1)} lessons per day\n`
    suggestions += `- Pace: ${pace.toUpperCase()}\n\n`

    if (pace === 'fast') {
      suggestions += `⚠️ RECOMMENDED STRATEGY: Combine & Condense\n\n`
      suggestions += `LESSONS TO COMBINE:\n`
      suggestions += `- Combine lessons with similar concepts into single 90-min blocks\n`
      suggestions += `- Merge practice sessions - do mixed practice instead of separate days\n`
      suggestions += `- Skip supplemental activities, focus on core content only\n\n`
      suggestions += `WHAT TO CUT:\n`
      suggestions += `- Extended projects or multi-day activities\n`
      suggestions += `- Review games (replace with quick checks)\n`
      suggestions += `- Hands-on activities that don't directly assess the standard\n\n`
      suggestions += `WHAT TO KEEP:\n`
      suggestions += `- Direct instruction on essential concepts\n`
      suggestions += `- Guided practice with immediate feedback\n`
      suggestions += `- Exit tickets to monitor understanding\n\n`
    } else if (pace === 'moderate') {
      suggestions += `✅ RECOMMENDED STRATEGY: Streamline\n\n`
      suggestions += `EFFICIENCY TIPS:\n`
      suggestions += `- Reduce transition time between activities\n`
      suggestions += `- Use bell-work and exit tickets strategically\n`
      suggestions += `- Combine some independent practice with homework\n`
      suggestions += `- Do review during morning work or centers\n\n`
      suggestions += `WHAT TO CONDENSE:\n`
      suggestions += `- Shorten introduction/review from 15min to 10min\n`
      suggestions += `- Limit practice problems to 5-7 instead of 10-15\n`
      suggestions += `- Use digital practice for immediate feedback (saves grading time)\n\n`
    } else {
      suggestions += `✅ RECOMMENDED STRATEGY: Maintain Quality\n\n`
      suggestions += `You're on track! Focus on:\n`
      suggestions += `- Ensuring deep understanding rather than rushing\n`
      suggestions += `- Building in review time for struggling students\n`
      suggestions += `- Spiraling in previous concepts during warm-ups\n`
      suggestions += `- Using extra time for differentiation\n\n`
    }

    suggestions += `DAILY SCHEDULE SUGGESTION:\n`
    suggestions += `- Warm-up/Review: 10 min\n`
    suggestions += `- Direct Instruction: 20 min\n`
    suggestions += `- Guided Practice: 15 min\n`
    suggestions += `- Independent Practice: 15 min\n`
    suggestions += `- Assessment/Exit: 5 min\n`

    if (challenges) {
      suggestions += `\n\n📌 BASED ON YOUR CHALLENGES:\n${challenges}\n`
      suggestions += `Consider:\n`
      suggestions += `- Extra scaffolding during instruction\n`
      suggestions += `- Partner work for struggling concepts\n`
      suggestions += `- Quick re-teach sessions during intervention time\n`
    }

    return NextResponse.json({ suggestions })
  } catch (error) {
    console.error('Pacing triage error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}