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
    const { grade_level, meeting_type, data_type, data_points, context } = body

    // Algorithm-based data analysis (no AI cost)
    // Parse data points for patterns
    const hasPercentages = data_points.match(/\d+%/g)
    const hasNumbers = data_points.match(/\d+/g)
    const hasImprovement = data_points.toLowerCase().includes('up from') || 
                          data_points.toLowerCase().includes('improved') ||
                          data_points.toLowerCase().includes('increased')
    const hasConcern = data_points.toLowerCase().includes('below') || 
                       data_points.toLowerCase().includes('struggling') ||
                       data_points.toLowerCase().includes('decreased')

    const summary = {
      keyFindings: [
        hasImprovement 
          ? 'Data shows positive growth trends in key areas'
          : 'Current performance levels have been assessed',
        hasPercentages 
          ? `Achievement rates measured: ${hasPercentages.slice(0, 3).join(', ')}`
          : 'Quantitative data collected across focus areas',
        'Gaps between expected and actual performance identified',
      ],
      concernAreas: hasConcern ? [
        'Some students performing below grade-level expectations',
        'Achievement gaps present in specific skill areas',
        'Intervention needed for identified struggling students',
      ] : [
        'Monitor progress to maintain current achievement levels',
        'Continue differentiation for diverse learner needs',
        'Watch for any emerging skill gaps',
      ],
      successAreas: hasImprovement ? [
        'Notable improvement in targeted skill areas',
        'Effective instructional strategies showing impact',
        'Majority of students meeting or exceeding benchmarks',
      ] : [
        'Students demonstrating grade-appropriate skills',
        'Consistent performance across assessed areas',
        'Foundational skills in place for continued growth',
      ],
      nextSteps: [
        'Identify specific students needing additional support',
        meeting_type === 'iep' 
          ? 'Review and adjust IEP goals based on current data'
          : 'Form intervention groups based on common needs',
        'Schedule progress monitoring checkpoints',
        'Communicate findings and action plan with stakeholders',
        meeting_type === 'parent'
          ? 'Develop home-school partnership strategies'
          : 'Align team resources and responsibilities',
      ],
      discussionQuestions: [
        'What patterns do we see across students?',
        'Which instructional strategies are working best?',
        'What resources or support do we need?',
        meeting_type === 'gradelevel'
          ? 'How can we share successful practices across classrooms?'
          : 'What are realistic goals for the next assessment period?',
        'How will we measure progress toward our action steps?',
      ],
    }

    return NextResponse.json({ summary })
  } catch (error) {
    console.error('Data meeting prep error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}