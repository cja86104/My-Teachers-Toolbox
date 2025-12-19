export const SEED_ACTIVITIES = [
  // Bell Ringers - SEL
  {
    type: "bell_ringer",
    category: "sel",
    title: "Draw Something Happy",
    description: "Students draw something that makes them happy",
    instructions: `1. Before students arrive, write on board: "Draw something that makes you happy"
2. Place paper and crayons/markers on each desk
3. As students enter, they see the prompt and start immediately
4. No verbal directions needed - they know the routine
5. Teacher circulates, greets students individually
6. After 8-10 minutes, transition to morning circle`,
    duration_minutes: 10,
    grade_levels: ["K", "1", "2", "3", "4", "5"],
    materials_needed: ["Paper", "Crayons or markers"],
    setup_time: "5min",
    tags: ["sel", "art", "morning", "no-prep"],
    energy_level: "calm",
    space_needed: "desk",
    public: true,
  },
  {
    type: "bell_ringer",
    category: "sel",
    title: "Gratitude Journal",
    description: "Write or draw three things you're grateful for",
    instructions: `1. Students have gratitude journals at their desks
2. Prompt on board: "Write or draw 3 things you're grateful for today"
3. Younger students can draw, older students write
4. Optional: Share one with a partner after 5 minutes
5. Collect journals or have students keep them in desks`,
    duration_minutes: 10,
    grade_levels: ["1", "2", "3", "4", "5"],
    materials_needed: ["Journals or paper", "Pencils"],
    setup_time: "none",
    tags: ["sel", "writing", "gratitude", "daily"],
    energy_level: "calm",
    space_needed: "desk",
    public: true,
  },

  // Brain Breaks - Calm
  {
    type: "brain_break",
    category: "calm",
    title: "Stretch & Breathe",
    description: "Quick stretching and breathing exercise",
    instructions: `1. "Everyone stand by your desk"
2. "Reach your arms up HIGH to the ceiling" (model it)
3. "Now reach down LOW to touch your toes" (don't force it)
4. "Take a deep breath IN through your nose" (count to 4)
5. "Breathe OUT through your mouth" (count to 4)
6. Repeat 3 times
7. "Shake it out and sit back down"`,
    duration_minutes: 5,
    grade_levels: ["K", "1", "2", "3", "4", "5"],
    materials_needed: [],
    setup_time: "none",
    tags: ["movement", "breathing", "calm", "no-prep"],
    energy_level: "calm",
    space_needed: "desk",
    public: true,
  },

  // Brain Breaks - High Energy
  {
    type: "brain_break",
    category: "movement",
    title: "Jump & Wiggle",
    description: "High-energy movement to wake up bodies",
    instructions: `1. "Stand up and find your space"
2. "Jump 10 times!" (count together)
3. "Wiggle your whole body like jelly!"
4. "Touch your toes, then reach for the sky - 5 times!"
5. "Run in place for 10 seconds"
6. "Freeze like a statue!"
7. "Take a deep breath and sit down"`,
    duration_minutes: 5,
    grade_levels: ["K", "1", "2", "3", "4", "5"],
    materials_needed: [],
    setup_time: "none",
    tags: ["movement", "high-energy", "quick", "no-prep"],
    energy_level: "high",
    space_needed: "desk",
    public: true,
  },

  // Morning Circle - Greeting
  {
    type: "morning_circle",
    category: "greeting",
    title: "High-Five Circle",
    description: "Students greet each other with high-fives",
    instructions: `1. Students sit in circle on carpet
2. Teacher starts: "Good morning [Name]!" with high-five
3. That student responds: "Good morning [Teacher name]!"
4. That student turns to next person: "Good morning [Name]!"
5. Continue around entire circle
6. Keep it moving - should take about 5 minutes
7. Optional: add fist bump or special handshake variation`,
    duration_minutes: 15,
    grade_levels: ["K", "1", "2", "3", "4", "5"],
    materials_needed: [],
    setup_time: "none",
    tags: ["community", "greeting", "circle-time", "daily"],
    energy_level: "moderate",
    space_needed: "carpet",
    public: true,
  },

  // Transitions
  {
    type: "transition",
    category: "song",
    title: "Clean Up Song",
    description: "Song for transitioning from activity to activity",
    instructions: `1. Sing: "Clean up, clean up, everybody clean up"
2. Students know this means put materials away
3. Sing on repeat until area is clean
4. Add hand motions: sweeping, putting away
5. When done: "1, 2, 3, eyes on me!"
6. Students respond: "1, 2, eyes on you!"`,
    duration_minutes: 2,
    grade_levels: ["K", "1", "2", "3"],
    materials_needed: [],
    setup_time: "none",
    tags: ["song", "routine", "cleanup", "transition"],
    energy_level: "moderate",
    space_needed: "desk",
    public: true,
  },

  // Fast Finishers
  {
    type: "fast_finisher",
    category: "reading",
    title: "Independent Reading",
    description: "Students read books from classroom library",
    instructions: `1. Students who finish early know routine
2. Get independent reading book from book box
3. Read silently at desk or in reading corner
4. Optional: Fill out "books I've read" log
5. Teacher checks in quietly with students
6. No need to announce - students know the routine`,
    duration_minutes: 15,
    grade_levels: ["1", "2", "3", "4", "5"],
    materials_needed: ["Classroom library", "Reading logs (optional)"],
    setup_time: "none",
    tags: ["reading", "independent", "quiet", "literacy"],
    energy_level: "calm",
    space_needed: "desk",
    public: true,
  },
];
