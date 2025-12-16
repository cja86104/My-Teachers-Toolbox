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
    const { grade_level, date, subject, topic, materials, special_instructions } = body

    let bundle = `SUB PLAN - ${new Date(date).toLocaleDateString()}\n`
    bundle += `Grade: ${grade_level}\n`
    if (topic) bundle += `Topic: ${topic}\n`
    bundle += `\n${'='.repeat(60)}\n\n`

    bundle += `MORNING ARRIVAL (8:00-8:30)\n`
    bundle += `- Students unpack and complete morning work on board\n`
    bundle += `- Take attendance using folder on desk\n`
    bundle += `- Collect homework in bin labeled "Turn In"\n\n`

    bundle += `MORNING MEETING/CALENDAR (8:30-8:45)\n`
    bundle += `- Greeting: Students wave to each other\n`
    bundle += `- Review schedule on board\n`
    bundle += `- Share: "What's one thing you're looking forward to today?"\n\n`

    bundle += `LESSON BLOCK 1 (8:45-10:00)\n`
    if (subject === 'math') {
      bundle += `MATH: ${topic || 'Review Day'}\n`
      bundle += `1. Warm-up (10 min): Math problems on board\n`
      bundle += `2. Instruction (20 min): Use worksheet packet on desk\n`
      bundle += `3. Practice (30 min): Students complete problems 1-15\n`
      bundle += `4. Exit ticket (5 min): Last problem to turn in\n`
    } else if (subject === 'reading') {
      bundle += `READING: ${topic || 'Independent Reading & Comprehension'}\n`
      bundle += `1. Read aloud (15 min): Chapter book on desk\n`
      bundle += `2. Independent reading (20 min): Students choose books\n`
      bundle += `3. Comprehension questions (20 min): Worksheet provided\n`
      bundle += `4. Share (5 min): One student shares favorite part\n`
    } else {
      bundle += `LESSON: ${topic || 'Review & Practice'}\n`
      bundle += `1. Introduction (10 min): Review key concepts\n`
      bundle += `2. Activity (30 min): Worksheets on desk\n`
      bundle += `3. Discussion (15 min): Review answers together\n`
      bundle += `4. Exit ticket (5 min): Quick check for understanding\n`
    }
    bundle += `\n`

    bundle += `SPECIALS/BREAK (10:00-10:45)\n`
    bundle += `- See master schedule for specials rotation\n`
    bundle += `- Line up quietly, walk students to specials teacher\n\n`

    bundle += `LESSON BLOCK 2 (10:45-11:30)\n`
    bundle += `WRITING/LANGUAGE ARTS:\n`
    bundle += `1. Mini-lesson (10 min): Grammar or writing skill\n`
    bundle += `2. Independent writing (25 min): Journal or paragraph\n`
    bundle += `3. Share (10 min): 2-3 volunteers read their work\n\n`

    bundle += `LUNCH & RECESS (11:30-12:30)\n`
    bundle += `- Walk students to cafeteria\n`
    bundle += `- Duty schedule on wall if you have lunch duty\n`
    bundle += `- Pick up from playground at 12:25\n\n`

    bundle += `QUIET TIME (12:30-12:45)\n`
    bundle += `- Students read silently at desks\n`
    bundle += `- Calm music (optional)\n`
    bundle += `- Use this time for bathroom breaks (2 at a time)\n\n`

    bundle += `AFTERNOON BLOCK (12:45-2:00)\n`
    bundle += `SCIENCE/SOCIAL STUDIES:\n`
    bundle += `1. Video (20 min): Educational video on topic\n`
    bundle += `2. Discussion (10 min): What did we learn?\n`
    bundle += `3. Activity (30 min): Drawing, writing response, or worksheet\n`
    bundle += `4. Gallery walk (15 min): Students view each other's work\n\n`

    bundle += `PACK UP & DISMISSAL (2:00-2:30)\n`
    bundle += `- Clean up classroom (desks, floor, materials)\n`
    bundle += `- Pack backpacks with homework folder\n`
    bundle += `- Review behavior and give compliments\n`
    bundle += `- Dismissal procedures posted on wall\n\n`

    bundle += `${'='.repeat(60)}\n\n`

    bundle += `CLASSROOM MANAGEMENT:\n`
    bundle += `- Attention signal: Raise hand and count down from 5\n`
    bundle += `- Volume levels: 0=silent, 1=whisper, 2=table talk, 3=outside voice\n`
    bundle += `- Bathroom: Sign out sheet on clipboard\n`
    bundle += `- Behavior: Use class system (chart on wall)\n\n`

    if (materials) {
      bundle += `MATERIALS AVAILABLE:\n${materials}\n\n`
    }

    if (special_instructions) {
      bundle += `SPECIAL NOTES:\n${special_instructions}\n\n`
    }

    bundle += `EMERGENCY CONTACTS:\n`
    bundle += `- Office: Extension 100\n`
    bundle += `- Nurse: Extension 105\n`
    bundle += `- Principal: Extension 110\n`
    bundle += `- Neighboring teacher: Check door placard\n\n`

    bundle += `Please leave a note about:\n`
    bundle += `- Overall behavior\n`
    bundle += `- Work completed\n`
    bundle += `- Any concerns or student issues\n`
    bundle += `- Positive notes about helpful students\n\n`

    bundle += `Thank you for covering my class!\n`

    return NextResponse.json({ bundle })
  } catch (error) {
    console.error('Sub bundle error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}