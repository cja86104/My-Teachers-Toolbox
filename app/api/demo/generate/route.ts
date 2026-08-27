import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { parseRequestBody } from '@/lib/validation/request'
import { generateWithAI } from '@/lib/ai/deepseek'
import { getClientIp } from '@/lib/utils/client-ip'
import {
  checkAnonRateLimit,
  type AnonRateLimitVerdict,
} from '@/lib/supabase/anon-rate-limit'
import { DEMO_ANON, DEMO_ANON_DAILY_LIMIT } from '@/lib/supabase/rate-limit-policy'

export const maxDuration = 60

const CORS: HeadersInit = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
}

// Must match the p_route value the limiter buckets on. Hard-coded rather than
// read from the request so a proxy rewrite can never split one endpoint across
// two buckets.
const DEMO_ROUTE = '/api/demo/generate'

/**
 * Maps a non-allow verdict to a client response.
 *
 * `unavailable` is a 503, not a 429: the visitor did nothing wrong, the check
 * itself failed. Distinguishing them keeps the modal's message honest and
 * makes the two cases separable in logs.
 */
function denied(verdict: Exclude<AnonRateLimitVerdict, 'allow'>): NextResponse {
  if (verdict === 'ip_limited') {
    return NextResponse.json(
      { error: "You've reached the demo limit. Wait a moment and try again." },
      {
        status: 429,
        headers: { ...CORS, 'Retry-After': String(DEMO_ANON.windowSeconds) },
      },
    )
  }

  if (verdict === 'daily_limited') {
    return NextResponse.json(
      {
        error:
          "The free demo has hit today's limit. Start a free trial for unlimited use.",
      },
      { status: 429, headers: { ...CORS, 'Retry-After': '3600' } },
    )
  }

  return NextResponse.json(
    { error: 'The demo is temporarily unavailable. Please try again shortly.' },
    { status: 503, headers: { ...CORS, 'Retry-After': '30' } },
  )
}

const RequestSchema = z.object({
  tool: z.enum(['plan', 'email', 'activities']),
  grade: z.string().min(1).max(20),
  topic: z.string().min(1).max(200),
})

const DEMO_SYSTEM_PROMPT = `You are an expert K-5 teacher and curriculum designer. Return only the requested content in plain text — no JSON, no markdown, no code blocks. Write in a practical, direct teacher voice.`

function buildPrompt(tool: string, grade: string, topic: string): string {
  const gradeLabel = grade.toUpperCase()

  if (tool === 'plan') {
    return `You are an expert K-5 lesson planner. Create a single 45-minute lesson plan.
Grade: ${grade}
Topic: ${topic}

Return ONLY plain text. No markdown, no JSON, no code blocks. Use exactly this format:

${gradeLabel} GRADE · LESSON PLAN · 45 MINUTES
${topic}

OBJECTIVE
[2-3 sentences: what students will know and be able to do]

WARM-UP (5 min)
[specific, concrete warm-up activity]

MINI-LESSON (12 min)
[specific teaching moves — what the teacher says and models]

GUIDED PRACTICE (15 min)
[specific partner or group activity with student actions]

INDEPENDENT (8 min)
[specific individual task]

CLOSE (5 min)
[closure strategy and exit ticket]

DIFFERENTIATION
  · Below level — [specific scaffold]
  · On level — as written
  · Above level — [specific extension]

MATERIALS
[comma-separated list]`
  }

  if (tool === 'email') {
    return `You are an expert at teacher-parent communication. Write a warm, professional parent email.
Grade: ${grade}
Situation: ${topic}

Return ONLY the plain text email. No JSON, no markdown. Exactly this format:

Subject: [specific, clear subject line]

Hi [Parent/Guardian],

[2-3 warm, specific paragraphs about the situation]

Warmly,
[Teacher Name]
Room [#] · ${grade} Grade`
  }

  // activities
  return `You are an expert K-5 teacher creating ready-to-run classroom activities.
Grade: ${grade}
Topic: ${topic}

Return ONLY plain text. No JSON, no markdown. Exactly this format:

${gradeLabel} GRADE · ACTIVITY SET · ${topic.toUpperCase()}

3 ready-to-run activities — pick one or run all three across the week.

────────────────────────────────────────
ACTIVITY 1 · [Type] ([time] min)
────────────────────────────────────────
SETUP
[what to prepare before class]

WHAT STUDENTS DO
[specific student actions and sentence stem if useful]

TEACHER MOVE
[what to listen for, who to pull aside]

────────────────────────────────────────
ACTIVITY 2 · [Type] ([time] min)
────────────────────────────────────────
SETUP
[brief setup]

WHAT STUDENTS DO
[specific actions]

DIFFERENTIATION
  · Support — [specific]
  · Extend — [specific]

────────────────────────────────────────
ACTIVITY 3 · [Type] ([time] min)
────────────────────────────────────────
SETUP
[brief setup]

WHAT STUDENTS DO
[specific actions]

────────────────────────────────────────
MATERIALS NEEDED
[specific list]`
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS })
}

export async function POST(request: NextRequest) {
  const { data: body, response: invalid } = await parseRequestBody(request, RequestSchema)
  if (invalid) {
    return NextResponse.json(
      { error: 'Invalid request.' },
      { status: 400, headers: CORS },
    )
  }

  // Enforced after validation (so malformed requests never consume budget) and
  // before generateWithAI (so a denial never bills OpenRouter). This endpoint is
  // in publicPaths, meaning the authenticated per-route limiter in
  // lib/supabase/middleware.ts never sees it — this is its only ceiling.
  const verdict = await checkAnonRateLimit({
    clientIp: getClientIp(request.headers),
    route: DEMO_ROUTE,
    perIp: DEMO_ANON,
    dailyLimit: DEMO_ANON_DAILY_LIMIT,
  })

  if (verdict !== 'allow') {
    return denied(verdict)
  }

  const { tool, grade, topic } = body
  const prompt = buildPrompt(tool, grade, topic)

  try {
    const result = await generateWithAI(DEMO_SYSTEM_PROMPT, prompt, 900, undefined, { tier: 'pro' })
    return NextResponse.json(
      { output: result.content.trim() },
      { headers: CORS },
    )
  } catch (err) {
    console.error('[demo/generate] error:', err)
    return NextResponse.json(
      { error: 'Generation failed. Please try again.' },
      { status: 500, headers: CORS },
    )
  }
}
