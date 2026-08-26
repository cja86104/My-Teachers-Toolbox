'use client'

import { Download, Printer, Loader2, ExternalLink } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useToast } from '@/components/ui/use-toast'
import { useDemoGate } from '@/components/demo/demo-locked-provider'
import { useSaveToDrive } from '@/components/export/use-save-to-drive'
import {
  DocumentExporter,
  type GeneratedDocument,
} from '@/lib/export/document-exporter'

/**
 * The save options every generated artefact in the app offers.
 *
 * ── Why this is one component ────────────────────────────────────────────────
 * A teacher who can send a document to her Google Drive expects to send an
 * activity and a week plan there too. When each feature grows its own menu the
 * three drift immediately — which is the state this replaces: Documents had
 * PDF/Word/HTML/Drive, the Planner had downloads but no Drive, and Activities
 * had nothing at all.
 *
 * Everything here is built from one `GeneratedDocument`, by the one
 * `DocumentExporter`, and saved through the one `/api/google/drive/save`
 * route. Adding a format or changing the Drive behaviour happens once.
 *
 * ── Why the exports are built in the browser ─────────────────────────────────
 * `DocumentExporter` is browser-safe (docx and jsPDF both run client-side) and
 * the document is already in component state, so a download needs no round
 * trip. Drive is the exception and deliberately so: the .docx that goes into
 * a teacher's Drive is built server-side from the validated document, so the
 * server never forwards browser-supplied bytes to Google under her
 * credentials. See app/api/google/drive/save/route.ts.
 *
 * ── The demo ─────────────────────────────────────────────────────────────────
 * /activities and /planner are both live-demo sections (lib/demo/sections.ts).
 * A download built in the browser never reaches the server, so neither the
 * demo write-block nor the fetch interceptor can see it — without the guard
 * below a demo visitor would walk away with the complete artefact, which is
 * the one thing the demo holds back. Same reasoning, and the same
 * `showDemoLocked` call, as sub-plans-generator.tsx.
 */

interface DocumentSaveMenuProps {
  /** The artefact to export, already in the shared document shape. */
  readonly document: GeneratedDocument
  /** What this artefact is called in demo copy — "activity", "week plan". */
  readonly noun: string
  readonly disabled?: boolean
  readonly size?: 'sm' | 'default'
  /** Hides Print where the host page already provides its own print flow. */
  readonly showPrint?: boolean
}

export function DocumentSaveMenu({
  document: doc,
  noun,
  disabled = false,
  size = 'default',
  showPrint = true,
}: DocumentSaveMenuProps) {
  const { toast } = useToast()
  const { isDemo, showDemoLocked } = useDemoGate()
  // Drive lives in a shared hook so this menu and the planner's own Download
  // dropdown perform the identical save. See components/export/use-save-to-drive.ts.
  const { saveToDrive, saving: driveSaving, driveLink } = useSaveToDrive(noun)

  const blockedInDemo = (action: string): boolean => {
    if (!isDemo) return false
    showDemoLocked(
      `${action} is turned off in the live demo. Start your free trial to ` +
        `keep and share your own ${noun}s.`,
    )
    return true
  }

  /**
   * Prints from the exported HTML rather than from the page.
   *
   * Printing the live DOM would drag the dashboard's chrome and colours into
   * the output and would need print styles on every host page. The exported
   * HTML is already the clean, print-ready version of this document, and it
   * comes from the same source as the PDF, so what prints matches what
   * downloads.
   */
  const handlePrint = () => {
    if (blockedInDemo('Printing')) return

    try {
      const html = new DocumentExporter(doc).toHTML()
      const printWindow = window.open('', '_blank')

      if (!printWindow) {
        // Popup blockers are common and silent. Say what happened rather than
        // letting the click appear to do nothing.
        toast({
          title: 'Allow pop-ups to print',
          description:
            'Your browser blocked the print window. Allow pop-ups for this site, or download the PDF instead.',
          variant: 'destructive',
        })
        return
      }

      printWindow.document.write(html)
      printWindow.document.close()
      printWindow.print()
    } catch (error) {
      console.error('Print failed:', error)
      toast({
        title: 'Could not print',
        description: 'Please try downloading the PDF instead.',
        variant: 'destructive',
      })
    }
  }

  const handleDownload = async (format: 'pdf' | 'docx' | 'html') => {
    if (blockedInDemo('Downloading')) return

    try {
      const exporter = new DocumentExporter(doc)

      const { blob, extension, label } =
        format === 'pdf'
          ? { blob: exporter.toPDF(), extension: 'pdf', label: 'PDF' }
          : format === 'docx'
            ? {
                blob: await exporter.toDOCX(),
                extension: 'docx',
                label: 'Word document',
              }
            : {
                blob: new Blob([exporter.toHTML()], { type: 'text/html' }),
                extension: 'html',
                label: 'web page',
              }

      const url = URL.createObjectURL(blob)
      const anchor = window.document.createElement('a')
      anchor.href = url
      anchor.download = `${exporter.fileName}.${extension}`
      window.document.body.appendChild(anchor)
      anchor.click()
      window.document.body.removeChild(anchor)
      URL.revokeObjectURL(url)

      toast({ title: 'Downloaded', description: `Saved as a ${label}.` })
    } catch (error) {
      console.error('Export failed:', error)
      toast({
        title: 'Download failed',
        description:
          error instanceof Error
            ? error.message
            : 'Could not build the file. Please try again.',
        variant: 'destructive',
      })
    }
  }

  return (
    <div className="flex flex-col items-end gap-2">
      <div className="flex gap-2">
        {showPrint && (
          <Button
            variant="outline"
            size={size}
            onClick={handlePrint}
            disabled={disabled}
          >
            <Printer className="h-4 w-4 mr-2" />
            Print
          </Button>
        )}

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size={size} disabled={disabled || driveSaving}>
              {driveSaving ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Download className="h-4 w-4 mr-2" />
              )}
              Save
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel className="text-xs text-slate-500 font-normal">
              Download
            </DropdownMenuLabel>
            <DropdownMenuItem onClick={() => handleDownload('pdf')}>
              PDF (.pdf)
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleDownload('docx')}>
              Word Document (.docx)
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleDownload('html')}>
              Web Page (.html)
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => saveToDrive(doc)}
              disabled={driveSaving}
            >
              Save to Google Drive
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {driveLink && (
        <a
          href={driveLink.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700 underline"
        >
          Open &ldquo;{driveLink.name}&rdquo; in Google Drive
          <ExternalLink className="h-3 w-3" />
        </a>
      )}
    </div>
  )
}
