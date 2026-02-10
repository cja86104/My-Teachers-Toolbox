interface SubjectInput {
  name: string;
  duration: number;
  standards?: string;
  objectives?: string;
  notes?: string;
}

interface DayInput {
  day_of_week: string;
  date: string;
  subjects: SubjectInput[];
}

interface WeekPlannerInput {
  grade_level: string;
  week_start_date: string;
  days?: DayInput[];
  subjects?: SubjectInput[]; // Alternative: pass subjects directly without day structure
  curriculumContext?: string; // Injected curriculum from teacher's uploads
}

export function buildWeekPlannerPrompt(input: WeekPlannerInput): string {
  const { grade_level, week_start_date, days, subjects, curriculumContext } = input;

  // Build detailed day-by-day context
  let daysContext: string;
  
  if (days && days.length > 0) {
    // Use provided days structure
    daysContext = days
      .map((day) => {
        const subjectsText = day.subjects
          .map((subject) => {
            let subjectInfo = `    - ${subject.name} (${subject.duration} minutes)`;
            if (subject.standards)
              subjectInfo += `\n      Standards: ${subject.standards}`;
            if (subject.objectives)
              subjectInfo += `\n      Objectives: ${subject.objectives}`;
            if (subject.notes) subjectInfo += `\n      Focus: ${subject.notes}`;
            return subjectInfo;
          })
          .join("\n");

        return `  ${day.day_of_week} (${day.date}):\n${subjectsText || "    No subjects planned"}`;
      })
      .join("\n\n");
  } else if (subjects && subjects.length > 0) {
    // Generate days from subjects (legacy format)
    const subjectsText = subjects
      .map((subject) => {
        let subjectInfo = `    - ${subject.name} (${subject.duration} minutes)`;
        if (subject.standards)
          subjectInfo += `\n      Standards: ${subject.standards}`;
        if (subject.objectives)
          subjectInfo += `\n      Objectives: ${subject.objectives}`;
        if (subject.notes) subjectInfo += `\n      Focus: ${subject.notes}`;
        return subjectInfo;
      })
      .join("\n");
    daysContext = `  Daily subjects:\n${subjectsText}`;
  } else {
    daysContext = "  No subjects planned";
  }

  // Build curriculum context section if available
  let curriculumSection = "";
  if (curriculumContext && curriculumContext.trim().length > 0) {
    curriculumSection = `
${curriculumContext}

**CRITICAL INSTRUCTION:** The curriculum context above contains the teacher's actual district curriculum, pacing guides, and uploaded documents. You MUST:
1. Use standards, objectives, and pacing from the teacher's curriculum documents FIRST
2. Follow the teacher's district pacing guide if one is provided
3. Align lessons to the specific standards listed in their curriculum maps
4. Reference specific unit names, essential questions, and resources from their curriculum
5. Only use generic standards if the teacher has not uploaded relevant curriculum

`;
  }

  return `Generate a complete weekly lesson plan for Grade ${grade_level}.

**Week Starting:** ${week_start_date}
${curriculumSection}
**Daily Schedule:**
${daysContext}

**IMPORTANT INSTRUCTIONS:**

1. **Generate ONLY the days and subjects specified above.** If a day has no subjects, set subjects to an empty array.

2. **For each subject on each day:**
   - Create a complete, detailed lesson plan specifically for what the teacher requested for THAT day
   - Use the provided standards, objectives, and focus areas for that specific day
   - Make each day's lesson DISTINCT and focused on that day's specific goals
   - Do NOT repeat the same content across multiple days
   ${curriculumContext ? "- PRIORITIZE standards and content from the teacher's curriculum documents above" : ""}

3. **Response Format:** Return ONLY valid JSON with this exact structure (no markdown, no code blocks):

{
  "days": [
    {
      "day_of_week": "Monday",
      "date": "2025-01-13",
      "morning_routine": "Brief description of morning routine and setup",
      "subjects": [
        {
          "subject": "Math",
          "duration_minutes": 60,
          "standards": ["CCSS.MATH.3.NBT.A.2"],
          "objectives": [
            "Students will add two-digit numbers with regrouping",
            "Students will explain their reasoning using place value"
          ],
          "materials": [
            "Base-ten blocks",
            "Whiteboard and markers",
            "Student math journals"
          ],
          "lesson_flow": [
            {
              "section": "Opening/Hook",
              "duration_minutes": 8,
              "description": "Engaging introduction to the lesson",
              "teacher_actions": "What the teacher does during this section",
              "student_actions": "What students do during this section",
              "management_tips": "Classroom management strategies for this section"
            },
            {
              "section": "Mini-Lesson",
              "duration_minutes": 12,
              "description": "Direct instruction on the concept",
              "teacher_actions": "Teaching actions",
              "student_actions": "Student actions",
              "management_tips": "Management tips"
            },
            {
              "section": "Guided Practice",
              "duration_minutes": 15,
              "description": "Teacher-supported practice",
              "teacher_actions": "Teaching actions",
              "student_actions": "Student actions",
              "management_tips": "Management tips"
            },
            {
              "section": "Independent Practice",
              "duration_minutes": 18,
              "description": "Students work independently",
              "teacher_actions": "Teaching actions",
              "student_actions": "Student actions",
              "management_tips": "Management tips"
            },
            {
              "section": "Closing",
              "duration_minutes": 7,
              "description": "Wrap up and review",
              "teacher_actions": "Teaching actions",
              "student_actions": "Student actions",
              "management_tips": "Management tips"
            }
          ],
          "differentiation": {
            "below_grade_level": "Support strategies for struggling students",
            "on_grade_level": "Strategies for on-level students",
            "above_grade_level": "Extension activities for advanced students",
            "ell_support": "Support for English Language Learners",
            "special_needs": "Accommodations for students with special needs"
          },
          "assessment": "How you will assess student learning",
          "homework": "Optional homework assignment or null",
          "notes": "Important teacher notes or reminders"
        }
      ],
      "closing_routine": "Brief description of end-of-day routine"
    }
  ]
}

4. **Time Management:**
   - Ensure lesson_flow sections add up to the specified duration_minutes
   - Use realistic time estimates for elementary students
   - Account for transitions between activities

5. **Quality Standards:**
   - Each lesson should be detailed, practical, and classroom-ready
   - Include specific examples and concrete activities
   - Provide actionable teacher and student actions
   - Include meaningful differentiation strategies
   - Keep management tips practical and specific

Generate the complete lesson plan now as valid JSON only.`;
}
