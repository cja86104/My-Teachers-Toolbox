'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { useRouter } from 'next/navigation'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'

/**
 * Turns every `demo_locked` refusal into a trial offer instead of an error.
 *
 * ── Why this is one component and not fifteen edits ──────────────────────────
 * The server refuses saves, edits and exports for the demo account with a
 * structured 403 (lib/supabase/demo.ts). Around a dozen client components call
 * those endpoints, and each has its own `if (!response.ok) throw` followed by a
 * destructive toast — so without this, a visitor who clicks Save sees a red
 * error toast reading "demo_locked". That reads as a broken product at exactly
 * the moment we want it to read as a reason to sign up.
 *
 * Patching those dozen error handlers individually would work, but every one
 * would need re-patching whenever a tool is added, and missing one is invisible
 * until a visitor hits it. Intercepting the response once, here, covers every
 * current and future blocked action by construction.
 *
 * ── Why the interceptor returns a promise that never settles ─────────────────
 * The caller must not continue. If the original 403 is handed back, the
 * component's own error path still runs and still fires its toast — the dialog
 * would appear on top of a red "demo_locked" banner, which is worse than
 * either alone. A never-settling promise leaves the caller parked in its
 * loading state, hidden behind the dialog.
 *
 * That parked state is why the dialog has no dismiss affordance and cannot be
 * closed by clicking away: both of its buttons resolve it. "Start free trial"
 * navigates out of the demo entirely; "Keep exploring" calls router.refresh(),
 * which remounts the tree and clears the stranded loading state. There is no
 * path that leaves a visitor looking at a spinner that will never finish.
 *
 * ── Scope ────────────────────────────────────────────────────────────────────
 * Mounted with `enabled={false}` for every real user, in which case it patches
 * nothing and renders only its children. `window.fetch` is restored on unmount,
 * and the patch is installed once per mount rather than per render.
 *
 * This is presentation only. The control is the server's refusal; this decides
 * what the visitor sees when that refusal arrives. A visitor who calls the
 * endpoint directly still gets the 403.
 */

const DEMO_LOCKED_CODE = 'demo_locked'
const DEMO_CAPACITY_CODE = 'demo_capacity'

/**
 * Titles by code. The body text always comes from the server, so wording can
 * change server-side without a redeploy of this component; only the heading is
 * decided here, because the two situations are genuinely different and a
 * visitor who is over the weekly cap should not be told saving is off.
 */
const TITLES: Record<string, string> = {
  [DEMO_LOCKED_CODE]: 'Available with a free trial',
  [DEMO_CAPACITY_CODE]: 'The live demo is busy right now',
}

interface DemoNoticePayload {
  readonly error: string
  readonly message: string
}

function isDemoNoticePayload(value: unknown): value is DemoNoticePayload {
  if (typeof value !== 'object' || value === null) return false
  const candidate = value as { error?: unknown; message?: unknown }
  if (typeof candidate.message !== 'string') return false
  return (
    candidate.error === DEMO_LOCKED_CODE || candidate.error === DEMO_CAPACITY_CODE
  )
}

interface DemoNotice {
  readonly title: string
  readonly message: string
}

const DEFAULT_LOCKED_MESSAGE =
  'Saving, editing, exporting and regenerating are turned off in the live ' +
  'demo. Start your free trial to create and keep your own work.'

interface DemoGate {
  /** True only inside a demo session. */
  readonly isDemo: boolean
  /**
   * Opens the same dialog the interceptor shows, without a request.
   *
   * Needed because two exports are built entirely in the browser — jsPDF in
   * sub-plans-generator.tsx and window.print() in lesson-plan-client.tsx.
   * Neither sends anything to the server, so neither the middleware block nor
   * the fetch interceptor can see them. A component that owns one of those
   * calls this instead of running it.
   */
  readonly showDemoLocked: (message?: string) => void
}

const DemoGateContext = createContext<DemoGate>({
  isDemo: false,
  showDemoLocked: () => {},
})

/**
 * Read the demo gate from any client component under the dashboard layout.
 *
 * Outside the provider it reports `isDemo: false` and does nothing, so a
 * component using it is safe to render anywhere.
 */
export function useDemoGate(): DemoGate {
  return useContext(DemoGateContext)
}

interface DemoLockedProviderProps {
  readonly enabled: boolean
  readonly children: ReactNode
}

export function DemoLockedProvider({ enabled, children }: DemoLockedProviderProps) {
  const router = useRouter()
  const [notice, setNotice] = useState<DemoNotice | null>(null)

  useEffect(() => {
    if (!enabled) return

    const originalFetch = window.fetch

    window.fetch = async (
      input: RequestInfo | URL,
      init?: RequestInit,
    ): Promise<Response> => {
      const response = await originalFetch(input, init)

      // Cheap early exit: almost every response leaves here untouched, so the
      // body is never read and streaming responses are never disturbed.
      // 403 is a blocked action (§6); 429 is a usage cap (§7).
      if (response.status !== 403 && response.status !== 429) return response

      // Read the clone, never the original — consuming the real body would
      // break the caller in the case where this turns out not to be ours.
      let payload: unknown
      try {
        payload = await response.clone().json()
      } catch {
        return response
      }

      if (!isDemoNoticePayload(payload)) return response

      setNotice({
        title: TITLES[payload.error] ?? TITLES[DEMO_LOCKED_CODE],
        message: payload.message,
      })
      return new Promise<Response>(() => {})
    }

    return () => {
      window.fetch = originalFetch
    }
  }, [enabled])

  const startTrial = useCallback(() => {
    // Full navigation rather than router.push: the exit route has to clear the
    // demo session cookies server-side before /signup is reachable, and a
    // client-side transition would skip that round trip.
    window.location.href = '/api/demo/exit-to-signup?next=/signup'
  }, [])

  const keepExploring = useCallback(() => {
    setNotice(null)
    // Clears the loading state left behind by the parked fetch above.
    router.refresh()
  }, [router])

  const showDemoLocked = useCallback(
    (customMessage?: string) => {
      if (!enabled) return
      setNotice({
        title: TITLES[DEMO_LOCKED_CODE],
        message: customMessage ?? DEFAULT_LOCKED_MESSAGE,
      })
    },
    [enabled],
  )

  const gate = useMemo<DemoGate>(
    () => ({ isDemo: enabled, showDemoLocked }),
    [enabled, showDemoLocked],
  )

  return (
    <DemoGateContext.Provider value={gate}>
      {children}

      <Dialog open={notice !== null}>
        <DialogContent
          className="sm:max-w-md"
          // No close button, and clicks outside or Escape do not dismiss.
          // Something in the page is parked mid-request; one of the two
          // buttons below has to run to clear it.
          onPointerDownOutside={(event) => event.preventDefault()}
          onEscapeKeyDown={(event) => event.preventDefault()}
        >
          <DialogHeader>
            <DialogTitle>
              {notice?.title ?? TITLES[DEMO_LOCKED_CODE]}
            </DialogTitle>
            <DialogDescription>
              {notice?.message ?? DEFAULT_LOCKED_MESSAGE}
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="flex-col gap-2 sm:flex-row sm:justify-end">
            <Button variant="outline" onClick={keepExploring}>
              Keep exploring
            </Button>
            <Button
              onClick={startTrial}
              className="bg-[#f97316] text-white hover:bg-[#ea580c]"
            >
              Start your 14-day free trial
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DemoGateContext.Provider>
  )
}
