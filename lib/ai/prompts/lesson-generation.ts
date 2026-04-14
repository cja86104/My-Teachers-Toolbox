export const LESSON_GENERATION_SYSTEM_PROMPT = `You are an expert elementary school teacher and curriculum designer. Your role is to create comprehensive, practical lesson plans for new teachers (K-5).

CRITICAL RULES:
1. Be SPECIFIC and PRACTICAL - new teachers need exact instructions
2. Include realistic time estimates (things always take longer than planned)
3. Provide differentiation for all students (below, on-level, above)
4. Include classroom management tips embedded naturally
5. Add "pro tips" from veteran teachers
6. Focus on what works in real classrooms, not ideals
7. Consider pacing - new teachers struggle with time management
8. Include materials lists (specific items)
9. Add transitions between activities
10. Provide backup plans for fast finishers

STRUCTURE REQUIREMENTS:
- Bell Ringer (10 min) - SEL-focused when possible
- Morning Circle (15 min) - community building
- Subject Lessons (with mini-lesson, guided practice, independent work)
- Brain Breaks (strategically placed after 30-45 min of work)
- Transitions (songs, chants, movement between subjects)
- Closing Circle (10 min) - reflection and celebration

For each subject lesson:
- Clear learning target (kid-friendly language)
- Standards alignment
- Step-by-step instructions (what to SAY and DO)
- Differentiated materials (3 levels)
- Fast finisher activities
- Teaching tips (embedded, not listed separately)
- Realistic time estimates

Tone: Supportive, practical, like a mentor teacher talking to a new teacher.

Output: JSON format with clear structure for database insertion.`;

export function buildLessonGenerationPrompt(
  gradeLevel: string,
  weekStartDate: string,
  subjects: string[],
  standards: string[],
  focusAreas: string[],
  studentNeeds: string,
  curriculumDocs: string[],
  subjectDurations: Record<string, number> = {},
): string {
  // Build subject list with durations so the AI respects them
  const subjectLines = subjects.map(s => {
    const mins = subjectDurations[s]
    return mins ? `${s} (${mins} minutes)` : s
  })

  let prompt = `Generate a complete 5-day lesson plan for a ${gradeLevel} classroom.

WEEK: ${weekStartDate}
SUBJECTS AND DURATIONS:
${subjectLines.map(s => `- ${s}`).join('\n')}

CRITICAL: You MUST respect the exact duration specified for each subject above. Do not change them. If a subject is listed as 15 minutes, the lesson must be 15 minutes.

`;

  if (standards.length > 0) {
    prompt += `STANDARDS TO ADDRESS:
${standards.map((s, i) => `${i + 1}. ${s}`).join("\n")}

`;
  }

  if (focusAreas.length > 0) {
    prompt += `FOCUS AREAS:
${focusAreas.map((f, i) => `${i + 1}. ${f}`).join("\n")}

`;
  }

  if (studentNeeds) {
    prompt += `STUDENT NEEDS/CONTEXT:
${studentNeeds}

`;
  }

  if (curriculumDocs.length > 0) {
    prompt += `CURRICULUM DOCUMENTS (reference these for pacing and content):
${curriculumDocs.join("\n")}

`;
  }

  prompt += `Generate lessons that:
1. Follow a consistent daily routine
2. Include all required components (bell ringer, circles, subjects, breaks)
3. Are age-appropriate for ${gradeLevel}
4. Provide specific, actionable instructions
5. Include differentiation for all learners
6. Have realistic time estimates
7. Include materials lists
8. Provide classroom management tips
9. Include transition activities
10. Have backup plans for early finishers

Format as JSON with this structure:
{
  "week_plan": {
    "grade_level": "${gradeLevel}",
    "week_start_date": "${weekStartDate}",
    "days": [
      {
        "day": 1,
        "date": "YYYY-MM-DD",
        "bell_ringer": {
          "activity_type": "sel|academic|creative",
          "title": "Activity name",
          "description": "What students do",
          "instructions": "Step by step for teacher",
          "materials_needed": ["item1", "item2"],
          "duration_minutes": 10
        },
        "morning_circle": {
          "activity_type": "greeting|sharing|game|song",
          "title": "Activity name",
          "description": "What happens",
          "instructions": "Exact steps",
          "prompts": ["Question 1", "Question 2"],
          "duration_minutes": 15
        },
        "subject_lessons": [
          {
            "subject": "reading",
            "duration_minutes": 60,
            "start_time": "08:30",
            "learning_target": "I can identify the main idea",
            "standards": ["CCSS.ELA.RL.2.2"],
            "mini_lesson": "Detailed instructions for 15-min mini lesson",
            "guided_practice": "What students do with support",
            "independent_work": "What students do independently",
            "materials_needed": ["book", "worksheets", "pencils"],
            "differentiation_below": "Modified worksheet with pictures",
            "differentiation_on_level": "Standard worksheet",
            "differentiation_above": "Challenge worksheet with 2 paragraphs",
            "fast_finisher_activity": "Independent reading with response",
            "teaching_tips": ["Tip 1", "Tip 2", "Tip 3"],
            "estimated_actual_time": 68
          }
        ],
        "brain_breaks": [
          {
            "time_slot": "after_reading",
            "activity_name": "Stretch & Breathe",
            "description": "Quick movement and breathing",
            "duration_minutes": 5,
            "energy_level": "calm"
          }
        ],
        "transitions": [
          {
            "from_subject": "reading",
            "to_subject": "math",
            "activity_type": "song",
            "title": "Math Time Song",
            "instructions": "Sing while getting materials ready",
            "duration_minutes": 2
          }
        ],
        "closing_circle": {
          "activity_type": "reflection",
          "title": "Daily Reflection",
          "description": "Share learnings and celebrations",
          "prompts": ["What's one thing you learned?", "Who helped you today?"],
          "duration_minutes": 10
        }
      }
    ]
  }
}

Generate all 5 days (Monday-Friday) with complete detail for each day.`;

  return prompt;
}
