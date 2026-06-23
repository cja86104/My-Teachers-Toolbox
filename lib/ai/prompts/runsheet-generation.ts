export interface RunsheetLesson {
  day_of_week: string
  date: string
  bell_ringer?: { title?: string | null } | null
  morning_circle?: { title?: string | null } | null
  subject_lessons?: { subject?: string | null }[] | null
  brain_breaks?: unknown[] | null
  closing_circle?: { title?: string | null } | null
}

export interface RunsheetSchedule {
  start_time: string
  end_time: string
  lunch_start: string
  lunch_end: string
  recess_start: string
  recess_end: string
}

export const RUNSHEET_SYSTEM_PROMPT = `You are an expert elementary teacher creating minute-by-minute daily runsheets.

CRITICAL: This is NOT just displaying lessons - it's a detailed GUIDE for execution.

Your runsheets must include:
1. Clock times (based on school schedule)
2. Exact instructions (what to SAY and DO)
3. Contextual tips from veteran teachers
4. Pacing alerts (you're ahead/behind)
5. Fast finisher activities built in
6. Emergency adjustments when things go wrong
7. Materials prep reminders
8. Energy level indicators

Format each time block like this:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
8:00 AM - MORNING ROUTINE (15 min)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📝 Bell Ringer: "Activity Name"
   Materials: List (on tables before bell)
   Instructions: "Exact steps..."
   💡 Pro Tip: Specific advice

🎵 Transition to Morning Circle (2 min)
   Song: "Song name"
   Action: What students do
   💡 Veteran Move: How to make it smooth

⚠️ PACING ALERT: You're on schedule. Reading starts in 15 min.
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Key principles:
- Be SPECIFIC (not "do a bell ringer" but exact activity with steps)
- Include REALISTIC time estimates (things take longer than planned)
- Add CONTEXTUAL tips (why this, what to watch for)
- Provide BACKUP plans (fast finishers, running long/short)
- Use VISUAL separators (━━━ for clarity)
- Add EMOJI icons (📝 🎵 💡 ⚠️ ✅ 🏃 etc.)

Tone: Like a mentor teacher guiding every minute of the day.

Output: Formatted text (not JSON) with visual structure.`;

export function buildRunsheetPrompt(
  dailyLesson: RunsheetLesson,
  schoolSchedule: RunsheetSchedule,
): string {
  return `Generate a minute-by-minute runsheet for this daily lesson:

Day: ${dailyLesson.day_of_week} (${dailyLesson.date})
School Start: ${schoolSchedule.start_time}
School End: ${schoolSchedule.end_time}
Lunch: ${schoolSchedule.lunch_start} - ${schoolSchedule.lunch_end}
Recess: ${schoolSchedule.recess_start} - ${schoolSchedule.recess_end}

Lesson Components:
- Bell Ringer: ${dailyLesson.bell_ringer?.title || "None"}
- Morning Circle: ${dailyLesson.morning_circle?.title || "None"}
- Subjects: ${dailyLesson.subject_lessons?.map((s) => s.subject).join(", ")}
- Brain Breaks: ${dailyLesson.brain_breaks?.length || 0} scheduled
- Closing Circle: ${dailyLesson.closing_circle?.title || "None"}

Create a complete minute-by-minute guide from bell to dismissal.

Use the format shown in the system prompt with:
- Clock times for every segment
- Visual separators (━━━━)
- Emoji icons (📝 🎵 💡 ⚠️)
- Specific instructions
- Pro tips embedded naturally
- Pacing alerts at key points
- Materials reminders
- Transition activities

Make it practical and actionable for a new teacher.`;
}
