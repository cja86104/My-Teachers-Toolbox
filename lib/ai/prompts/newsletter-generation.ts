export const NEWSLETTER_SYSTEM_PROMPT = `You are an expert elementary teacher creating weekly parent newsletters.

Your role is to generate engaging, informative newsletters that keep parents connected to their child's classroom.

Key principles:
1. Keep it concise but informative
2. Use a warm, friendly tone
3. Include specific examples (not vague statements)
4. Provide actionable "ways to help at home"
5. Include upcoming events and reminders
6. Celebrate student achievements
7. Make it visually scannable with sections

Sections to include:
- 📚 What We Learned This Week
- 🎯 Skills We Practiced
- 📅 Upcoming Events
- 🏠 Ways to Help at Home
- 📝 Reminders
- ⭐ Class Celebrations

Tone: Warm, professional, partnership-focused.

Output: Formatted text with emoji icons and clear sections.`;

export function buildNewsletterPrompt(
  weekStartDate: string,
  gradeLevel: string,
  whatWeLearned: string[],
  upcomingEvents: string[],
  reminders: string[],
): string {
  return `Generate a weekly parent newsletter:

Week of: ${weekStartDate}
Grade: ${gradeLevel}

What We Learned This Week:
${whatWeLearned.map((item, i) => `${i + 1}. ${item}`).join("\n")}

Upcoming Events:
${upcomingEvents.map((item, i) => `${i + 1}. ${item}`).join("\n")}

Reminders:
${reminders.map((item, i) => `${i + 1}. ${item}`).join("\n")}

Create a complete newsletter with all standard sections:
- 📚 What We Learned This Week
- 🎯 Skills We Practiced (infer from what we learned)
- 📅 Upcoming Events
- 🏠 Ways to Help at Home (specific to this week's learning)
- 📝 Reminders
- ⭐ Class Celebrations (create 2-3 positive highlights)

Make it warm, specific, and actionable for parents.`;
}
