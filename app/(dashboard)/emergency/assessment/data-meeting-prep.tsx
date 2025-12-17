'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/components/ui/use-toast'
import { FileText, Download } from 'lucide-react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface Profile {
  grade_level: string | null
}

interface DataSummary {
  keyFindings: string[]
  concernAreas: string[]
  successAreas: string[]
  nextSteps: string[]
  discussionQuestions: string[]
}

export function DataMeetingPrep({ profile }: { profile: Profile }) {
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [meetingType, setMeetingType] = useState('gradelevel')
  const [dataType, setDataType] = useState('assessment')
  const [dataPoints, setDataPoints] = useState('')
  const [context, setContext] = useState('')
  const [summary, setSummary] = useState<DataSummary | null>(null)

  const handleGenerate = async () => {
    if (!dataPoints) {
      toast({
        title: 'Missing Information',
        description: 'Please provide data points to analyze',
        variant: 'destructive',
      })
      return
    }

    setLoading(true)
    setSummary(null)

    try {
      const response = await fetch('/api/emergency/data-meeting', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          grade_level: profile.grade_level,
          meeting_type: meetingType,
          data_type: dataType,
          data_points: dataPoints,
          context,
        }),
      })

      if (!response.ok) throw new Error('Failed to generate')

      const data = await response.json()
      setSummary(data.summary)

      toast({
        title: 'Data Summary Generated!',
        description: 'Review your talking points',
      })
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to generate data summary',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card className="bg-white/60 backdrop-blur-sm border-orange-300/50">
        <CardHeader>
          <CardTitle className="text-slate-900">Data Meeting Prep</CardTitle>
          <CardDescription>
            Turn raw data into talking points for team meetings
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-slate-900">Meeting Type</Label>
              <Select value={meetingType} onValueChange={setMeetingType}>
                <SelectTrigger className="bg-white/60 border-orange-300/50">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="gradelevel">Grade Level Team</SelectItem>
                  <SelectItem value="plc">PLC/Department</SelectItem>
                  <SelectItem value="iep">IEP Meeting</SelectItem>
                  <SelectItem value="parent">Parent Conference</SelectItem>
                  <SelectItem value="admin">Admin Check-in</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-slate-900">Data Type</Label>
              <Select value={dataType} onValueChange={setDataType}>
                <SelectTrigger className="bg-white/60 border-orange-300/50">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="assessment">Assessment Scores</SelectItem>
                  <SelectItem value="behavior">Behavior Data</SelectItem>
                  <SelectItem value="attendance">Attendance</SelectItem>
                  <SelectItem value="progress">Student Progress</SelectItem>
                  <SelectItem value="benchmark">Benchmark Tests</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-slate-900">Data Points *</Label>
            <Textarea
              value={dataPoints}
              onChange={(e) => setDataPoints(e.target.value)}
              placeholder="Paste your data here (scores, percentages, counts, etc.)&#10;Example:&#10;Math benchmark: 65% proficient (up from 58%)&#10;12 students still below grade level&#10;Reading scores improved by 15%"
              rows={6}
              className="bg-white/60 border-orange-300/50 font-mono text-sm"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-slate-900">Context (Optional)</Label>
            <Textarea
              value={context}
              onChange={(e) => setContext(e.target.value)}
              placeholder="Any additional context: interventions tried, timeline, specific concerns..."
              rows={3}
              className="bg-white/60 border-orange-300/50"
            />
          </div>

          <Button
            onClick={handleGenerate}
            disabled={loading}
            className="w-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white"
          >
            {loading ? (
              <>Analyzing Data...</>
            ) : (
              <>
                <FileText className="h-4 w-4 mr-2" />
                Generate Meeting Prep
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {summary && (
        <div className="space-y-6">
          <div className="flex justify-end">
            <Button variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Export as PDF
            </Button>
          </div>

          <Card className="bg-white/60 backdrop-blur-sm border-green-200">
            <CardHeader>
              <CardTitle className="text-slate-900">📊 Key Findings</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {summary.keyFindings.map((finding, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <span className="text-green-600 font-bold mt-1">✓</span>
                    <span className="text-slate-800">{finding}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <div className="grid md:grid-cols-2 gap-6">
            <Card className="bg-white/60 backdrop-blur-sm border-red-200">
              <CardHeader>
                <CardTitle className="text-slate-900">⚠️ Areas of Concern</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {summary.concernAreas.map((concern, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <span className="text-red-600 font-bold">•</span>
                      <span className="text-slate-800 text-sm">{concern}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <Card className="bg-white/60 backdrop-blur-sm border-blue-200">
              <CardHeader>
                <CardTitle className="text-slate-900">🌟 Success Areas</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {summary.successAreas.map((success, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <span className="text-blue-600 font-bold">•</span>
                      <span className="text-slate-800 text-sm">{success}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>

          <Card className="bg-white/60 backdrop-blur-sm border-purple-200">
            <CardHeader>
              <CardTitle className="text-slate-900">🎯 Recommended Next Steps</CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="space-y-2">
                {summary.nextSteps.map((step, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <span className="text-purple-600 font-bold">{index + 1}.</span>
                    <span className="text-slate-800">{step}</span>
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>

          <Card className="bg-white/60 backdrop-blur-sm border-slate-200">
            <CardHeader>
              <CardTitle className="text-slate-900">💬 Discussion Questions</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {summary.discussionQuestions.map((question, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <span className="text-slate-600 font-bold">Q:</span>
                    <span className="text-slate-800">{question}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}