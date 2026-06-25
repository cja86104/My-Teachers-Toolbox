import { describe, it, expect } from 'vitest'
import {
  HEAVY,
  MEDIUM,
  LIGHT,
  RATE_LIMITS,
} from '@/lib/supabase/rate-limit-policy'

describe('rate-limit tier constants', () => {
  it('Heavy = 5 requests per 60s', () => {
    expect(HEAVY).toEqual({ limit: 5, windowSeconds: 60 })
  })

  it('Medium = 6 requests per 60s', () => {
    expect(MEDIUM).toEqual({ limit: 6, windowSeconds: 60 })
  })

  it('Light = 10 requests per 60s', () => {
    expect(LIGHT).toEqual({ limit: 10, windowSeconds: 60 })
  })

  it('tiers are strictly ordered Heavy < Medium < Light by limit', () => {
    // The whole point of tiering is that higher-cost routes get tighter
    // budgets. A future edit that flips this ordering would mean the
    // policy file is internally inconsistent.
    expect(HEAVY.limit).toBeLessThan(MEDIUM.limit)
    expect(MEDIUM.limit).toBeLessThan(LIGHT.limit)
  })

  it('all tiers share the same window (60s)', () => {
    expect(HEAVY.windowSeconds).toBe(60)
    expect(MEDIUM.windowSeconds).toBe(60)
    expect(LIGHT.windowSeconds).toBe(60)
  })
})

describe('RATE_LIMITS map — tier assignments', () => {
  // Source-of-truth lists. If a route's cost changes (e.g. someone raises
  // a maxTokens cap), update this test in lockstep with the policy file.
  const HEAVY_ROUTES = [
    '/api/planner/generate', // up to 16k output tokens
    '/api/planner/regenerate-day', // 8k
    '/api/emergency/sub-bundle', // 6k
    '/api/ai/transcribe', // 25 MB upload cap
  ] as const

  const MEDIUM_ROUTES = [
    '/api/planner/regenerate-subject',
    '/api/planner/materials',
    '/api/emergency/sub-plans',
    '/api/emergency/batch-tasks',
    '/api/emergency/conference-kit',
    '/api/emergency/standards-filler',
    '/api/documents/generate',
    '/api/generate-runsheet',
    '/api/ai/refine',
    '/api/standards/search',
  ] as const

  const LIGHT_ROUTES = [
    '/api/activities/generate',
    '/api/ai/reflection',
    '/api/ai/reflection-insights',
    '/api/emergency/behavior-plan',
    '/api/emergency/calming-strategies',
    '/api/emergency/coverage',
    '/api/emergency/data-meeting',
    '/api/emergency/incident',
    '/api/emergency/medical',
    '/api/emergency/pacing',
    '/api/emergency/pacing-triage',
    '/api/emergency/parent-email',
    '/api/emergency/priority',
    '/api/emergency/referral-template',
    '/api/emergency/reset-toolkit',
    '/api/emergency/room-reset',
    '/api/emergency/rubric',
    '/api/emergency/supply-list',
    '/api/emergency/translate',
    '/api/generate-email',
    '/api/generate-emergency-solution',
    '/api/generate-newsletter',
  ] as const

  it.each(HEAVY_ROUTES)('%s is in the Heavy tier', (route: string) => {
    expect(RATE_LIMITS.get(route)).toBe(HEAVY)
  })

  it.each(MEDIUM_ROUTES)('%s is in the Medium tier', (route: string) => {
    expect(RATE_LIMITS.get(route)).toBe(MEDIUM)
  })

  it.each(LIGHT_ROUTES)('%s is in the Light tier', (route: string) => {
    expect(RATE_LIMITS.get(route)).toBe(LIGHT)
  })

  it('contains every classified route and no extras', () => {
    // Guards against a route being added to the policy without being
    // classified in this test (which would leave it untested), or
    // being removed from the policy without being removed here.
    const expected = new Set<string>([
      ...HEAVY_ROUTES,
      ...MEDIUM_ROUTES,
      ...LIGHT_ROUTES,
    ])
    const actual = new Set(RATE_LIMITS.keys())
    expect(actual).toEqual(expected)
  })

  it('returns undefined for an unknown path (middleware will not rate-limit)', () => {
    expect(RATE_LIMITS.get('/api/some/route/not/in/the/map')).toBeUndefined()
    expect(RATE_LIMITS.get('/')).toBeUndefined()
    expect(RATE_LIMITS.get('/dashboard')).toBeUndefined()
  })
})
