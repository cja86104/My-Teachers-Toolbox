'use client'

import { useCallback, useState } from 'react'
import { useToast } from '@/components/ui/use-toast'
import { useDemoGate } from '@/components/demo/demo-locked-provider'
import type { GeneratedDocument } from '@/lib/export/document-exporter'

/**
 * "Save to Google Drive", written once for the whole app.
 *
 * ── Why a hook and not a component ───────────────────────────────────────────
 * The two places that offer this do not look alike. Activities shows a
 * self-contained Save menu; the Planner already has its own Download dropdown
 * that teachers know, and Drive belongs as one more item inside it rather than
 * as a second competing button.
 *
 * Sharing the behaviour and not the markup is what lets both be true while
 * keeping one implementation of the request, the not-connected redirect, the
 * error wording and the demo guard. A copy in each component is how this
 * codebase ended up with a Drive save in Documents and nothing anywhere else.
 *
 * ── The demo ─────────────────────────────────────────────────────────────────
 * /activities and /planner are live-demo sections (lib/demo/sections.ts).
 * `/api/google/*` is not on the demo path allowlist, so a demo visitor's
 * request would come back as an opaque `demo_route_not_available` 403 that the
 * DemoLockedProvider does not recognise and cannot turn into a trial offer.
 * Refusing here instead produces the real "start your free trial" dialog.
 */

export interface DriveLink {
  readonly url: string
  readonly name: string
}

export interface SaveToDriveResult {
  /** Uploads `document` to the signed-in teacher's Drive as a Google Doc. */
  readonly saveToDrive: (document: GeneratedDocument) => Promise<void>
  readonly saving: boolean
  /** Set after a successful save so the caller can render a link to the file. */
  readonly driveLink: DriveLink | null
}

/**
 * @param noun what the artefact is called in demo copy — "activity", "week plan".
 */
export function useSaveToDrive(noun: string): SaveToDriveResult {
  const { toast } = useToast()
  const { isDemo, showDemoLocked } = useDemoGate()
  const [saving, setSaving] = useState(false)
  const [driveLink, setDriveLink] = useState<DriveLink | null>(null)

  const saveToDrive = useCallback(
    async (document: GeneratedDocument) => {
      if (isDemo) {
        showDemoLocked(
          'Saving to Google Drive is turned off in the live demo. Start your ' +
            `free trial to keep your own ${noun}s in your Drive.`,
        )
        return
      }

      setSaving(true)
      setDriveLink(null)

      try {
        const response = await fetch('/api/google/drive/save', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ document }),
        })

        const data = await response.json()

        // 409 means the account has no live Drive connection — either never
        // connected, or the teacher revoked access from her Google account
        // page. Both are fixed the same way, so both send her to the consent
        // screen rather than showing an error she cannot act on.
        if (
          response.status === 409 &&
          (data.code === 'not_connected' || data.code === 'reauth_required')
        ) {
          toast({
            title:
              data.code === 'not_connected'
                ? 'Connect Google Drive'
                : 'Reconnect Google Drive',
            description: 'Taking you to Google to approve access.',
          })
          window.location.href = '/api/google/connect'
          return
        }

        if (!response.ok) {
          throw new Error(data.error || 'Could not save to Google Drive.')
        }

        // Returned for the caller to render as a link rather than opened here:
        // window.open after an await is treated as an unrequested popup and
        // gets blocked.
        setDriveLink({ url: data.webViewLink, name: data.name })
        toast({
          title: 'Saved to Google Drive',
          description: `${data.name} is in your Drive.`,
        })
      } catch (error) {
        toast({
          title: 'Could not save to Drive',
          description:
            error instanceof Error ? error.message : 'Please try again.',
          variant: 'destructive',
        })
      } finally {
        setSaving(false)
      }
    },
    [isDemo, showDemoLocked, noun, toast],
  )

  return { saveToDrive, saving, driveLink }
}
