'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/components/ui/use-toast'
import { Briefcase, Download } from 'lucide-react'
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

interface ConferenceGuide {
  agenda: string[]
  talkingPoints: string[]
  strengthsToHighlight: string[]
  concernsToAddress: string[]
  questionsToAsk: string[]
  actionSteps: string[]
}

export function ConferenceKit({ profile }: { profile: Profile }) {
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [studentName, setStudentName] = useState('')
  const [conferenceType, setConferenceType] = useState('regular')
  const [keyTopics, setKeyTopics] = useState('')
  const [guide, setGuide] = useState<ConferenceGuide | null>(null)

  const handleGenerate = async () => {
    if (!studentName) {
      toast({
        title: 'Missing Information',
        description: 'Please provide student name',
        variant: 'destructive',
      })
      return
    }

    setLoading(true)
    setGuide(null)

    try {
      const response = await fetch('/api/emergency/conference-kit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          grade_level: profile.grade_level,
          student_name: studentName,
          conference_type: conferenceType,
          key_topics: keyTopics,
        }),
      })

      if (!response.ok) throw new Error('Failed to generate')

      const data = await response.json()
      setGuide(data.guide)

      toast({
        title: 'Conference Kit Generated!',
        description: 'Review your talking points',
      })
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to generate conference kit',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card className="bg-white/60 backdrop-blur-sm border-green-300/50">
        <CardHeader>
          <CardTitle className="text-slate-900">Parent Conference Prep Kit</CardTitle>
          <CardDescription>
            Generate agenda, talking points, and action steps for productive conferences
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-slate-900">Student Name *</Label>
              <Input
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="Student's name"
                className="bg-white/60 border-green-300/50"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-slate-900">Conference Type</Label>
              <Select value={conferenceType} onValueChange={setConferenceType}>
                <SelectTrigger className="bg-white/60 border-green-300/50">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="regular">Regular Parent-Teacher</SelectItem>
                  <SelectItem value="concern">Addressing Concerns</SelectItem>
                  <SelectItem value="iep">IEP Meeting</SelectItem>
                  <SelectItem value="504">504 Plan Meeting</SelectItem>
                  <SelectItem value="behavior">Behavior Intervention</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-slate-900">Key Topics to Cover</Label>
            <Textarea
              value={keyTopics}
              onChange={(e) => setKeyTopics(e.target.value)}
              placeholder="e.g., Reading progress, math struggles, social skills, homework completion..."
              rows={4}
              className="bg-white/60 border-green-300/50"
            />
          </div>

          <Button
            onClick={handleGenerate}
            disabled={loading}
            className="w-full bg-gradient-to-r from-green-500 to-teal-500 hover:from-green-600 hover:to-teal-600 text-white"
          >
            {loading ? (
              <>Generating Conference Kit...</>
            ) : (
              <>
                <Briefcase className="h-4 w-4 mr-2" />
                Generate Conference Kit
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {guide && (
        <div className="space-y-6">
          <div className="flex justify-end">
            <Button variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Export as PDF
            </Button>
          </div>

          <Card className="bg-white/60 backdrop-blur-sm border-blue-200">
            <CardHeader>
              <CardTitle className="text-slate-900">📋 Conference Agenda</CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="space-y-2">
                {guide.agenda.map((item, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <span className="text-blue-600 font-bold">{index + 1}.</span>
                    <span className="text-slate-800">{item}</span>
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>

          <div className="grid md:grid-cols-2 gap-6">
            <Card className="bg-white/60 backdrop-blur-sm border-green-200">
              <CardHeader>
                <CardTitle className="text-slate-900">💪 Strengths to Highlight</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {guide.strengthsToHighlight.map((strength, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <span className="text-green-600 font-bold">✓</span>
                      <span className="text-slate-800 text-sm">{strength}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <Card className="bg-white/60 backdrop-blur-sm border-orange-200">
              <CardHeader>
                <CardTitle className="text-slate-900">🎯 Concerns to Address</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {guide.concernsToAddress.map((concern, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <span className="text-orange-600 font-bold">•</span>
                      <span className="text-slate-800 text-sm">{concern}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>

          <Card className="bg-white/60 backdrop-blur-sm border-purple-200">
            <CardHeader>
              <CardTitle className="text-slate-900">💬 Key Talking Points</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {guide.talkingPoints.map((point, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <span className="text-purple-600 font-bold">→</span>
                    <span className="text-slate-800">{point}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card className="bg-white/60 backdrop-blur-sm border-pink-200">
            <CardHeader>
              <CardTitle className="text-slate-900">❓ Questions to Ask Parents</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {guide.questionsToAsk.map((question, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <span className="text-pink-600 font-bold">Q:</span>
                    <span className="text-slate-800">{question}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card className="bg-white/60 backdrop-blur-sm border-slate-200">
            <CardHeader>
              <CardTitle className="text-slate-900">✅ Action Steps & Follow-up</CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="space-y-2">
                {guide.actionSteps.map((step, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <span className="text-slate-600 font-bold">{index + 1}.</span>
                    <span className="text-slate-800">{step}</span>
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}