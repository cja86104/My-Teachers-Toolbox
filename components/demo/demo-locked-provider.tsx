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

interface DemoLockedPayload {
  readonly error: string
  readonly message: string
}

function isDemoLockedPayload(value: unknown): value is DemoLockedPayload {
  if (typeof value !== 'object' || value === null) return false
  const candidate = value as { error?: unknown; message?: unknown }
  return (
    candidate.error === DEMO_LOCKED_CODE && typeof candidate.message === 'string'
  )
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
  const [message, setMessage] = useState<string | null>(null)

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
      if (response.status !== 403) return response

      // Read the clone, never the original — consuming the real body would
      // break the caller in the case where this turns out not to be ours.
      let payload: unknown
      try {
        payload = await response.clone().json()
      } catch {
        return response
      }

      if (!isDemoLockedPayload(payload)) return response

      setMessage(payload.message)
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
    setMessage(null)
    // Clears the loading state left behind by the parked fetch above.
    router.refresh()
  }, [router])

  const showDemoLocked = useCallback(
    (customMessage?: string) => {
      if (!enabled) return
      setMessage(customMessage ?? DEFAULT_LOCKED_MESSAGE)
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

      <Dialog open={message !== null}>
        <DialogContent
          className="sm:max-w-md"
          // No close button, and clicks outside or Escape do not dismiss.
          // Something in the page is parked mid-request; one of the two
          // buttons below has to run to clear it.
          onPointerDownOutside={(event) => event.preventDefault()}
          onEscapeKeyDown={(event) => event.preventDefault()}
        >
          <DialogHeader>
            <DialogTitle>Available with a free trial</DialogTitle>
            <DialogDescription>
              {message ?? DEFAULT_LOCKED_MESSAGE}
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
