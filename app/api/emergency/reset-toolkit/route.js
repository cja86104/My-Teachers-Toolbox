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
    const { grade_level, issue, description } = body

    // Algorithm-based strategies (no AI cost)
    const issueStrategies: Record<string, any> = {
      behavior: {
        immediate: [
          'Stop and reset with a 2-minute brain break (stretch, breathe, wiggle)',
          'Restate your expectations clearly and positively',
          'Use a visual or auditory signal to regain attention',
          'Proximity - move closer to students who are off-task'
        ],
        thisWeek: [
          'Re-teach your behavior expectations with modeling and practice',
          'Create a reward system for positive behavior (individual or class)',
          'Meet with key students 1-on-1 to discuss expectations',
          'Send a positive note home to reset parent partnerships'
        ],
        longTerm: [
          'Review and revise your classroom management plan',
          'Build stronger relationships through morning meetings or lunch bunches',
          'Implement a consistent consequence ladder',
          'Schedule regular check-ins with struggling students'
        ]
      },
      routines: {
        immediate: [
          'Model the routine step-by-step right now with full class',
          'Post a visual checklist where students can see it',
          'Practice the routine 3 times in a row before moving on',
          'Narrate what you see students doing correctly'
        ],
        thisWeek: [
          'Practice the routine daily for 5 minutes until automatic',
          'Create a student leader/helper role for this routine',
          'Time the routine and celebrate improvements',
          'Add music or a timer to signal routine steps'
        ],
        longTerm: [
          'Audit all your routines - which ones need work?',
          'Create visual anchor charts for each major routine',
          'Build routine practice into your weekly schedule',
          'Teach student self-monitoring of routine completion'
        ]
      },
      transitions: {
        immediate: [
          'Use a countdown timer for all transitions (visible to students)',
          'Play music during transitions - when music stops, transition is done',
          'Have materials ready and accessible before transition starts',
          'Give a 2-minute and 30-second warning before transitions'
        ],
        thisWeek: [
          'Practice your slowest transition 2x per day until smooth',
          'Create a challenge: can we transition in under 2 minutes?',
          'Assign transition helpers/leaders',
          'Reward fast, quiet transitions with extra recess/choice time'
        ],
        longTerm: [
          'Map your daily schedule and minimize number of transitions',
          'Create a transition routine that is the same every time',
          'Build in buffer time after transitions for settling',
          'Teach students to self-assess their transition readiness'
        ]
      },
      engagement: {
        immediate: [
          'Add movement - stand up, turn and talk, stretch',
          'Increase your energy and enthusiasm',
          'Ask a provocative question or show a surprising image',
          'Switch to partner or small group work right now'
        ],
        thisWeek: [
          'Incorporate more choice into assignments',
          'Add game-based activities (Kahoot, Blooket, etc)',
          'Shorten your teacher talk time - aim for 10 minutes max',
          'Use more hands-on activities and manipulatives'
        ],
        longTerm: [
          'Survey students about what they find engaging',
          'Build in daily brain breaks every 20-30 minutes',
          'Redesign lessons to include more active learning',
          'Create interest-based projects or centers'
        ]
      },
      respect: {
        immediate: [
          'Name what you notice: "I see respectful listening" or "That was unkind"',
          'Review your class agreements/norms together',
          'Lead a compliment circle - everyone says something kind',
          'Use a restorative conversation with involved students'
        ],
        thisWeek: [
          'Teach a mini-lesson on respect, empathy, or kindness',
          'Read a book about community and discuss',
          'Start a gratitude or compliment routine',
          'Create opportunities for students to work with new partners'
        ],
        longTerm: [
          'Build class community through morning meetings',
          'Implement a classroom jobs system',
          'Create collaborative projects that require teamwork',
          'Teach conflict resolution and problem-solving skills'
        ]
      },
      workhabits: {
        immediate: [
          'Break the current task into smaller, manageable chunks',
          'Set a timer for focused work sprints (10-15 minutes)',
          'Clarify exactly what "done" looks like with examples',
          'Check in with struggling students individually'
        ],
        thisWeek: [
          'Teach self-monitoring strategies (checklists, rubrics)',
          'Model your thinking process when completing work',
          'Create a work completion tracker or chart',
          'Offer before-school or lunch work sessions'
        ],
        longTerm: [
          'Teach executive functioning skills explicitly',
          'Build in accountability partners or study buddies',
          'Create a homework/classwork routine that is consistent',
          'Communicate with parents about work habits at home'
        ]
      }
    }

    const strategies = issueStrategies[issue] || issueStrategies.behavior

    return NextResponse.json({ strategies })
  } catch (error) {
    console.error('Reset toolkit error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}