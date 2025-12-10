interface WeekPlannerInput {
  grade_level: string
  week_start_date: string
  subjects: Array<{
    name: string
    duration: number
    days: number
    standards?: string
    objectives?: string
    notes?: string
  }>
}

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

  // Build subject descriptions with day requirements
  const subjectsDescription = subjects
    .map(s => {
      const parts = [
        `- ${s.name}: ${s.duration} minutes per day, teach on ${s.days} days this week`,
        s.standards ? `  Standards: ${s.standards}` : null,
        s.objectives ? `  Learning Goals: ${s.objectives}` : null,
        s.notes ? `  Teacher Notes: ${s.notes}` : null,
      ]
      return parts.filter(Boolean).join('\n')
    })
    .join('\n\n')

  return `Generate a weekly lesson plan for Grade ${grade_level}, week starting ${week_start_date}.

SUBJECTS TO TEACH:
${subjectsDescription}

IMPORTANT INSTRUCTIONS:
- Only generate lessons for the days specified for each subject (if Reading is 3 days, only include it on 3 days)
- Distribute subjects across the week logically
- Keep ALL descriptions concise (2-3 sentences max per field)
- Be practical and actionable

For EACH day, provide:
1. Morning routine (2-3 sentences)
2. For EACH subject scheduled that day:
   - Learning objectives (2-3 clear goals)
   - Relevant standards
   - Materials list (5-8 items)
   - Lesson flow with 4-5 sections:
     * Opening/Hook
     * Mini-Lesson/Direct Instruction
     * Guided Practice
     * Independent Practice
     * Closing/Assessment
   - Each section needs: duration, brief description (2-3 sentences), teacher actions (2-3 sentences), student actions (2-3 sentences), management tip (1 sentence)
   - Differentiation (1-2 sentences per category)
   - Assessment method (2-3 sentences)
   - Homework if appropriate
   - Quick teacher note
3. Closing routine (2-3 sentences)

Return ONLY valid JSON with this structure (no markdown, no code blocks):

{
  "days": [
    {
      "day_of_week": "Monday",
      "date": "${dates[0]}",
      "morning_routine": "Brief 2-3 sentence morning routine",
      "subjects": [
        {
          "subject": "Reading/ELA",
          "duration_minutes": 90,
          "standards": ["CCSS.ELA-LITERACY.RL.${grade_level}.1", "CCSS.ELA-LITERACY.RL.${grade_level}.3"],
          "objectives": ["Clear objective 1", "Clear objective 2", "Clear objective 3"],
          "materials": ["Item 1", "Item 2", "Item 3", "Item 4", "Item 5"],
          "lesson_flow": [
            {
              "section": "Opening/Hook",
              "duration_minutes": 10,
              "description": "2-3 sentence activity description",
              "teacher_actions": "2-3 sentences on what teacher does",
              "student_actions": "2-3 sentences on what students do",
              "management_tips": "1 sentence classroom management tip"
            },
            {
              "section": "Mini-Lesson",
              "duration_minutes": 20,
              "description": "2-3 sentence description",
              "teacher_actions": "2-3 sentences",
              "student_actions": "2-3 sentences",
              "management_tips": "1 sentence tip"
            },
            {
              "section": "Guided Practice",
              "duration_minutes": 25,
              "description": "2-3 sentence description",
              "teacher_actions": "2-3 sentences",
              "student_actions": "2-3 sentences",
              "management_tips": "1 sentence tip"
            },
            {
              "section": "Independent Practice",
              "duration_minutes": 25,
              "description": "2-3 sentence description",
              "teacher_actions": "2-3 sentences",
              "student_actions": "2-3 sentences",
              "management_tips": "1 sentence tip"
            },
            {
              "section": "Closing",
              "duration_minutes": 10,
              "description": "2-3 sentence wrap-up",
              "teacher_actions": "2-3 sentences",
              "student_actions": "2-3 sentences",
              "management_tips": "1 sentence tip"
            }
          ],
          "differentiation": {
            "below_grade_level": "1-2 sentence support strategy",
            "on_grade_level": "1 sentence core instruction note",
            "above_grade_level": "1-2 sentence extension activity",
            "ell_support": "1-2 sentence language scaffold",
            "special_needs": "1-2 sentence accommodation"
          },
          "assessment": "2-3 sentences describing how to check understanding",
          "homework": "Brief homework description or null if none appropriate",
          "notes": "2-3 sentence teacher tip or common misconception to watch for"
        }
      ],
      "closing_routine": "Brief 2-3 sentence end-of-day routine"
    },
    {
      "day_of_week": "Tuesday",
      "date": "${dates[1]}",
      "morning_routine": "...",
      "subjects": [...],
      "closing_routine": "..."
    },
    {
      "day_of_week": "Wednesday", 
      "date": "${dates[2]}",
      "morning_routine": "...",
      "subjects": [...],
      "closing_routine": "..."
    },
    {
      "day_of_week": "Thursday",
      "date": "${dates[3]}",
      "morning_routine": "...",
      "subjects": [...],
      "closing_routine": "..."
    },
    {
      "day_of_week": "Friday",
      "date": "${dates[4]}",
      "morning_routine": "...",
      "subjects": [...],
      "closing_routine": "..."
    }
  ]
}

Generate complete lesson plans following this structure. Be concise but thorough.`
}