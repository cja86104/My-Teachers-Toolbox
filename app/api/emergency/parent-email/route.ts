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
    const { grade_level, email_type, student_name, specific_details, tone } = body

    // Get teacher name from profile
    const { data: profile } = await supabase
      .from('profiles')
      .select('full_name')
      .eq('id', user.id)
      .single()

    const teacherName = profile?.full_name || 'Teacher'

    // Algorithm-based email templates (no AI cost)
    const emailTemplates: Record<string, string> = {
      positive: `Subject: Wonderful News About ${student_name}!

Dear ${student_name}'s Family,

I wanted to take a moment to share some positive news about ${student_name}!

${specific_details || `${student_name} has been doing excellent work in class recently. I've noticed great effort and improvement, and I wanted to make sure you knew about it.`}

It's a pleasure having ${student_name} in class. Please keep up the great work at home!

${tone === 'warm' ? 'Warmly' : tone === 'professional' ? 'Best regards' : 'Sincerely'},
${teacherName}`,

      concern: `Subject: Following Up About ${student_name}

Dear ${student_name}'s Family,

I'm reaching out because I'd like to discuss some concerns I have about ${student_name}'s progress in class.

${specific_details || `I've noticed some challenges that I'd like to address together. My goal is to support ${student_name}'s success, and I believe working together will make a big difference.`}

I'd love to schedule a time to talk more about this. Would you be available for a quick phone call or conference this week?

I appreciate your partnership in supporting ${student_name}.

${tone === 'empathetic' ? 'With care' : 'Best regards'},
${teacherName}`,

      academic: `Subject: Academic Update for ${student_name}

Dear ${student_name}'s Family,

I wanted to touch base regarding ${student_name}'s academic progress.

${specific_details || `${student_name} has been struggling with some concepts we've been working on in class. I'd like to discuss strategies we can use both at school and at home to help ${student_name} succeed.`}

I'm committed to helping ${student_name} reach their full potential. Could we schedule a time to talk about next steps?

Thank you for your support.

Best regards,
${teacherName}`,

      missing: `Subject: Missing Assignments - ${student_name}

Dear ${student_name}'s Family,

I'm writing to let you know that ${student_name} has some missing assignments that need to be completed.

${specific_details || `These assignments are important for ${student_name}'s understanding of our current unit. I've attached a list of what's missing and the due dates.`}

${student_name} is welcome to come in during lunch or after school if extra time is needed. Please let me know if there are any challenges at home that I should be aware of.

Thank you,
${teacherName}`,

      conference: `Subject: Parent-Teacher Conference for ${student_name}

Dear ${student_name}'s Family,

I would like to schedule a parent-teacher conference to discuss ${student_name}'s progress and goals for the rest of the year.

${specific_details || `This would be a great opportunity for us to connect about ${student_name}'s strengths, areas for growth, and how we can work together to support their success.`}

Please let me know your availability in the next two weeks, and I'll do my best to accommodate your schedule. Conferences typically last 15-20 minutes.

Looking forward to speaking with you!

Best regards,
${teacherName}`,

      absence: `Subject: Checking In - ${student_name}'s Absence

Dear ${student_name}'s Family,

I noticed that ${student_name} was absent from school ${specific_details || 'recently'}, and I wanted to check in.

I hope everything is okay! When ${student_name} returns, I'm happy to help catch up on any missed work. Please let me know if you need assignments sent home or if there's anything I can do to support ${student_name} during this time.

Feel free to reach out if you have any questions.

Take care,
${teacherName}`,
    }

    const email = emailTemplates[email_type] || emailTemplates.positive

    return NextResponse.json({ email })
  } catch (error) {
    console.error('Email generation error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}