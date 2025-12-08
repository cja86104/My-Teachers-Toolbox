import { GradeLevel, Subject, WeekPlannerInput } from '@/lib/types/lesson-plan';

export function buildWeekPlannerPrompt(input: WeekPlannerInput): string {
  const { gradeLevel, weekStartDate, subjects } = input;

  const subjectsDescription = subjects
    .map(
      (s) =>
        `- ${s.subject.toUpperCase()}: ${s.durationMinutes} minutes, Standards: ${s.standards.join(', ')}${s.currentUnit ? `, Current Unit: ${s.currentUnit}` : ''}${s.focusSkills ? `, Focus Skills: ${s.focusSkills.join(', ')}` : ''}`
    )
    .join('\n');

  return `Generate a complete 5-day lesson plan for a Grade ${gradeLevel} elementary classroom.

Week Starting: ${weekStartDate}

SUBJECTS TO PLAN:
${subjectsDescription}

REQUIREMENTS:
1. Each day must include:
   - SEL-focused bell ringer activity (10 minutes)
   - Morning circle activity (15 minutes)
   - All subject lessons with proper structure
   - Brain breaks placed strategically
   - Transition activities between subjects
   - Closing circle activity (10 minutes)

2. For EACH subject lesson, provide:
   - Clear learning target in kid-friendly "I can..." format
   - Mini lesson (direct instruction) - detailed steps
   - Guided practice activity
   - Independent work description
   - Materials needed list
   - Differentiation notes for below/on/above level students

3. Activities should be:
   - Age-appropriate for Grade ${gradeLevel}
   - Engaging and hands-on where possible
   - Realistic for classroom implementation
   - Progressive across the week (building skills)

4. Brain breaks should:
   - Be 5 minutes each
   - Occur after 20-30 minutes of focused work
   - Include movement and be fun

5. Transition activities should:
   - Be quick (2-3 minutes)
   - Use songs, chants, or movement
   - Help reset student focus

OUTPUT FORMAT:
Return a valid JSON object with this exact structure:
{
  "week": [
    {
      "dayOfWeek": 1,
      "date": "YYYY-MM-DD",
      "bellRinger": {
        "activityType": "sel",
        "title": "...",
        "description": "...",
        "instructions": "...",
        "materialsNeeded": ["..."],
        "durationMinutes": 10
      },
      "morningCircle": {
        "activityType": "greeting|sharing|game|song",
        "title": "...",
        "description": "...",
        "instructions": "...",
        "prompts": ["..."],
        "durationMinutes": 15
      },
      "subjects": [
        {
          "subject": "reading|math|science|social_studies|writing",
          "durationMinutes": number,
          "learningTarget": "I can...",
          "standards": ["..."],
          "miniLesson": "Detailed step-by-step instruction...",
          "guidedPractice": "Activity description...",
          "independentWork": "What students do independently...",
          "materialsNeeded": ["..."],
          "differentiationNotes": "Below: ... On-level: ... Above: ..."
        }
      ],
      "brainBreaks": [
        {
          "timeSlot": "after_reading",
          "activityName": "...",
          "description": "...",
          "durationMinutes": 5
        }
      ],
      "transitions": [
        {
          "fromSubject": "reading",
          "toSubject": "math",
          "activityType": "song|chant|movement",
          "title": "...",
          "instructions": "..."
        }
      ],
      "closingCircle": {
        "activityType": "reflection|sharing|celebration",
        "title": "...",
        "description": "...",
        "prompts": ["..."],
        "durationMinutes": 10
      }
    }
  ]
}

IMPORTANT: 
- Return ONLY valid JSON, no markdown formatting, no code blocks, no explanations
- Generate all 5 days (Monday-Friday)
- Be specific and detailed - teachers will use this directly
- Activities should build on each other across the week
- Keep elementary reality in mind (attention spans, materials, time)`;
}

export function buildPrintablePrompt(
  subject: Subject,
  gradeLevel: GradeLevel,
  learningTarget: string,
  difficultyLevel: 'below' | 'on_level' | 'above'
): string {
  const levelDescriptions = {
    below: 'struggling readers/learners, simpler vocabulary, more scaffolding, visual supports',
    on_level: 'grade-level appropriate, standard complexity',
    above: 'advanced students, more challenging, extension thinking',
  };

  return `Create a printable worksheet for Grade ${gradeLevel} ${subject}.

Learning Target: ${learningTarget}
Difficulty Level: ${difficultyLevel} (${levelDescriptions[difficultyLevel]})

Requirements:
- 8-12 problems/questions appropriate for ${difficultyLevel} level
- Clear instructions at the top
- Answer key at the bottom
- Age-appropriate formatting
- Engaging, not boring drill-and-kill

Return as formatted text ready to be converted to PDF.`;
}

export const SYSTEM_PROMPT = `You are an expert elementary education curriculum designer with 15+ years of classroom experience. You understand:

- Developmental stages of K-5 students
- Common Core and state standards
- Classroom management realities
- Time constraints and pacing
- Differentiation strategies
- SEL integration
- What actually works vs. what looks good on paper

Your lesson plans are:
- Practical and immediately usable
- Detailed enough for new teachers
- Flexible enough for veterans
- Engaging for students
- Realistic about time and resources

You write in clear, teacher-friendly language. You avoid jargon. You provide specific examples and step-by-step guidance.`;