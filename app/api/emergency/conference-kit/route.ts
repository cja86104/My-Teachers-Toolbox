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
    const { grade_level, student_name, conference_type, key_topics } = body

    // Algorithm-based conference guide (no AI cost)
    const guideTemplates: Record<string, any> = {
      regular: {
        agenda: [
          'Welcome and introductions (2 min)',
          `Review ${student_name}'s academic progress (5 min)`,
          'Discuss social-emotional development (3 min)',
          'Share strengths and areas for growth (5 min)',
          'Parent questions and input (3 min)',
          'Establish action steps and follow-up plan (2 min)',
        ],
        talkingPoints: [
          `${student_name} demonstrates strong effort in class`,
          'Academic performance is on track for grade level expectations',
          'Social interactions with peers are positive',
          'Areas where additional support could be beneficial',
          'Ways parents can support learning at home',
        ],
        strengthsToHighlight: [
          `${student_name} shows enthusiasm for learning`,
          'Participates actively in class discussions',
          'Demonstrates kindness to classmates',
          'Completes work with care and attention',
        ],
        concernsToAddress: [
          'Any areas where skills need strengthening',
          'Homework completion consistency',
          'Time management during class work',
        ],
        questionsToAsk: [
          `How does ${student_name} feel about school at home?`,
          'Are there any challenges you\'ve noticed with homework?',
          'What are your goals for your child this year?',
          'Is there anything happening at home that might affect school?',
          'How can I best support your family?',
        ],
        actionSteps: [
          'Parent and teacher will check in via email monthly',
          `Monitor ${student_name}'s progress in identified areas`,
          'Schedule follow-up conference if needed',
          'Implement agreed-upon strategies at home and school',
        ],
      },
      concern: {
        agenda: [
          'Thank parents for meeting (1 min)',
          'State purpose of meeting clearly (2 min)',
          'Present specific observations and data (5 min)',
          'Listen to parent perspective (5 min)',
          'Brainstorm solutions together (5 min)',
          'Agree on action plan and timeline (2 min)',
        ],
        talkingPoints: [
          'Specific examples of the concern with dates',
          'Impact on learning and/or classroom environment',
          'What has been tried so far',
          'Desire to work together on solutions',
          'Belief in student\'s ability to improve',
        ],
        strengthsToHighlight: [
          `${student_name}'s positive qualities and strengths`,
          'Times when student has been successful',
          'What student is capable of achieving',
        ],
        concernsToAddress: [
          'Specific behaviors or academic issues',
          'Frequency and severity of concerns',
          'Any patterns noticed (time of day, subject, etc.)',
        ],
        questionsToAsk: [
          'Have you noticed similar concerns at home?',
          'What strategies have worked for you in the past?',
          'Are there any circumstances I should be aware of?',
          'What support do you need from the school?',
        ],
        actionSteps: [
          'Implement specific intervention strategy',
          'Establish clear expectations and consequences',
          'Set up daily or weekly check-ins',
          'Schedule follow-up meeting in 2-3 weeks',
          'Document progress and communicate regularly',
        ],
      },
      iep: {
        agenda: [
          'Introductions and roles of team members (3 min)',
          'Review present levels of performance (10 min)',
          'Discuss progress on current goals (10 min)',
          'Propose new goals and accommodations (15 min)',
          'Parent input and questions (10 min)',
          'Finalize IEP and signatures (5 min)',
        ],
        talkingPoints: [
          `${student_name}'s current academic performance levels`,
          'Progress toward existing IEP goals',
          'Accommodations that are/aren\'t working',
          'Proposed goals for the next period',
          'Services and support needed',
        ],
        strengthsToHighlight: [
          `${student_name}'s learning strengths`,
          'Successful strategies and accommodations',
          'Areas of growth since last IEP',
          'Student\'s self-advocacy skills',
        ],
        concernsToAddress: [
          'Areas where student needs additional support',
          'Goals that were not met and why',
          'Barriers to learning that need to be addressed',
        ],
        questionsToAsk: [
          'What are your priorities for your child\'s IEP?',
          'What accommodations help most at home?',
          'Are current services meeting your child\'s needs?',
          'What are your long-term goals for your child?',
        ],
        actionSteps: [
          'Implement new IEP goals and accommodations',
          'Schedule progress monitoring dates',
          'Coordinate with service providers',
          'Set up parent communication schedule',
          'Plan for transition or re-evaluation if needed',
        ],
      },
      '504': {
        agenda: [
          'Welcome and purpose of 504 plan (2 min)',
          `Review ${student_name}'s needs (5 min)`,
          'Discuss proposed accommodations (10 min)',
          'Parent input on what will help (5 min)',
          'Finalize plan and implementation (3 min)',
        ],
        talkingPoints: [
          'How disability impacts learning',
          'Accommodations needed for equal access',
          'How accommodations will be implemented',
          'Monitoring plan effectiveness',
        ],
        strengthsToHighlight: [
          `${student_name}'s abilities and potential`,
          'Strategies that have been successful',
          'Student\'s determination and effort',
        ],
        concernsToAddress: [
          'Specific barriers to learning',
          'Areas where accommodations are needed',
          'Any recent changes in needs',
        ],
        questionsToAsk: [
          'What accommodations help at home?',
          'What concerns you most about school?',
          'Are there medical considerations we should know?',
          'How can we best support your child?',
        ],
        actionSteps: [
          'Implement 504 accommodations across all settings',
          'Train all teachers on accommodations',
          'Set review date for plan effectiveness',
          'Establish communication protocol with parents',
        ],
      },
      behavior: {
        agenda: [
          'Review specific behavior concerns (5 min)',
          'Share data and observations (5 min)',
          'Discuss underlying causes together (5 min)',
          'Create behavior intervention plan (8 min)',
          'Agree on home-school communication (2 min)',
        ],
        talkingPoints: [
          'Specific behaviors of concern with examples',
          'When and where behaviors occur',
          'What has been tried and results',
          'Need for consistent approach at home and school',
        ],
        strengthsToHighlight: [
          `${student_name}'s positive behaviors`,
          'Times when student makes good choices',
          'Student\'s relationships and interests',
        ],
        concernsToAddress: [
          'Frequency and intensity of behaviors',
          'Impact on learning and safety',
          'Possible triggers or patterns',
        ],
        questionsToAsk: [
          'What do you see at home?',
          'What consequences work best?',
          'What motivates your child?',
          'Are there stressors we should know about?',
        ],
        actionSteps: [
          'Implement behavior intervention plan',
          'Use consistent language and consequences',
          'Daily behavior check-in between home and school',
          'Positive reinforcement for improvements',
          'Meet again in 2 weeks to review progress',
        ],
      },
    }

    const guide = guideTemplates[conference_type] || guideTemplates.regular

    return NextResponse.json({ guide })
  } catch (error) {
    console.error('Conference kit error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}