'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Printer } from 'lucide-react'

interface PrintSettingsDialogProps {
  onPrint: (settings: PrintSettings) => void
}

export interface PrintSettings {
  blackAndWhite: boolean
  compactMode: boolean
  showPageNumbers: boolean
  showHeader: boolean
}

export function PrintSettingsDialog({ onPrint }: PrintSettingsDialogProps) {
  const [open, setOpen] = useState(false)
  const [settings, setSettings] = useState<PrintSettings>({
    blackAndWhite: false,
    compactMode: false,
    showPageNumbers: true,
    showHeader: true,
  })

  const handlePrint = () => {
    onPrint(settings)
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          className="border-slate-300 bg-white text-slate-900"
        >
          <Printer className="h-4 w-4 mr-2" />
          Print
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Print Settings</DialogTitle>
          <DialogDescription>
            Customize how your lesson plan will be printed
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="blackAndWhite">Black & White</Label>
              <p className="text-sm text-slate-500">
                Remove colors for cost-effective printing
              </p>
            </div>
            <Switch
              id="blackAndWhite"
              checked={settings.blackAndWhite}
              onCheckedChange={(checked) =>
                setSettings({ ...settings, blackAndWhite: checked })
              }
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="compactMode">Compact Mode</Label>
              <p className="text-sm text-slate-500">
                Reduce spacing to fit more content per page
              </p>
            </div>
            <Switch
              id="compactMode"
              checked={settings.compactMode}
              onCheckedChange={(checked) =>
                setSettings({ ...settings, compactMode: checked })
              }
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="showPageNumbers">Page Numbers</Label>
              <p className="text-sm text-slate-500">
                Show page numbers in footer
              </p>
            </div>
            <Switch
              id="showPageNumbers"
              checked={settings.showPageNumbers}
              onCheckedChange={(checked) =>
                setSettings({ ...settings, showPageNumbers: checked })
              }
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="showHeader">Header</Label>
              <p className="text-sm text-slate-500">
                Show week and grade info on each page
              </p>
            </div>
            <Switch
              id="showHeader"
              checked={settings.showHeader}
              onCheckedChange={(checked) =>
                setSettings({ ...settings, showHeader: checked })
              }
            />
          </div>
        </div>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => setOpen(false)}
          >
            Cancel
          </Button>
          <Button onClick={handlePrint}>
            Print
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}