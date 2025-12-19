export const SEED_COMMUNICATION_TEMPLATES = [
  {
    type: "email",
    situation: "Positive Update",
    subject_line: "Great day for [Student Name]!",
    template_text: `Hi [Parent Name],

I wanted to share that [Student Name] had a wonderful day today!

[Specific example of what they did well - e.g., "During our reading lesson, [Student Name] volunteered to share their thinking about the main idea and gave such a thoughtful response."]

[Student Name] is [positive trait - e.g., "a thoughtful reader"] and it really shows in [subject/situation - e.g., "our literacy discussions"].

Keep up the great work at home!

Best,
[Your Name]`,
    customizable_fields: [
      "Parent Name",
      "Student Name",
      "Specific example",
      "Positive trait",
      "Subject/situation",
      "Your Name",
    ],
    tone: "friendly",
    grade_levels: ["K", "1", "2", "3", "4", "5"],
  },
  {
    type: "email",
    situation: "Academic Concern",
    subject_line: "Checking in about [Student Name]",
    template_text: `Hi [Parent Name],

I wanted to reach out about [Student Name]'s progress in [subject].

I've noticed [specific observation - e.g., "[Student Name] has been having difficulty with multiplication facts during our math lessons."]

Here's what I'm doing at school:
[Strategy 1 - e.g., "Providing extra practice time with manipulatives"]
[Strategy 2 - e.g., "Working in a small group for additional support"]

Here's how you can help at home:
[Home strategy 1 - e.g., "Practice multiplication facts for 5-10 minutes each night"]
[Home strategy 2 - e.g., "Use flashcards or online games"]

I'm confident that with support at school and home, [Student Name] will make progress. Let's touch base in two weeks to see how things are going.

Please feel free to reach out if you have questions!

Best,
[Your Name]`,
    customizable_fields: [
      "Parent Name",
      "Student Name",
      "Subject",
      "Specific observation",
      "School strategies",
      "Home strategies",
      "Your Name",
    ],
    tone: "professional",
    grade_levels: ["K", "1", "2", "3", "4", "5"],
  },
  {
    type: "email",
    situation: "Behavior Issue",
    subject_line: "Following up about today",
    template_text: `Hi [Parent Name],

I wanted to let you know about something that happened today with [Student Name].

[Specific description of what happened - e.g., "During math, [Student Name] had difficulty following directions and was disruptive to classmates by talking while I was teaching."]

Here's what I did:
[Action taken - e.g., "I moved [Student Name] to a different seat and had a private conversation about expectations."]

[Student Name] and I talked about [what you discussed - e.g., "how important it is to listen when others are talking and to follow directions the first time."]

Moving forward:
[Plan - e.g., "I'll continue to give [Student Name] positive reinforcement when following expectations and will check in daily."]

Could you please:
[Parent action - e.g., "Talk with [Student Name] tonight about classroom expectations and the importance of respectful behavior."]

I know we can work together on this. Please let me know if you have questions or concerns.

Best,
[Your Name]`,
    customizable_fields: [
      "Parent Name",
      "Student Name",
      "What happened",
      "Action taken",
      "What you discussed",
      "Plan going forward",
      "Parent action requested",
      "Your Name",
    ],
    tone: "professional",
    grade_levels: ["K", "1", "2", "3", "4", "5"],
  },
];
