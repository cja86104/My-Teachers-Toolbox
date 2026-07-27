'use client'

import { useState } from 'react'
import { 
  Sparkles, 
  Loader2,
  ChevronDown,
  Pencil,
  RefreshCw,
  Maximize2,
  Minimize2
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/components/ui/use-toast'
import { readSSEStream } from '@/lib/ai/stream-client'

interface SectionRefineButtonProps {
  content: string
  sectionName: string
  subjectId: string
  fieldName: string
  onUpdate: (newContent: string) => void
  disabled?: boolean
}

export function SectionRefineButton({ 
  content, 
  sectionName,
  subjectId,
  fieldName,
  onUpdate,
  disabled = false
}: SectionRefineButtonProps) {
  const [isRefining, setIsRefining] = useState(false)
  const [customDialogOpen, setCustomDialogOpen] = useState(false)
  const [customInstruction, setCustomInstruction] = useState('')
  const { toast } = useToast()

  const handleRefine = async (modification: string, value?: string) => {
    if (!content || isRefining) return

    setIsRefining(true)

    try {
      const response = await fetch('/api/ai/refine', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: typeof content === 'string' ? content : JSON.stringify(content),
          modification: modification === 'custom' ? 'custom' : modification,
          style: modification === 'style' ? value : undefined,
          length: modification === 'length' ? value : undefined,
          customInstruction: modification === 'custom' ? value : undefined,
          contentType: 'lesson_plan',
        }),
      })

      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        throw new Error(data.error || 'Failed to refine content')
      }

      const text = await readSSEStream(response)
      const data = JSON.parse(text) as { content: string }

      onUpdate(data.content)
      toast({
        title: 'Section Updated',
        description: `${sectionName} has been refined.`,
      })
    } catch (error) {
      console.error('Refine error:', error)
      toast({
        title: 'Refinement Failed',
        description: error instanceof Error ? error.message : 'Could not refine content',
        variant: 'destructive',
      })
    } finally {
      setIsRefining(false)
    }
  }

  const handleCustomSubmit = () => {
    if (customInstruction.trim()) {
      handleRefine('custom', customInstruction)
      setCustomDialogOpen(false)
      setCustomInstruction('')
    }
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button 
            variant="ghost" 
            size="sm"
            disabled={disabled || isRefining || !content}
            className="h-7 px-2 text-slate-500 hover:text-slate-700 opacity-0 group-hover:opacity-100 transition-opacity print:hidden"
          >
            {isRefining ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Sparkles className="h-3.5 w-3.5" />
            )}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-44">
          <DropdownMenuLabel className="text-xs">Refine {sectionName}</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={() => handleRefine('length', 'shorter')}
            disabled={isRefining}
          >
            <Minimize2 className="h-4 w-4 mr-2" />
            Make Shorter
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => handleRefine('length', 'longer')}
            disabled={isRefining}
          >
            <Maximize2 className="h-4 w-4 mr-2" />
            More Detail
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={() => setCustomDialogOpen(true)}
            disabled={isRefining}
          >
            <Pencil className="h-4 w-4 mr-2" />
            Custom Edit...
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => handleRefine('regenerate')}
            disabled={isRefining}
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Regenerate
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={customDialogOpen} onOpenChange={setCustomDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit {sectionName}</DialogTitle>
            <DialogDescription>
              Tell the AI how you'd like to modify this section.
            </DialogDescription>
          </DialogHeader>
          <Textarea
            value={customInstruction}
            onChange={(e) => setCustomInstruction(e.target.value)}
            placeholder={`e.g., Add more scaffolding, Include visual supports, Make it more hands-on...`}
            rows={4}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setCustomDialogOpen(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleCustomSubmit} 
              disabled={!customInstruction.trim() || isRefining}
            >
              {isRefining ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Applying...
                </>
              ) : (
                'Apply'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
