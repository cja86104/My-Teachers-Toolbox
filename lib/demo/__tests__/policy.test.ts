import { describe, it, expect } from 'vitest'
import {
  checkDemoAccess,
  isDemoWriteBlocked,
  shouldMeterDemoRequest,
} from '@/lib/demo/policy'
import { DEMO_SECTIONS } from '@/lib/demo/sections'

/**
 * Executable version of the adversarial QA pass in §10 step 9.
 *
 * The demo's entire safety argument rests on this policy being default-deny
 * and on its matching being segment-aware. Both are the kind of property that
 * is easy to break with a plausible-looking edit and impossible to notice by
 * clicking around — a loosened prefix silently grants access to a sibling
 * route, and nothing in the UI changes.
 *
 * The `blocked` group below is the list from §5 verbatim, plus the paths the
 * audit turned up afterwards. If any of those ever start returning `allow`,
 * that is a live security regression, not a failing test.
 */
describe('checkDemoAccess', () => {
  describe('the ten in-scope sections are reachable', () => {
    for (const section of DEMO_SECTIONS) {
      it(`allows ${section.path} (${section.title})`, () => {
        expect(checkDemoAccess(section.path)).toEqual({ kind: 'allow' })
      })
    }

    it('allows nested routes under a section (saved plan, edit view)', () => {
      expect(checkDemoAccess('/planner/new')).toEqual({ kind: 'allow' })
      expect(checkDemoAccess('/planner/abc-123')).toEqual({ kind: 'allow' })
      expect(checkDemoAccess('/planner/abc-123/edit')).toEqual({ kind: 'allow' })
    })

    it('normalises a trailing slash', () => {
      expect(checkDemoAccess('/planner/')).toEqual({ kind: 'allow' })
      expect(checkDemoAccess('/emergency/sub-readiness/')).toEqual({ kind: 'allow' })
    })
  })

  describe('the audited generation routes are reachable', () => {
    const allowed = [
      '/api/emergency/sub-plans',
      '/api/emergency/class-snapshot',
      '/api/emergency/day-at-glance',
      '/api/emergency/sub-feedback',
      '/api/sub-readiness',
      '/api/emergency/parent-email',
      '/api/emergency/conference-kit',
      '/api/emergency/translate',
      '/api/emergency/pacing',
      '/api/emergency/pacing-triage',
      '/api/emergency/priority',
      '/api/emergency/standards-filler',
      '/api/emergency/sub-bundle',
      '/api/emergency/coverage',
      '/api/emergency/coverage-settings',
      '/api/emergency/schedule-changes',
      '/api/emergency/calming-strategies',
      '/api/emergency/referral-template',
      '/api/emergency/behavior-plan',
      '/api/emergency/reset-toolkit',
      '/api/emergency/parent-contacts',
      '/api/emergency/parent-contacts/42',
      '/api/emergency/data-meeting',
      '/api/emergency/rubric',
      '/api/planner/generate',
      '/api/planner/materials',
      '/api/planner/regenerate-day',
      '/api/planner/regenerate-subject',
      '/api/planner/section',
      '/api/planner/update-day',
      '/api/planner/update-subject',
      '/api/planner/export/abc-123',
      '/api/activities',
      '/api/activities/generate',
      '/api/activities/abc-123',
      '/api/standards/search',
      '/api/ai/refine',
      '/api/demo/start',
      '/api/demo/exit-to-signup',
    ]

    for (const path of allowed) {
      it(`allows ${path}`, () => {
        expect(checkDemoAccess(path)).toEqual({ kind: 'allow' })
      })
    }
  })

  describe('§5 blocked surface — these must never return allow', () => {
    const blockedPages = [
      '/settings/profile',
      '/settings/preferences',
      '/settings/privacy',
      '/settings/portal',
      '/settings',
      '/team',
      '/team/grade',
      '/team/students',
      '/dashboard',
      '/documents',
      '/curriculum',
      '/notifications',
      '/tutorials',
      '/communication',
      '/runsheet',
      '/timesavers',
      '/onboarding',
      '/portal/some-code',
      // Real emergency categories that are out of scope for the demo (§4).
      '/emergency',
      '/emergency/safety',
      '/emergency/logistics',
      '/emergency/timesavers',
    ]

    for (const path of blockedPages) {
      it(`redirects ${path} to the hub`, () => {
        expect(checkDemoAccess(path)).toEqual({ kind: 'redirect_hub' })
      })
    }

    const blockedApis = [
      '/api/account/delete',
      '/api/stripe/checkout',
      '/api/stripe/portal',
      '/api/stripe/usage',
      '/api/teams/grade/1/invite',
      '/api/teams/grade/1/members',
      '/api/teams/students',
      '/api/notifications',
      '/api/notifications/mark-all-read',
      '/api/goals',
      '/api/activity',
      '/api/ai/reflection',
      '/api/ai/reflection-insights',
      '/api/ai/transcribe',
      '/api/documents/generate',
      '/api/curriculum',
      '/api/portal/some-code',
      '/api/tutorials',
      '/api/communication/logs',
      '/api/emergency/incidents-log',
      '/api/emergency/medical',
      '/api/emergency/allergy-cards',
      '/api/emergency/incident',
      '/api/emergency/inventory',
      '/api/emergency/supply-list',
      '/api/emergency/batch-tasks',
      '/api/generate-runsheet',
      '/api/generate-newsletter',
      // Public by design for real signups, and specifically dangerous for the
      // shared account: these would overwrite the demo profile and stamp trial
      // fields onto it. The fence is not gated on isPublicPath for this reason.
      '/api/auth/complete-signup',
      '/api/auth/activate-trial',
    ]

    for (const path of blockedApis) {
      it(`blocks ${path} with JSON, not a redirect`, () => {
        expect(checkDemoAccess(path)).toEqual({ kind: 'block_api' })
      })
    }
  })

  describe('conversion intent goes through the exit flow, not the hub', () => {
    it('sends /signup to exit with next=/signup', () => {
      expect(checkDemoAccess('/signup')).toEqual({
        kind: 'redirect_exit',
        next: '/signup',
      })
    })

    it('preserves /login as the destination', () => {
      expect(checkDemoAccess('/login')).toEqual({
        kind: 'redirect_exit',
        next: '/login',
      })
    })

    it('routes the server sign-out route to the exit flow', () => {
      expect(checkDemoAccess('/signout')).toEqual({
        kind: 'redirect_exit',
        next: '/signup',
      })
    })

    it('treats the subscription page as conversion intent, not a dead end', () => {
      expect(checkDemoAccess('/settings/subscription')).toEqual({
        kind: 'redirect_exit',
        next: '/signup',
      })
    })
  })

  describe('prefix matching cannot leak to sibling routes', () => {
    it('does not let /planner grant /planner-internal', () => {
      expect(checkDemoAccess('/planner-internal')).toEqual({ kind: 'redirect_hub' })
    })

    it('does not let /api/activities grant /api/activities-admin', () => {
      expect(checkDemoAccess('/api/activities-admin')).toEqual({ kind: 'block_api' })
    })

    it('does not let /api/demo grant /api/demo-admin', () => {
      expect(checkDemoAccess('/api/demo-admin')).toEqual({ kind: 'block_api' })
    })

    it('treats coverage and coverage-settings as separate allowlist entries', () => {
      // Both are allowed, but only because both are listed. Segment-aware
      // matching means the first does not imply the second.
      expect(checkDemoAccess('/api/emergency/coverage')).toEqual({ kind: 'allow' })
      expect(checkDemoAccess('/api/emergency/coverage-settings')).toEqual({ kind: 'allow' })
    })

    it('does not let the root path grant everything', () => {
      expect(checkDemoAccess('/')).toEqual({ kind: 'allow' })
      expect(checkDemoAccess('/anything-else')).toEqual({ kind: 'redirect_hub' })
    })
  })

  describe('defensive cases', () => {
    it('refuses any path containing dot segments', () => {
      expect(checkDemoAccess('/api/emergency/../account/delete')).toEqual({
        kind: 'block_api',
      })
      expect(checkDemoAccess('/planner/../settings/subscription')).toEqual({
        kind: 'block_api',
      })
    })

    it('allows Next.js internals so RSC and HMR keep working', () => {
      expect(checkDemoAccess('/_next/webpack-hmr')).toEqual({ kind: 'allow' })
    })

    it('blocks a bare /api', () => {
      expect(checkDemoAccess('/api')).toEqual({ kind: 'block_api' })
    })

    it('allows the public marketing and legal surface', () => {
      for (const path of ['/privacy', '/terms', '/faq', '/contact', '/refund', '/help', '/blog/some-post', '/student-data', '/our-story', '/accessibility']) {
        expect(checkDemoAccess(path)).toEqual({ kind: 'allow' })
      }
    })
  })
})

/**
 * §6 server layer. Every case here is a route the demo IS allowed to reach, so
 * the path allowlist above has already said yes — this is the second gate that
 * decides whether the method may do its job.
 */
describe('isDemoWriteBlocked', () => {
  describe('persistence and export are refused', () => {
    const blocked: ReadonlyArray<readonly [string, string]> = [
      ['POST', '/api/emergency/sub-feedback'],
      ['POST', '/api/sub-readiness'],
      ['POST', '/api/emergency/coverage-settings'],
      ['POST', '/api/emergency/schedule-changes'],
      ['POST', '/api/emergency/parent-contacts'],
      ['PUT', '/api/emergency/parent-contacts/42'],
      ['DELETE', '/api/emergency/parent-contacts/42'],
      ['POST', '/api/activities'],
      ['PATCH', '/api/activities/abc-123'],
      ['DELETE', '/api/activities/abc-123'],
      ['GET', '/api/planner/export/abc-123'],
      // Planner: everything after the first generation. Manual edits are
      // persistence; regeneration is an unbounded AI spend on one plan.
      ['POST', '/api/planner/update-day'],
      ['POST', '/api/planner/update-subject'],
      ['PATCH', '/api/planner/section'],
      ['POST', '/api/planner/regenerate-day'],
      ['POST', '/api/planner/regenerate-subject'],
    ]

    for (const [method, path] of blocked) {
      it(`blocks ${method} ${path}`, () => {
        expect(isDemoWriteBlocked(path, method)).toBe(true)
      })
    }

    it('is case-insensitive about the method', () => {
      expect(isDemoWriteBlocked('/api/activities', 'post')).toBe(true)
    })

    it('normalises a trailing slash', () => {
      expect(isDemoWriteBlocked('/api/activities/', 'POST')).toBe(true)
    })
  })

  describe('reads and pure generation are untouched', () => {
    const allowed: ReadonlyArray<readonly [string, string]> = [
      // Read halves of the read/write pairs above.
      ['GET', '/api/emergency/sub-feedback'],
      ['GET', '/api/sub-readiness'],
      ['GET', '/api/emergency/coverage-settings'],
      ['GET', '/api/emergency/schedule-changes'],
      ['GET', '/api/emergency/parent-contacts'],
      ['GET', '/api/activities'],
      // Pure AI generation — no DB write, nothing to gate.
      ['POST', '/api/emergency/rubric'],
      ['POST', '/api/emergency/sub-plans'],
      ['POST', '/api/emergency/parent-email'],
      ['POST', '/api/standards/search'],
      ['POST', '/api/ai/refine'],
      // The planner's first generation runs for real; the plan it creates is
      // scoped to the generating browser by lib/demo/plan-ownership.ts, which
      // middleware cannot do because the row ids live in the request body.
      ['POST', '/api/planner/generate'],
      ['POST', '/api/planner/materials'],
    ]

    for (const [method, path] of allowed) {
      it(`allows ${method} ${path}`, () => {
        expect(isDemoWriteBlocked(path, method)).toBe(false)
      })
    }

    it('does NOT let the /api/activities POST block swallow activity generation', () => {
      // The single most important case in this file. An 'exact' rule is what
      // keeps POST /api/activities/generate working while POST /api/activities
      // is refused. A subtree rule here would silently disable the Activities
      // tool in the demo, and the only symptom would be a trial CTA appearing
      // where the generate button should be.
      expect(isDemoWriteBlocked('/api/activities', 'POST')).toBe(true)
      expect(isDemoWriteBlocked('/api/activities/generate', 'POST')).toBe(false)
    })
  })
})

/**
 * §7 metering. The predicate is derived from the two gates above rather than
 * listed, so these cases pin the derivation itself — particularly that it
 * cannot meter something already refused (which would let a visitor spend the
 * shared weekly budget on requests that never reach a model).
 */
describe('shouldMeterDemoRequest', () => {
  describe('AI generation is metered', () => {
    const metered = [
      '/api/emergency/sub-plans',
      '/api/emergency/parent-email',
      '/api/emergency/conference-kit',
      '/api/emergency/rubric',
      '/api/emergency/behavior-plan',
      '/api/emergency/calming-strategies',
      '/api/emergency/sub-bundle',
      '/api/standards/search',
      '/api/ai/refine',
      '/api/activities/generate',
      '/api/planner/generate',
      '/api/planner/materials',
    ]

    for (const path of metered) {
      it(`meters POST ${path}`, () => {
        expect(shouldMeterDemoRequest(path, 'POST')).toBe(true)
      })
    }
  })

  describe('nothing else is metered', () => {
    it('never meters a GET — no generation route in this app is a GET', () => {
      expect(shouldMeterDemoRequest('/api/emergency/rubric', 'GET')).toBe(false)
      expect(shouldMeterDemoRequest('/api/activities', 'GET')).toBe(false)
    })

    it('never meters a page navigation', () => {
      expect(shouldMeterDemoRequest('/planner', 'POST')).toBe(false)
      expect(shouldMeterDemoRequest('/emergency/sub-readiness', 'POST')).toBe(false)
    })

    it('does not meter entering or leaving the demo', () => {
      // Otherwise clicking hub cards would spend the weekly budget without a
      // single model call.
      expect(shouldMeterDemoRequest('/api/demo/start', 'POST')).toBe(false)
      expect(shouldMeterDemoRequest('/api/demo/exit-to-signup', 'POST')).toBe(false)
    })

    it('does not meter an action the write block already refuses', () => {
      // check_demo_usage records as it allows, so metering a refused request
      // would charge the shared budget for something that never ran.
      expect(shouldMeterDemoRequest('/api/activities', 'POST')).toBe(false)
      expect(shouldMeterDemoRequest('/api/planner/update-day', 'POST')).toBe(false)
      expect(shouldMeterDemoRequest('/api/planner/regenerate-day', 'POST')).toBe(false)
      expect(shouldMeterDemoRequest('/api/emergency/parent-contacts', 'POST')).toBe(false)
    })

    it('does not meter a path the allowlist blocks', () => {
      expect(shouldMeterDemoRequest('/api/account/delete', 'POST')).toBe(false)
      expect(shouldMeterDemoRequest('/api/stripe/checkout', 'POST')).toBe(false)
      expect(shouldMeterDemoRequest('/api/ai/transcribe', 'POST')).toBe(false)
    })

    it('is case-insensitive about the method and tolerates a trailing slash', () => {
      expect(shouldMeterDemoRequest('/api/emergency/rubric/', 'post')).toBe(true)
    })
  })
})
