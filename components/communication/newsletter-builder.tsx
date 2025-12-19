'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/components/ui/use-toast'
import { Sparkles, Copy, Download, RefreshCw } from 'lucide-react'

export function NewsletterBuilder({ gradeLevel }: { gradeLevel?: string }) {
  const [weekStartDate, setWeekStartDate] = useState('')
  const [whatWeLearned, setWhatWeLearned] = useState('')
  const [upcomingEvents, setUpcomingEvents] = useState('')
  const [reminders, setReminders] = useState('')
  const [newsletter, setNewsletter] = useState('')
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

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate newsletter')
      }

      setNewsletter(data.newsletter)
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
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `newsletter-${weekStartDate}.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    toast({
      title: 'Downloaded!',
      description: 'Newsletter saved to file',
    })
  }

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <div className="space-y-6">
        <Card className="bg-white/60 backdrop-blur-sm border-slate-200">
          <CardHeader>
            <CardTitle className="text-slate-900">Newsletter Details</CardTitle>
            <CardDescription className="text-slate-600">
              Fill in the information for this week&apos;s newsletter
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label className="text-slate-700" htmlFor="weekStartDate">Week Starting (Monday)</Label>
              <Input
                id="weekStartDate"
                type="date"
                value={weekStartDate}
                onChange={(e) => setWeekStartDate(e.target.value)}
                disabled={loading}
                className="bg-white border-slate-200"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-slate-700" htmlFor="whatWeLearned">What We Learned This Week</Label>
              <Textarea
                id="whatWeLearned"
                placeholder="Enter each topic on a new line:&#10;Math: multiplication facts&#10;Reading: main idea and details&#10;Science: plant life cycles"
                value={whatWeLearned}
                onChange={(e) => setWhatWeLearned(e.target.value)}
                disabled={loading}
                rows={4}
                className="bg-white border-slate-200 text-slate-900 placeholder:text-slate-400"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-slate-700" htmlFor="upcomingEvents">Upcoming Events</Label>
              <Textarea
                id="upcomingEvents"
                placeholder="Enter each event on a new line:&#10;Friday: Field trip to museum&#10;Next Monday: No school (holiday)"
                value={upcomingEvents}
                onChange={(e) => setUpcomingEvents(e.target.value)}
                disabled={loading}
                rows={3}
                className="bg-white border-slate-200 text-slate-900 placeholder:text-slate-400"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-slate-700" htmlFor="reminders">Reminders</Label>
              <Textarea
                id="reminders"
                placeholder="Enter each reminder on a new line:&#10;Return library books by Thursday&#10;Permission slips due Friday"
                value={reminders}
                onChange={(e) => setReminders(e.target.value)}
                disabled={loading}
                rows={3}
                className="bg-white border-slate-200 text-slate-900 placeholder:text-slate-400"
              />
            </div>

            <Button
              onClick={handleGenerate}
              disabled={loading || !weekStartDate}
              className="w-full bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white"
            >
              {loading ? (
                <>
                  <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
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
        <Card className="bg-white/60 backdrop-blur-sm border-slate-200">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-slate-900">Preview</CardTitle>
                <CardDescription className="text-slate-600">
                  Your generated newsletter will appear here
                </CardDescription>
              </div>
              {newsletter && (
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleCopy}
                    className="border-slate-200 text-slate-700 hover:bg-slate-100"
                  >
                    <Copy className="h-4 w-4 mr-1" />
                    Copy
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleDownload}
                    className="border-slate-200 text-slate-700 hover:bg-slate-100"
                  >
                    <Download className="h-4 w-4 mr-1" />
                    Download
                  </Button>
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {newsletter ? (
              <div className="prose prose-slate max-w-none">
                <div className="whitespace-pre-wrap text-slate-800 bg-white rounded-lg p-4 border border-slate-200 min-h-[400px]">
                  {newsletter}
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-[400px] bg-slate-50 rounded-lg border border-dashed border-slate-300">
                <div className="text-center text-slate-500">
                  <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Your newsletter will appear here</p>
                  <p className="text-sm">Fill in the details and click Generate</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

// Need to import this for the placeholder
import { FileText } from 'lucide-react'
