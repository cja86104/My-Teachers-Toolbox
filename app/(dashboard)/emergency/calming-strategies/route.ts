import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { grade_level, situation, time_available } = body;

    // Algorithm-based calming strategies (no AI cost)
    const strategyDatabase: Record<string, any> = {
      anxiety: {
        "1": [
          {
            title: "Deep Belly Breathing",
            duration: "1 minute",
            description:
              "1. Put one hand on your belly\n2. Breathe in slowly through your nose (count to 3)\n3. Feel your belly get bigger like a balloon\n4. Breathe out slowly through your mouth (count to 3)\n5. Repeat 5 times",
          },
          {
            title: "5 Finger Breathing",
            duration: "1 minute",
            description:
              "1. Hold up one hand\n2. Use your other finger to trace\n3. Breathe IN as you trace up each finger\n4. Breathe OUT as you trace down\n5. Do all 5 fingers",
          },
          {
            title: "Name It to Tame It",
            duration: "1 minute",
            description:
              '1. Say: "I feel worried"\n2. Say: "My body feels tense"\n3. Say: "I am safe right now"\n4. Take 3 slow deep breaths\n5. Notice how you feel now',
          },
        ],
        "2": [
          {
            title: "Box Breathing",
            duration: "2 minutes",
            description:
              "1. Breathe in for 4 counts\n2. Hold for 4 counts\n3. Breathe out for 4 counts\n4. Hold for 4 counts\n5. Trace a box shape with your finger while breathing\n6. Repeat 5 times",
          },
          {
            title: "Worry Time-Out",
            duration: "2 minutes",
            description:
              "1. Imagine putting your worry in a box\n2. Say: \"I'll think about this later\"\n3. Take 5 deep breaths\n4. Think of something you're looking forward to\n5. Return to your work",
          },
          {
            title: "Progressive Muscle Relaxation",
            duration: "2 minutes",
            description:
              "1. Squeeze your hands tight (5 seconds)\n2. Let go and notice the difference\n3. Scrunch your shoulders up (5 seconds)\n4. Drop and relax\n5. Tense your legs (5 seconds)\n6. Release and feel calm",
          },
        ],
        "5": [
          {
            title: "5-4-3-2-1 Grounding",
            duration: "5 minutes",
            description:
              "Look around and name:\n5 things you can see\n4 things you can touch\n3 things you can hear\n2 things you can smell\n1 thing you can taste\n\nThis brings you back to the present moment.",
          },
          {
            title: "Calm Corner Time",
            duration: "5 minutes",
            description:
              "1. Go to a quiet space\n2. Use a fidget or stress ball\n3. Do 10 slow breaths\n4. Think of your favorite place\n5. Draw or color for 3 minutes\n6. Return when ready",
          },
          {
            title: "Body Scan",
            duration: "5 minutes",
            description:
              "1. Sit or lie comfortably\n2. Notice your toes - are they tense?\n3. Move up to legs, belly, arms, shoulders\n4. Relax each part as you notice it\n5. End at your head\n6. Take 3 final deep breaths",
          },
        ],
        "10": [
          {
            title: "Guided Imagery",
            duration: "10 minutes",
            description:
              "1. Close your eyes\n2. Imagine your favorite safe place\n3. What do you see? Hear? Smell?\n4. Notice all the details\n5. Stay there as long as you need\n6. Slowly return when ready",
          },
          {
            title: "Mindful Drawing",
            duration: "10 minutes",
            description:
              "1. Get paper and colors\n2. Draw slowly and carefully\n3. Focus only on the drawing\n4. Notice the colors and shapes\n5. Don't worry about it being perfect\n6. Breathe slowly while drawing",
          },
          {
            title: "Worry Journal",
            duration: "10 minutes",
            description:
              "1. Write down what's worrying you\n2. Draw a picture of the worry\n3. Write 3 things that are going well\n4. Write 1 thing you can control\n5. Make a small plan\n6. Put the paper away",
          },
        ],
      },
      anger: {
        "1": [
          {
            title: "Count to 10",
            duration: "1 minute",
            description:
              "1. Stop what you're doing\n2. Take a step back\n3. Count slowly to 10\n4. Take a deep breath at 5\n5. Notice if you feel calmer",
          },
          {
            title: "Clenched Fist Release",
            duration: "1 minute",
            description:
              "1. Make tight fists\n2. Squeeze really hard (10 seconds)\n3. Release and shake your hands\n4. Notice the anger leaving\n5. Repeat 3 times",
          },
          {
            title: "Cool Down Words",
            duration: "1 minute",
            description:
              'Say to yourself:\n"I can stay calm"\n"This feeling will pass"\n"I can handle this"\n"Breathe"\n"I\'m in control"',
          },
        ],
        "2": [
          {
            title: "Wall Push-Ups",
            duration: "2 minutes",
            description:
              "1. Face a wall\n2. Put hands on wall\n3. Do 10 slow push-ups\n4. Feel the energy release\n5. Take 5 deep breaths\n6. Repeat if needed",
          },
          {
            title: "Turtle Technique",
            duration: "2 minutes",
            description:
              '1. Pull into your "shell" (hug yourself)\n2. Take 3 slow breaths\n3. Think about the problem\n4. Come out of shell\n5. Use calm words\n6. Make a plan',
          },
          {
            title: "Ice Cube Trick",
            duration: "2 minutes",
            description:
              "1. Hold an ice cube (or cold water)\n2. Focus on how it feels\n3. Your anger can't be your main focus\n4. Let the cold wake you up\n5. The intense feeling passes\n6. Your anger passes too",
          },
        ],
        "5": [
          {
            title: "Take a Break Walk",
            duration: "5 minutes",
            description:
              "1. Ask for a break\n2. Walk slowly around the room or hall\n3. Count your steps\n4. Take deep breaths while walking\n5. Think about what happened\n6. Return when calm",
          },
          {
            title: "Anger Volcano",
            duration: "5 minutes",
            description:
              "1. Draw a volcano\n2. Label what made you angry\n3. Color how hot your anger is\n4. Draw the volcano cooling down\n5. Write 3 ways to release anger safely\n6. Choose one to try",
          },
          {
            title: "Peaceful Place Visualization",
            duration: "5 minutes",
            description:
              "1. Close your eyes\n2. Imagine a peaceful place\n3. See yourself there, calm\n4. Stay there for 3 minutes\n5. Bring that calm back with you\n6. Open eyes slowly",
          },
        ],
        "10": [
          {
            title: "Physical Release",
            duration: "10 minutes",
            description:
              "1. Ask to go to gym or outside\n2. Run, jump, or shoot hoops\n3. Get the energy out\n4. Focus on the movement\n5. When tired, stretch\n6. Return to class calm",
          },
          {
            title: "Problem-Solving Plan",
            duration: "10 minutes",
            description:
              "1. Write what made you angry\n2. Write how your body felt\n3. List 3 things you could do\n4. Pick the best choice\n5. Write what happened\n6. How do you feel now?",
          },
          {
            title: "Art Expression",
            duration: "10 minutes",
            description:
              "1. Get art supplies\n2. Draw or paint your feelings\n3. Use colors that match your mood\n4. No talking, just create\n5. When done, take 5 deep breaths\n6. Decide if you want to share",
          },
        ],
      },
      overwhelm: {
        "1": [
          {
            title: "Slow Breathing",
            duration: "1 minute",
            description:
              "1. Breathe in for 4\n2. Breathe out for 6\n3. Longer out breaths calm you\n4. Do this 5 times\n5. Notice the difference",
          },
          {
            title: "One Thing Focus",
            duration: "1 minute",
            description:
              "1. Choose one thing in front of you\n2. Look at only that thing\n3. Notice every detail\n4. Nothing else matters now\n5. You just narrowed your focus",
          },
          {
            title: "Hand on Heart",
            duration: "1 minute",
            description:
              '1. Put your hand on your heart\n2. Feel it beating\n3. Take 5 slow breaths\n4. Say "I can do this"\n5. Feel yourself settle',
          },
        ],
        "2": [
          {
            title: "Brain Dump",
            duration: "2 minutes",
            description:
              "1. Grab paper\n2. Write EVERYTHING on your mind\n3. Don't organize, just dump it out\n4. Everything is out of your head now\n5. Pick ONE thing to focus on\n6. The rest can wait",
          },
          {
            title: "Physical Reset",
            duration: "2 minutes",
            description:
              "1. Stand up\n2. Shake your whole body\n3. Roll your shoulders\n4. Stretch your arms up high\n5. Touch your toes\n6. Take 3 big breaths",
          },
          {
            title: "Counting Breaths",
            duration: "2 minutes",
            description:
              '1. Count "1" breathing in\n2. Count "2" breathing out\n3. Keep counting up to 10\n4. Start over at 1\n5. If you lose count, start over\n6. This focuses your busy mind',
          },
        ],
        "5": [
          {
            title: "Priority Sort",
            duration: "5 minutes",
            description:
              "1. List everything you need to do\n2. Put a star by MUST do today\n3. Put a circle by can wait\n4. Cross out not important\n5. Do ONE star thing\n6. Then the next",
          },
          {
            title: "Sensory Break",
            duration: "5 minutes",
            description:
              "1. Find something soft to touch\n2. Listen to calm music\n3. Look at something calming\n4. Smell something pleasant\n5. Engage your senses\n6. Return refreshed",
          },
          {
            title: "Mindful Minutes",
            duration: "5 minutes",
            description:
              "1. Set a timer for 5 minutes\n2. Close your eyes\n3. Just breathe and be\n4. Don't try to fix anything\n5. When timer goes off, open eyes\n6. One thing at a time now",
          },
        ],
        "10": [
          {
            title: "Complete Brain Break",
            duration: "10 minutes",
            description:
              "1. Stop everything\n2. Go outside if possible\n3. Look at the sky\n4. Notice nature\n5. Breathe fresh air\n6. Remember you're okay\n7. One step at a time",
          },
          {
            title: "Organize and Plan",
            duration: "10 minutes",
            description:
              "1. Write down everything\n2. Sort into categories\n3. Number them 1, 2, 3\n4. Break #1 into small steps\n5. Do just the first small step\n6. Celebrate that step",
          },
          {
            title: "Movement and Music",
            duration: "10 minutes",
            description:
              "1. Put on favorite song\n2. Move however feels good\n3. Dance, stretch, sway\n4. Let the overwhelm move out\n5. Notice your energy shift\n6. Return grounded",
          },
        ],
      },
      sadness: {
        "1": [
          {
            title: "Acknowledge Feelings",
            duration: "1 minute",
            description:
              '1. Say "I feel sad"\n2. Say "It\'s okay to feel sad"\n3. Put your hand on your heart\n4. Take 3 gentle breaths\n5. The feeling is valid',
          },
          {
            title: "Comfort Self-Hug",
            duration: "1 minute",
            description:
              '1. Cross your arms and hug yourself\n2. Pat your arms gently\n3. Say "I\'m here for me"\n4. Rock gently if it helps\n5. Take slow breaths',
          },
          {
            title: "Gratitude Moment",
            duration: "1 minute",
            description:
              "1. Think of one good thing\n2. Really focus on it\n3. Why does it matter?\n4. Hold onto that feeling\n5. Sad can exist with good",
          },
        ],
        "2": [
          {
            title: "Release Tears",
            duration: "2 minutes",
            description:
              "1. Find a private space\n2. It's okay to cry\n3. Tears help release emotion\n4. Don't fight them\n5. When ready, take deep breaths\n6. Wash your face",
          },
          {
            title: "Draw Your Feelings",
            duration: "2 minutes",
            description:
              "1. Get paper and colors\n2. Draw how sad feels\n3. Use colors that match\n4. Don't make it pretty\n5. Just express\n6. You got it out",
          },
          {
            title: "Memory of Happy",
            duration: "2 minutes",
            description:
              "1. Close your eyes\n2. Think of a happy memory\n3. See it like a movie\n4. What made it special?\n5. Hold that feeling\n6. More happy will come",
          },
        ],
        "5": [
          {
            title: "Talk to Someone",
            duration: "5 minutes",
            description:
              "1. Ask to talk to counselor/friend\n2. Say \"I'm feeling sad\"\n3. Share if you want to\n4. Or just sit together\n5. Connection helps\n6. You're not alone",
          },
          {
            title: "Comfort Activities",
            duration: "5 minutes",
            description:
              "1. Read a favorite book\n2. Or draw/color\n3. Or listen to music\n4. Do something gentle\n5. Be kind to yourself\n6. Sad doesn't last forever",
          },
          {
            title: "Hope List",
            duration: "5 minutes",
            description:
              '1. Write "Things to look forward to"\n2. List even small things\n3. Today, this week, this year\n4. There is good coming\n5. Read the list\n6. Hold onto hope',
          },
        ],
        "10": [
          {
            title: "Journal Time",
            duration: "10 minutes",
            description:
              "1. Write everything you're feeling\n2. Don't censor yourself\n3. Let it all out on paper\n4. When done, read it\n5. Add one kind thing to yourself\n6. Close the journal",
          },
          {
            title: "Gentle Movement",
            duration: "10 minutes",
            description:
              "1. Put on soft music\n2. Move slowly and gently\n3. Stretch and sway\n4. Let your body help\n5. Movement can lift mood\n6. Be patient with yourself",
          },
          {
            title: "Connection Exercise",
            duration: "10 minutes",
            description:
              "1. Think of people who care about you\n2. Write their names\n3. Write why they matter\n4. You are loved\n5. This sad will pass\n6. You are not alone",
          },
        ],
      },
      hyperactive: {
        "1": [
          {
            title: "Quick Energy Release",
            duration: "1 minute",
            description:
              "1. Do 10 jumping jacks\n2. Shake your whole body\n3. Take 5 big breaths\n4. Notice the difference\n5. Settle into your space",
          },
          {
            title: "Silent Movement",
            duration: "1 minute",
            description:
              "1. Stand on one foot\n2. Balance for 30 seconds\n3. Switch feet\n4. Focus on staying still\n5. Sit down slowly",
          },
          {
            title: "Freeze Dance",
            duration: "1 minute",
            description:
              "1. Move for 20 seconds\n2. FREEZE for 10 seconds\n3. Move for 20 seconds\n4. FREEZE for 10 seconds\n5. Notice your control",
          },
        ],
        "2": [
          {
            title: "Wall Sit",
            duration: "2 minutes",
            description:
              "1. Stand against a wall\n2. Slide down like sitting\n3. Hold for 30 seconds\n4. Stand up\n5. Repeat 3 times\n6. Energy is released",
          },
          {
            title: "Focus Challenge",
            duration: "2 minutes",
            description:
              "1. Stare at one spot\n2. Don't move for 1 minute\n3. Notice when you want to move\n4. Stay still anyway\n5. You just practiced control\n6. Take 5 slow breaths",
          },
          {
            title: "Heavy Work Activity",
            duration: "2 minutes",
            description:
              "1. Push against a wall (hard!)\n2. Hold for 10 seconds\n3. Rest for 5 seconds\n4. Repeat 5 times\n5. Feel calmer and more focused\n6. Return to work",
          },
        ],
        "5": [
          {
            title: "Movement Break",
            duration: "5 minutes",
            description:
              "1. Ask to walk in the hall\n2. Walk quickly for 2 minutes\n3. Then slow down\n4. Do 10 wall push-ups\n5. Take 10 deep breaths\n6. Return to class",
          },
          {
            title: "Fidget Focus Time",
            duration: "5 minutes",
            description:
              "1. Get a fidget tool\n2. Use it while sitting still\n3. Listen to calm music\n4. Just fidget and breathe\n5. Notice yourself settling\n6. Put fidget away",
          },
          {
            title: "Yoga Sequence",
            duration: "5 minutes",
            description:
              "1. Tree pose (balance)\n2. Mountain pose (still)\n3. Forward fold (stretch)\n4. Child's pose (rest)\n5. Repeat sequence\n6. End sitting quietly",
          },
        ],
        "10": [
          {
            title: "Physical Activity",
            duration: "10 minutes",
            description:
              "1. Go to gym or outside\n2. Run, play, or move freely\n3. Get the wiggles out\n4. Use all your energy\n5. When done, cool down slowly\n6. Return to class calm",
          },
          {
            title: "Structured Movement Game",
            duration: "10 minutes",
            description:
              "1. Simon Says\n2. Red Light Green Light\n3. Follow the Leader\n4. Movement WITH rules\n5. Practice stop and go control\n6. End with deep breaths",
          },
          {
            title: "Creative Channel",
            duration: "10 minutes",
            description:
              "1. Build with blocks or Legos\n2. Focus hands and mind\n3. Create something specific\n4. Small, detailed work\n5. Requires concentration\n6. Energy is channeled",
          },
        ],
      },
      shutdown: {
        "1": [
          {
            title: "Small Connection",
            duration: "1 minute",
            description:
              "1. Just take 3 breaths\n2. Notice one thing you can see\n3. Notice one thing you can hear\n4. You're coming back\n5. It's okay to take time",
          },
          {
            title: "Gentle Touch",
            duration: "1 minute",
            description:
              "1. Touch something soft\n2. Feel its texture\n3. Press your feet on floor\n4. You're here and grounded\n5. Small steps",
          },
          {
            title: "One Word",
            duration: "1 minute",
            description:
              '1. Just say one word\n2. Any word at all\n3. "Hi" or "okay" works\n4. Small connection is enough\n5. More will come',
          },
        ],
        "2": [
          {
            title: "Slow Return",
            duration: "2 minutes",
            description:
              "1. No pressure to talk\n2. Just sit quietly\n3. Breathe slowly\n4. When ready, look around\n5. When ready, small movement\n6. It's okay to take time",
          },
          {
            title: "Safe Space",
            duration: "2 minutes",
            description:
              "1. Find your calm corner\n2. Sit with something comforting\n3. No demands right now\n4. Just be\n5. Come back when ready\n6. You're safe",
          },
          {
            title: "Gentle Stimulation",
            duration: "2 minutes",
            description:
              "1. Hold ice or cold water\n2. The sensation brings you back\n3. Gentle, not scary\n4. Notice the feeling\n5. You're reconnecting\n6. Take your time",
          },
        ],
        "5": [
          {
            title: "Parallel Activity",
            duration: "5 minutes",
            description:
              "1. Adult sits near you\n2. Both color or draw\n3. No need to talk\n4. Just being together\n5. Safe company\n6. Talk when ready",
          },
          {
            title: "Sensory Return",
            duration: "5 minutes",
            description:
              "1. Use a sensory bin\n2. Touch sand, rice, or water\n3. Focus on the feeling\n4. Let it bring you back\n5. Take your time\n6. No rush",
          },
          {
            title: "Music and Movement",
            duration: "5 minutes",
            description:
              "1. Put on favorite song\n2. Move even a little\n3. Sway or tap\n4. Music helps return\n5. It's okay to shut down\n6. Coming back is brave",
          },
        ],
        "10": [
          {
            title: "Full Reset",
            duration: "10 minutes",
            description:
              "1. Take a complete break\n2. Quiet room if possible\n3. Low lights, calm sounds\n4. Rest your nervous system\n5. Come back slowly\n6. Start fresh when ready",
          },
          {
            title: "Draw or Journal",
            duration: "10 minutes",
            description:
              "1. Draw how you feel inside\n2. Or just draw anything\n3. Colors and shapes work\n4. No words needed\n5. Express without talking\n6. Share if you want",
          },
          {
            title: "Safe Person Talk",
            duration: "10 minutes",
            description:
              "1. Sit with trusted adult\n2. They ask gentle questions\n3. Short answers are fine\n4. Or just nod\n5. Connection helps\n6. You're not alone",
          },
        ],
      },
    };

    const time = time_available.toString();
    const strategies =
      strategyDatabase[situation]?.[time] || strategyDatabase["anxiety"][time];

    return NextResponse.json({ strategies });
  } catch (error) {
    console.error("Calming strategies error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
