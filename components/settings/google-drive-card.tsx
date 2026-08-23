'use client'

import { useCallback, useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/components/ui/use-toast'
import { Loader2, HardDrive, ExternalLink } from 'lucide-react'

interface DriveStatus {
  connected: boolean
  googleAccountEmail?: string
  connectedAt?: string
}

/**
 * Connect / disconnect Google Drive.
 *
 * Lives on Privacy & Security rather than under the Documents tool on purpose:
 * a teacher looking for "what has access to my accounts" looks here, and
 * withdrawing consent should be findable without knowing which feature created
 * the connection in the first place.
 */
export function GoogleDriveCard() {
  const { toast } = useToast()
  const [status, setStatus] = useState<DriveStatus | null>(null)
  const [loading, setLoading] = useState(true)
  const [disconnecting, setDisconnecting] = useState(false)
  const [confirmingDisconnect, setConfirmingDisconnect] = useState(false)

  const loadStatus = useCallback(async () => {
    try {
      const response = await fetch('/api/google/status')
      if (response.ok) {
        setStatus(await response.json())
      }
    } catch (error) {
      console.error('Failed to load Google Drive status:', error)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadStatus()
  }, [loadStatus])

  const handleDisconnect = async () => {
    setDisconnecting(true)
    try {
      const response = await fetch('/api/google/disconnect', { method: 'POST' })
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Could not disconnect.')
      }

      setStatus({ connected: false })
      setConfirmingDisconnect(false)

      toast({
        title: 'Google Drive disconnected',
        description: data.revokedAtGoogle
          ? 'Access has been revoked with Google and removed from our records.'
          : 'Removed from our records. You may also want to remove it from your Google account permissions page.',
      })
    } catch (error) {
      toast({
        title: 'Could not disconnect',
        description: error instanceof Error ? error.message : 'Please try again.',
        variant: 'destructive',
      })
    } finally {
      setDisconnecting(false)
    }
  }

  return (
    <Card className="bg-white/60 backdrop-blur-sm">
      <CardHeader>
        <div className="flex items-center gap-2">
          <HardDrive className="h-5 w-5 text-slate-700" />
          <CardTitle className="text-slate-900">Google Drive</CardTitle>
          {status?.connected && (
            <Badge className="bg-green-100 text-green-800">Connected</Badge>
          )}
        </div>
        <CardDescription className="text-slate-600">
          Save documents you create straight into your own Google Drive as
          editable Google Docs.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {loading ? (
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin" />
            Checking connection…
          </div>
        ) : status?.connected ? (
          <>
            <div>
              <p className="text-sm text-slate-700">
                Connected as{' '}
                <strong className="text-slate-900">{status.googleAccountEmail}</strong>
              </p>
              {status.connectedAt && (
                <p className="text-xs text-slate-500">
                  Since {new Date(status.connectedAt).toLocaleDateString()}
                </p>
              )}
            </div>

            {confirmingDisconnect ? (
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
                <p className="mb-3 text-sm text-amber-900">
                  Disconnect Google Drive? Documents you already saved stay in
                  your Drive — this only removes our ability to add new ones.
                </p>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={handleDisconnect}
                    disabled={disconnecting}
                  >
                    {disconnecting && (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    )}
                    Yes, disconnect
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setConfirmingDisconnect(false)}
                    disabled={disconnecting}
                  >
                    Keep it connected
                  </Button>
                </div>
              </div>
            ) : (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setConfirmingDisconnect(true)}
              >
                Disconnect
              </Button>
            )}
          </>
        ) : (
          <>
            <p className="text-sm text-slate-700">
              Not connected. Connecting adds a “Save to Google Drive” option
              when you generate a document.
            </p>
            <Button asChild size="sm">
              <a href="/api/google/connect">Connect Google Drive</a>
            </Button>
          </>
        )}

        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
          <p className="text-xs leading-relaxed text-slate-600">
            <strong className="text-slate-800">What we can and cannot see.</strong>{' '}
            We request one permission — the ability to create and manage{' '}
            <em>files this app creates</em>. We cannot see, open or list anything
            else in your Drive, including files you made yourself or folders
            shared with you. You can disconnect here at any time, or from your{' '}
            <a
              href="https://myaccount.google.com/permissions"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-0.5 font-medium text-blue-600 hover:text-blue-700"
            >
              Google account permissions
              <ExternalLink className="h-3 w-3" />
            </a>
            .
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
