'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/components/ui/use-toast'
import { LoadingSpinner } from '@/components/shared/loading-spinner'
import { RefineToolbar } from '@/components/ai/refine-toolbar'
import { Sparkles, Copy, Download, Undo2 } from 'lucide-react'
import { readSSEStream } from '@/lib/ai/stream-client'

export function NewsletterBuilder({ gradeLevel }: { gradeLevel?: string }) {
  const [weekStartDate, setWeekStartDate] = useState('')
  const [whatWeLearned, setWhatWeLearned] = useState('')
  const [upcomingEvents, setUpcomingEvents] = useState('')
  const [reminders, setReminders] = useState('')
  const [newsletter, setNewsletter] = useState('')
  const [originalNewsletter, setOriginalNewsletter] = useState('')
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  const handleGenerate = async () => {
    if (!weekStartDate) {
      toast({
        title: 'Error',
        description: 'Please select a week start date',
        variant: 'destructive',
      })
      return
    }

    setLoading(true)

    try {
      const response = await fetch('/api/generate-newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          week_start_date: weekStartDate,
          grade_level: gradeLevel || '2',
          what_we_learned: whatWeLearned.split('\n').filter(Boolean),
          upcoming_events: upcomingEvents.split('\n').filter(Boolean),
          reminders: reminders.split('\n').filter(Boolean),
        }),
      })

      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        throw new Error(data.error || 'Failed to generate newsletter')
      }

      const text = await readSSEStream(response)
      const data = JSON.parse(text) as { newsletter: string }

      setNewsletter(data.newsletter)
      setOriginalNewsletter(data.newsletter)
      toast({
        title: 'Success!',
        description: 'Newsletter generated',
      })
    } catch (error) {
      console.error('Error generating newsletter:', error)
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to generate newsletter',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(newsletter)
    toast({
      title: 'Copied!',
      description: 'Newsletter copied to clipboard',
    })
  }

  const handleDownload = () => {
    const blob = new Blob([newsletter], { type: 'text/plain' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `newsletter-${weekStartDate}.txt`
    document.body.appendChild(a)
    a.click()
    window.URL.revokeObjectURL(url)
    document.body.removeChild(a)
    toast({
      title: 'Downloaded!',
      description: 'Newsletter saved to file',
    })
  }

  const handleRevert = () => {
    if (originalNewsletter && originalNewsletter !== newsletter) {
      setNewsletter(originalNewsletter)
      toast({
        title: 'Reverted',
        description: 'Newsletter restored to original version',
      })
    }
  }

  const hasChanges = newsletter && originalNewsletter && newsletter !== originalNewsletter

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <div className="space-y-6">
        <Card className="bg-white/60 backdrop-blur-sm border-blue-300/50">
          <CardHeader>
            <CardTitle className="text-slate-900">Newsletter Details</CardTitle>
            <CardDescription className="text-slate-600">
              Fill in the information for this week's newsletter
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label className="text-slate-900" htmlFor="weekStartDate">Week Starting (Monday)</Label>
              <Input
                id="weekStartDate"
                type="date"
                value={weekStartDate}
                onChange={(e) => setWeekStartDate(e.target.value)}
                disabled={loading}
                className="bg-white/60 border-blue-300/50 text-slate-900"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-slate-900" htmlFor="whatWeLearned">What We Learned (one per line)</Label>
              <Textarea
                id="whatWeLearned"
                value={whatWeLearned}
                onChange={(e) => setWhatWeLearned(e.target.value)}
                placeholder="Main idea and supporting details&#10;Addition with regrouping&#10;Weather patterns"
                rows={4}
                disabled={loading}
                className="bg-white/60 border-blue-300/50 text-slate-900"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-slate-900" htmlFor="upcomingEvents">Upcoming Events (one per line)</Label>
              <Textarea
                id="upcomingEvents"
                value={upcomingEvents}
                onChange={(e) => setUpcomingEvents(e.target.value)}
                placeholder="Field trip to science museum - Friday&#10;Book fair next week&#10;Parent conferences - Nov 15-17"
                rows={4}
                disabled={loading}
                className="bg-white/60 border-blue-300/50 text-slate-900"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-slate-900" htmlFor="reminders">Reminders (one per line)</Label>
              <Textarea
                id="reminders"
                value={reminders}
                onChange={(e) => setReminders(e.target.value)}
                placeholder="Book orders due Friday&#10;Warm coat needed for recess&#10;Library books every Monday"
                rows={4}
                disabled={loading}
                className="bg-white/60 border-blue-300/50 text-slate-900"
              />
            </div>

            <Button onClick={handleGenerate} disabled={loading} className="w-full">
              {loading ? (
                <>
                  <LoadingSpinner size="sm" className="mr-2" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" />
                  Generate Newsletter
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-6">
        <Card className="bg-white/60 backdrop-blur-sm border-blue-300/50">
          <CardHeader>
            <CardTitle className="text-slate-900">Preview</CardTitle>
            <CardDescription className="text-slate-600">
              Your generated newsletter will appear here
            </CardDescription>
          </CardHeader>
          <CardContent>
            {newsletter ? (
              <div className="space-y-4">
                {/* Refine Toolbar */}
                <RefineToolbar
                  content={newsletter}
                  onContentUpdate={setNewsletter}
                  contentType="newsletter"
                />

                {/* Revert button if changes made */}
                {hasChanges && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleRevert}
                    className="text-slate-600"
                  >
                    <Undo2 className="h-4 w-4 mr-2" />
                    Revert to Original
                  </Button>
                )}

                <div className="p-4 bg-slate-100 rounded-lg max-h-[400px] overflow-y-auto border border-slate-200">
                  <pre className="whitespace-pre-wrap text-sm font-mono text-slate-800">
                    {newsletter}
                  </pre>
                </div>
                <div className="flex gap-2">
                  <Button onClick={handleCopy} variant="outline" className="flex-1 bg-white border-slate-300 text-slate-900 hover:bg-slate-100">
                    <Copy className="mr-2 h-4 w-4" />
                    Copy
                  </Button>
                  <Button onClick={handleDownload} variant="outline" className="flex-1 bg-white border-slate-300 text-slate-900 hover:bg-slate-100">
                    <Download className="mr-2 h-4 w-4" />
                    Download
                  </Button>
                </div>
              </div>
            ) : (
              <div className="text-center py-12 text-slate-500">
                Fill in the details and click Generate Newsletter
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}