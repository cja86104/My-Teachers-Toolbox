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
    const { grade_level, assignment_type, assignment_title, focus_areas } = body

    // Algorithm-based rubric generation (no AI cost)
    const rubricTemplates: Record<string, any> = {
      writing: {
        title: `${assignment_title} Rubric`,
        criteria: [
          {
            category: 'Ideas & Content',
            level4: 'Clear, focused main idea with rich, relevant details throughout. Stays on topic consistently.',
            level3: 'Clear main idea with adequate supporting details. Generally stays on topic.',
            level2: 'Main idea present but unclear or vague. Limited details or some off-topic content.',
            level1: 'No clear main idea. Lacks details or significantly off topic.',
          },
          {
            category: 'Organization',
            level4: 'Strong introduction, well-developed body, satisfying conclusion. Logical sequence throughout.',
            level3: 'Has introduction, body, and conclusion. Mostly logical sequence.',
            level2: 'Missing or weak introduction/conclusion. Some organization issues.',
            level1: 'Little to no organization. Difficult to follow.',
          },
          {
            category: 'Word Choice',
            level4: 'Precise, vivid vocabulary. Words used correctly and effectively.',
            level3: 'Adequate vocabulary. Words generally used correctly.',
            level2: 'Simple or repetitive vocabulary. Some word choice issues.',
            level1: 'Very limited vocabulary. Frequent word choice errors.',
          },
          {
            category: 'Conventions',
            level4: 'Few to no errors in spelling, punctuation, capitalization, grammar.',
            level3: 'Minor errors that don\'t interfere with meaning.',
            level2: 'Several errors that may interfere with meaning.',
            level1: 'Many errors that interfere with understanding.',
          },
        ],
      },
      project: {
        title: `${assignment_title} Rubric`,
        criteria: [
          {
            category: 'Content Knowledge',
            level4: 'Demonstrates deep understanding. All information accurate and thorough.',
            level3: 'Shows good understanding. Information mostly accurate.',
            level2: 'Shows basic understanding. Some inaccuracies or gaps.',
            level1: 'Limited understanding shown. Major inaccuracies or missing content.',
          },
          {
            category: 'Organization & Presentation',
            level4: 'Extremely well-organized and visually appealing. Easy to follow.',
            level3: 'Well-organized and neat. Generally easy to follow.',
            level2: 'Somewhat organized. May be difficult to follow in places.',
            level1: 'Poorly organized. Difficult to understand structure.',
          },
          {
            category: 'Creativity & Effort',
            level4: 'Highly creative and original. Exceptional effort evident.',
            level3: 'Shows creativity. Good effort evident.',
            level2: 'Limited creativity. Adequate effort shown.',
            level1: 'Little creativity or effort shown.',
          },
          {
            category: 'Completeness',
            level4: 'All requirements met and exceeded. Includes extra elements.',
            level3: 'All requirements met.',
            level2: 'Most requirements met. Missing 1-2 elements.',
            level1: 'Many requirements missing.',
          },
        ],
      },
      math: {
        title: `${assignment_title} Rubric`,
        criteria: [
          {
            category: 'Problem Solving',
            level4: 'Correctly solves all problems. Uses efficient strategies.',
            level3: 'Solves most problems correctly. Strategies generally appropriate.',
            level2: 'Solves some problems. Strategies not always effective.',
            level1: 'Few problems solved correctly. Ineffective strategies.',
          },
          {
            category: 'Mathematical Reasoning',
            level4: 'Clear, logical reasoning. Makes connections between concepts.',
            level3: 'Adequate reasoning. Some connections made.',
            level2: 'Limited reasoning shown. Few connections.',
            level1: 'Little to no reasoning evident.',
          },
          {
            category: 'Work Shown',
            level4: 'All work shown clearly and organized. Easy to follow thinking.',
            level3: 'Most work shown. Generally organized.',
            level2: 'Some work shown but incomplete or disorganized.',
            level1: 'Little to no work shown.',
          },
          {
            category: 'Accuracy',
            level4: 'All calculations accurate. Correct answers.',
            level3: 'Most calculations accurate. Minor errors.',
            level2: 'Several calculation errors. Some correct answers.',
            level1: 'Many errors. Few correct answers.',
          },
        ],
      },
      science: {
        title: `${assignment_title} Rubric`,
        criteria: [
          {
            category: 'Scientific Method',
            level4: 'Follows all steps correctly. Clear hypothesis and conclusion.',
            level3: 'Follows most steps. Adequate hypothesis and conclusion.',
            level2: 'Follows some steps. Weak hypothesis or conclusion.',
            level1: 'Does not follow scientific method appropriately.',
          },
          {
            category: 'Data Collection',
            level4: 'Accurate, thorough data. Well-organized observations.',
            level3: 'Adequate data. Organized observations.',
            level2: 'Limited data. Some organization issues.',
            level1: 'Insufficient or inaccurate data.',
          },
          {
            category: 'Analysis',
            level4: 'Insightful analysis. Makes connections to prior learning.',
            level3: 'Good analysis. Some connections made.',
            level2: 'Basic analysis. Few connections.',
            level1: 'Little to no analysis provided.',
          },
          {
            category: 'Communication',
            level4: 'Clearly explains results using scientific vocabulary.',
            level3: 'Adequately explains results. Uses some vocabulary.',
            level2: 'Unclear explanation. Limited vocabulary.',
            level1: 'Does not explain results clearly.',
          },
        ],
      },
      reading: {
        title: `${assignment_title} Rubric`,
        criteria: [
          {
            category: 'Comprehension',
            level4: 'Deep understanding shown. Makes sophisticated inferences.',
            level3: 'Good understanding. Makes basic inferences.',
            level2: 'Basic understanding. Limited inferences.',
            level1: 'Little comprehension shown.',
          },
          {
            category: 'Text Evidence',
            level4: 'Uses specific, relevant evidence. Cites accurately.',
            level3: 'Uses adequate evidence. Generally cites correctly.',
            level2: 'Limited evidence used. Citing issues.',
            level1: 'Little to no evidence provided.',
          },
          {
            category: 'Analysis',
            level4: 'Thoughtful analysis of author\'s purpose, themes, techniques.',
            level3: 'Good analysis. Identifies main ideas and some techniques.',
            level2: 'Basic analysis. Identifies main ideas only.',
            level1: 'Little analysis provided.',
          },
          {
            category: 'Response Quality',
            level4: 'Well-organized, detailed response. Clear explanations.',
            level3: 'Organized response. Adequate detail.',
            level2: 'Somewhat organized. Limited detail.',
            level1: 'Poorly organized. Lacks detail.',
          },
        ],
      },
      art: {
        title: `${assignment_title} Rubric`,
        criteria: [
          {
            category: 'Technique & Skill',
            level4: 'Excellent control of materials. Advanced techniques shown.',
            level3: 'Good control. Appropriate techniques used.',
            level2: 'Basic control. Some technique issues.',
            level1: 'Poor control of materials.',
          },
          {
            category: 'Creativity & Originality',
            level4: 'Highly creative and unique. Shows personal style.',
            level3: 'Creative ideas. Some originality.',
            level2: 'Limited creativity. Follows examples closely.',
            level1: 'Little creativity shown.',
          },
          {
            category: 'Effort & Completion',
            level4: 'Exceptional effort. Fully completed with care.',
            level3: 'Good effort. Completed adequately.',
            level2: 'Adequate effort. Mostly complete.',
            level1: 'Minimal effort. Incomplete.',
          },
          {
            category: 'Artistic Elements',
            level4: 'Masterful use of color, line, shape, texture, etc.',
            level3: 'Good use of artistic elements.',
            level2: 'Basic use of elements.',
            level1: 'Poor use or understanding of elements.',
          },
        ],
      },
    }

    const rubric = rubricTemplates[assignment_type] || rubricTemplates.writing

    return NextResponse.json({ rubric })
  } catch (error) {
    console.error('Rubric generation error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}