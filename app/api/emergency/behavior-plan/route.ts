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
    const { grade_level, student_name, behavior, context } = body

    // Algorithm-based behavior plans (no AI cost)
    const behaviorPlans: Record<string, any> = {
      talking: {
        targetBehavior: 'Excessive talking during instruction or independent work time',
        replacement: 'Raise hand and wait to be called on; use silent signals; talk only during designated partner/group time',
        triggers: 'Possible triggers: seeking attention, lack of engagement with task, sitting near friends, unclear expectations about when talking is allowed',
        strategies: [
          'Explicitly teach and practice the difference between "voice on" and "voice off" times',
          'Use visual signals (traffic light, hand signals) to indicate talking rules',
          'Seat away from chatty peers initially; gradually reintroduce proximity',
          'Provide more opportunities for structured talk (turn and talks, partner work)',
          'Give student a special job or responsibility during quiet times'
        ],
        rewards: 'Earn talk tickets for staying quiet during work time - tickets can be traded for 2 minutes of chat time with a friend at the end of class. Praise specific instances of appropriate talking.',
        consequences: 'First reminder: verbal warning. Second: move seat. Third: lose 2 minutes of recess or preferred activity. Always follow through consistently.',
        dataTracking: 'Use a simple tally sheet to count talk-outs during a 30-minute period. Track daily for 2 weeks. Goal: reduce by 50% within 2 weeks.'
      },
      disruption: {
        targetBehavior: 'Attention-seeking behaviors that interrupt learning (calling out, making noises, silly behavior)',
        replacement: 'Use appropriate strategies to get attention: raise hand, use teacher signal, complete work to earn recognition',
        triggers: 'Possible triggers: boredom, need for attention, task avoidance, peer reinforcement, lack of positive attention at other times',
        strategies: [
          'Flood with attention during appropriate times (greet warmly, check in frequently)',
          'Give student a leadership role or helper job (attention through positive means)',
          'Teach and practice appropriate ways to get teacher attention',
          'Use planned ignoring for minor disruptions; immediate attention for replacement behavior',
          'Build in movement breaks before student becomes disruptive'
        ],
        rewards: 'Star chart for appropriate attention-seeking. Every 5 stars = lunch with teacher, line leader, or special privilege. Immediate praise: "I love how you raised your hand!"',
        consequences: 'Lose attention - teacher looks away, moves away, no reaction. If disruption continues, logical consequence (miss participation in preferred activity).',
        dataTracking: 'Track number of disruptions per hour. Mark whether student used appropriate strategy before disrupting. Goal: 80% appropriate attention-seeking within 3 weeks.'
      },
      noncompliance: {
        targetBehavior: 'Not following teacher directions or classroom rules after clear instructions',
        replacement: 'Follow directions the first time given; ask for clarification if confused; complete tasks without arguing',
        triggers: 'Possible triggers: unclear directions, task difficulty, desire for control, testing boundaries, previous pattern of avoiding compliance',
        strategies: [
          'Give clear, specific, positively-stated directions (do this, not don\'t do that)',
          'Use "when/then" language: "When you finish math, then you can choose a book"',
          'Provide wait time (5-10 seconds) after giving direction',
          'Offer limited choices to give sense of control ("Do you want to start with #1 or #5?")',
          'Use proximity and quiet, private redirection first'
        ],
        rewards: 'Compliance chart - earn a sticker for each direction followed in the first 10 seconds. Full chart = prize from treasure box. Daily praise notes.',
        consequences: 'Natural consequences - if task isn\'t done, it must be completed during preferred time. Loss of choice. Conference with student about why compliance matters.',
        dataTracking: 'Track % of directions followed within 10 seconds. Observe 10 directions per day. Goal: 80% compliance rate within 4 weeks.'
      },
      aggression: {
        targetBehavior: 'Physical aggression (hitting, pushing, throwing objects) or verbal aggression (threatening, intimidating language)',
        replacement: 'Use words to express feelings; walk away from conflict; ask for help from an adult; use calm-down strategies',
        triggers: 'Possible triggers: frustration, sensory overload, feeling threatened, difficulty with emotional regulation, modeling aggressive behavior seen elsewhere',
        strategies: [
          'Teach emotional vocabulary and have student name feelings throughout day',
          'Practice calming strategies during neutral times (deep breaths, counting, safe space)',
          'Create a "break card" student can use to take space when escalating',
          'Role-play conflict scenarios and practice safe responses',
          'Monitor for early warning signs and intervene before escalation'
        ],
        rewards: 'Reward for using strategies, not for "being good." Praise: "I saw you take deep breaths when you were frustrated!" Earn time for preferred calm activity.',
        consequences: 'Immediate removal from situation for safety. Restorative conversation when calm. Loss of privilege directly related to aggression (if hit during game, lose game time). Contact parents same day.',
        dataTracking: 'Track frequency and severity of aggressive incidents. Note antecedents (what happened right before). Goal: zero aggressive incidents for 5 consecutive days. Share data with counselor/admin.'
      },
      offtask: {
        targetBehavior: 'Not engaged in assigned work; looking around, doodling, daydreaming, doing other activities',
        replacement: 'Stay focused on assignment; ask for help when stuck; complete work within given time; use break strategies appropriately',
        triggers: 'Possible triggers: task is too hard or too easy, unclear instructions, long work periods without breaks, distractions in environment, lack of motivation',
        strategies: [
          'Break longer tasks into smaller chunks with checkpoints',
          'Use timers and set goals: "Can you complete 5 problems in 10 minutes?"',
          'Provide fidget tools or standing desk option',
          'Check in frequently - "Show me what you\'ve done so far"',
          'Reduce distractions - preferential seating, dividers, headphones'
        ],
        rewards: 'Token economy - earn tokens for each 5-minute interval of sustained focus. Tokens trade for preferred activities. Immediate specific praise for on-task behavior.',
        consequences: 'Natural consequence - incomplete work = less free choice time. Timer restart if off-task. Work must be completed before preferred activities.',
        dataTracking: 'Use interval recording - observe every 2 minutes during a 20-minute work period. Mark if on-task or off-task. Calculate % on-task. Goal: increase to 80% within 3 weeks.'
      },
      outofarea: {
        targetBehavior: 'Leaving seat or designated area without permission; wandering during work time',
        replacement: 'Stay in assigned area; raise hand and ask permission before leaving seat; use break card if need to move',
        triggers: 'Possible triggers: need for movement, boredom, attention-seeking, avoiding work, sensory seeking, testing boundaries',
        strategies: [
          'Build in scheduled movement breaks every 20-30 minutes',
          'Give student a movement job (deliver papers, erase board, water plants)',
          'Use a "break pass" system - student can use 2 passes per day to stand/stretch',
          'Mark student\'s area clearly with tape or carpet square',
          'Provide fidget toys or wobble cushion for seat movement'
        ],
        rewards: 'Reward sitting chart - earn sticker for each 15-minute block staying in area. Full chart = extra PE time or movement activity. Praise staying seated.',
        consequences: 'Verbal reminder. Second time: lose 1 minute recess. Third time: complete work standing at desk (remove preferred chair). Reset daily.',
        dataTracking: 'Tally number of times out of area per hour. Note time of day pattern. Goal: reduce incidents by 75% within 2 weeks. Track whether movement breaks help.'
      }
    }

    const plan = behaviorPlans[behavior] || behaviorPlans.talking

    return NextResponse.json({ plan })
  } catch (error) {
    console.error('Behavior plan error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}