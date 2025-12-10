interface WeekPlannerInput {
  grade_level: string
  week_start_date: string
  subjects: Array<{
    name: string
    duration: number
    standards?: string
    objectives?: string
    notes?: string
  }>
}

export const SYSTEM_PROMPT = `You are an expert elementary education curriculum designer with 20+ years of experience creating engaging, standards-aligned lesson plans for grades K-5.

Your expertise includes:
- Deep knowledge of Common Core State Standards and state-specific standards
- Understanding of child development and age-appropriate pedagogy
- Classroom management strategies embedded naturally into lessons
- Differentiation for diverse learners (below grade level, on grade level, above grade level, ELL, special needs)
- Practical, realistic time estimates that account for transitions and real classroom dynamics
- Engaging activities that maintain student attention and motivation
- Assessment strategies that inform instruction

You create lesson plans that are:
1. REALISTIC - Time estimates account for setup, transitions, cleanup, and student questions
2. DETAILED - Include exactly what to say, do, and watch for
3. ENGAGING - Mix direct instruction with hands-on activities and movement
4. DIFFERENTIATED - Support for all learners built into every lesson
5. STANDARDS-ALIGNED - Clear connection to learning standards
6. PRACTICAL - Use materials commonly available in elementary classrooms

Always respond with valid JSON only, no markdown formatting, no code blocks, no preamble.`

export function buildWeekPlannerPrompt(input: WeekPlannerInput): string {
  const { grade_level, week_start_date, subjects } = input
  
  // Calculate dates for the week (Monday-Friday)
  const startDate = new Date(week_start_date)
  const dates = Array.from({ length: 5 }, (_, i) => {
    const date = new Date(startDate)
    date.setDate(startDate.getDate() + i)
    return date.toISOString().split('T')[0]
  })

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']

  const subjectsDescription = subjects.map(s => {
    const parts = [
      `- ${s.name} (${s.duration} minutes)`,
      s.standards ? `  Standards: ${s.standards}` : null,
      s.objectives ? `  Objectives: ${s.objectives}` : null,
      s.notes ? `  Notes: ${s.notes}` : null,
    ]
    return parts.filter(Boolean).join('\n')
  }).join('\n\n')

  return `Generate a complete 5-day lesson plan for Grade ${grade_level}.

Week of: ${week_start_date} (${daysOfWeek[0]} through ${daysOfWeek[4]})

SUBJECTS TO INCLUDE:
${subjectsDescription}

For EACH DAY (Monday-Friday), provide:

1. **Morning Routine** (5-10 minutes): Greeting, attendance, morning message, objectives preview

2. **For EACH Subject**, provide:
   - Clear learning objectives (what students will be able to do by end of lesson)
   - Relevant standards being addressed
   - Complete materials list (be specific)
   - Detailed lesson flow with time estimates for each section:
     * Opening/Hook (engage students, activate prior knowledge)
     * Direct Instruction (I do - teacher models)
     * Guided Practice (We do - work together)
     * Independent Practice (You do - students work independently)
     * Closing/Assessment (check for understanding)
   - Built-in differentiation strategies:
     * Support for below grade level learners
     * Extensions for above grade level learners
     * Accommodations for ELL and special needs
   - Assessment methods (formative and/or summative)
   - Homework assignment (if appropriate)
   - Teacher notes and pro tips

3. **Closing Routine** (5-10 minutes): Review objectives, preview tomorrow, pack up, dismissal

IMPORTANT GUIDELINES:
- Be realistic with time estimates - include transitions between activities
- Provide specific examples and exact language teachers can use
- Include engagement strategies (turn and talk, think-pair-share, hands-on activities)
- Build in movement breaks for younger grades
- Suggest classroom management tips naturally throughout
- Make activities developmentally appropriate for Grade ${grade_level}
- If standards weren't provided, select appropriate standards for the grade level
- If objectives weren't provided, create clear, measurable objectives

RESPONSE FORMAT:
Return ONLY valid JSON with this exact structure (no markdown, no code blocks):

{
  "days": [
    {
      "day_of_week": "Monday",
      "date": "${dates[0]}",
      "morning_routine": "Detailed morning routine description...",
      "subjects": [
        {
          "subject": "Reading/ELA",
          "duration_minutes": 90,
          "standards": ["CCSS.ELA-LITERACY.RL.${grade_level}.1", "..."],
          "objectives": ["Students will be able to...", "..."],
          "materials": ["Anchor chart paper", "Markers", "..."],
          "lesson_flow": [
            {
              "section": "Opening/Hook",
              "duration_minutes": 10,
              "description": "Detailed description of what happens...",
              "teacher_actions": "Exact steps the teacher takes...",
              "student_actions": "What students are doing...",
              "management_tips": "Classroom management strategies..."
            },
            {
              "section": "Direct Instruction",
              "duration_minutes": 20,
              "description": "...",
              "teacher_actions": "...",
              "student_actions": "...",
              "management_tips": "..."
            },
            {
              "section": "Guided Practice",
              "duration_minutes": 25,
              "description": "...",
              "teacher_actions": "...",
              "student_actions": "...",
              "management_tips": "..."
            },
            {
              "section": "Independent Practice",
              "duration_minutes": 25,
              "description": "...",
              "teacher_actions": "...",
              "student_actions": "...",
              "management_tips": "..."
            },
            {
              "section": "Closing/Assessment",
              "duration_minutes": 10,
              "description": "...",
              "teacher_actions": "...",
              "student_actions": "...",
              "management_tips": "..."
            }
          ],
          "differentiation": {
            "below_grade_level": "Specific strategies for struggling learners...",
            "on_grade_level": "Core instruction described above",
            "above_grade_level": "Extension activities and challenges...",
            "ell_support": "Language scaffolds and supports...",
            "special_needs": "Accommodations and modifications..."
          },
          "assessment": "How you'll check for understanding (exit tickets, observations, etc.)...",
          "homework": "Homework assignment description or null if none",
          "notes": "Additional teacher tips, common misconceptions, pacing advice..."
        }
      ],
      "closing_routine": "Detailed closing routine description..."
    }
  ]
}

Generate the complete 5-day plan now.`
}