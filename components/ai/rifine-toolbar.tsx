'use client'

import { useState } from 'react'
import { 
  RefreshCw, 
  Sparkles, 
  Type, 
  AlignLeft, 
  Loader2,
  ChevronDown,
  Pencil,
  Maximize2,
  Minimize2,
  Smile,
  BookOpen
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

interface RefineToolbarProps {
  content: string
  onContentUpdate: (newContent: string) => void
  contentType?: 'newsletter' | 'lesson_plan' | 'activity' | 'email' | 'general'
  compact?: boolean
  disabled?: boolean
}

const STYLE_OPTIONS = [
  { value: 'formal', label: 'More Formal', icon: BookOpen },
  { value: 'casual', label: 'More Casual', icon: Smile },
  { value: 'detailed', label: 'More Detailed', icon: Maximize2 },
  { value: 'brief', label: 'More Brief', icon: Minimize2 },
  { value: 'enthusiastic', label: 'More Enthusiastic', icon: Sparkles },
  { value: 'simple', label: 'Simpler Language', icon: Type },
]

const LENGTH_OPTIONS = [
  { value: 'much-shorter', label: 'Much Shorter' },
  { value: 'shorter', label: 'Shorter' },
  { value: 'longer', label: 'Longer' },
  { value: 'much-longer', label: 'Much Longer' },
]

export function RefineToolbar({ 
  content, 
  onContentUpdate, 
  contentType = 'general',
  compact = false,
  disabled = false
}: RefineToolbarProps) {
  const [isRefining, setIsRefining] = useState(false)
  const [activeAction, setActiveAction] = useState<string | null>(null)
  const [customDialogOpen, setCustomDialogOpen] = useState(false)
  const [customInstruction, setCustomInstruction] = useState('')
  const { toast } = useToast()

  const handleRefine = async (
    modification: 'style' | 'length' | 'custom' | 'regenerate',
    value?: string
  ) => {
    if (!content || isRefining) return

    setIsRefining(true)
    setActiveAction(value || modification)

    try {
      const response = await fetch('/api/ai/refine', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content,
          modification,
          style: modification === 'style' ? value : undefined,
          length: modification === 'length' ? value : undefined,
          customInstruction: modification === 'custom' ? value : undefined,
          contentType,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to refine content')
      }

      onContentUpdate(data.content)
      toast({
        title: 'Content Updated',
        description: 'Your content has been refined.',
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
      setActiveAction(null)
    }
  }

  const handleCustomSubmit = () => {
    if (customInstruction.trim()) {
      handleRefine('custom', customInstruction)
      setCustomDialogOpen(false)
      setCustomInstruction('')
    }
  }

  if (compact) {
    return (
      <>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button 
              variant="outline" 
              size="sm" 
              disabled={disabled || isRefining || !content}
              className="gap-2 bg-white border-slate-300 text-slate-900 hover:bg-slate-100"
            >
              {isRefining ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              Refine
              <ChevronDown className="h-3 w-3" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuLabel>Style</DropdownMenuLabel>
            {STYLE_OPTIONS.map((option) => (
              <DropdownMenuItem
                key={option.value}
                onClick={() => handleRefine('style', option.value)}
                disabled={isRefining}
              >
                <option.icon className="h-4 w-4 mr-2" />
                {option.label}
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuLabel>Length</DropdownMenuLabel>
            {LENGTH_OPTIONS.map((option) => (
              <DropdownMenuItem
                key={option.value}
                onClick={() => handleRefine('length', option.value)}
                disabled={isRefining}
              >
                {option.label}
              </DropdownMenuItem>
            ))}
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
              <DialogTitle>Custom Edit</DialogTitle>
              <DialogDescription>
                Tell the AI how you'd like to modify this content.
              </DialogDescription>
            </DialogHeader>
            <Textarea
              value={customInstruction}
              onChange={(e) => setCustomInstruction(e.target.value)}
              placeholder="e.g., Add more examples, Make it sound more encouraging, Focus on math concepts..."
              rows={4}
            />
            <DialogFooter>
              <Button variant="outline" onClick={() => setCustomDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleCustomSubmit} disabled={!customInstruction.trim()}>
                Apply Changes
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </>
    )
  }

  return (
    <>
      <div className="flex flex-wrap items-center gap-2 p-3 bg-white/60 rounded-lg border border-slate-200">
        <span className="text-sm font-medium text-slate-700 mr-2">Refine:</span>
        
        {/* Style Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button 
              variant="outline" 
              size="sm" 
              disabled={disabled || isRefining || !content}
              className="gap-1 bg-white border-slate-300 text-slate-900 hover:bg-slate-100"
            >
              {isRefining && activeAction && STYLE_OPTIONS.some(s => s.value === activeAction) ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Type className="h-4 w-4" />
              )}
              Style
              <ChevronDown className="h-3 w-3" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            {STYLE_OPTIONS.map((option) => (
              <DropdownMenuItem
                key={option.value}
                onClick={() => handleRefine('style', option.value)}
                disabled={isRefining}
              >
                <option.icon className="h-4 w-4 mr-2" />
                {option.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Length Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button 
              variant="outline" 
              size="sm" 
              disabled={disabled || isRefining || !content}
              className="gap-1 bg-white border-slate-300 text-slate-900 hover:bg-slate-100"
            >
              {isRefining && activeAction && LENGTH_OPTIONS.some(l => l.value === activeAction) ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <AlignLeft className="h-4 w-4" />
              )}
              Length
              <ChevronDown className="h-3 w-3" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            {LENGTH_OPTIONS.map((option) => (
              <DropdownMenuItem
                key={option.value}
                onClick={() => handleRefine('length', option.value)}
                disabled={isRefining}
              >
                {option.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Custom Edit Button */}
        <Button
          variant="outline"
          size="sm"
          onClick={() => setCustomDialogOpen(true)}
          disabled={disabled || isRefining || !content}
          className="gap-1 bg-white border-slate-300 text-slate-900 hover:bg-slate-100"
        >
          <Pencil className="h-4 w-4" />
          Custom
        </Button>

        {/* Regenerate Button */}
        <Button
          variant="outline"
          size="sm"
          onClick={() => handleRefine('regenerate')}
          disabled={disabled || isRefining || !content}
          className="gap-1 bg-white border-slate-300 text-slate-900 hover:bg-slate-100"
        >
          {isRefining && activeAction === 'regenerate' ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <RefreshCw className="h-4 w-4" />
          )}
          Regenerate
        </Button>
      </div>

      <Dialog open={customDialogOpen} onOpenChange={setCustomDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Custom Edit Instructions</DialogTitle>
            <DialogDescription>
              Tell the AI exactly how you'd like to modify this content.
            </DialogDescription>
          </DialogHeader>
          <Textarea
            value={customInstruction}
            onChange={(e) => setCustomInstruction(e.target.value)}
            placeholder="Examples:
• Add a section about homework help
• Make it sound more encouraging
• Include specific dates for upcoming events
• Focus more on reading skills
• Add bullet points for easier reading"
            rows={5}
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
                'Apply Changes'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}