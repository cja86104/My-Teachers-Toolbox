'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/components/ui/use-toast'
import { FileText, Loader2, Copy, Download } from 'lucide-react'

interface Profile {
  grade_level: string | null
}

interface LessonPlan {
  subject: string
  objective: string
  instructions: string
  materials: string
  duration: string
  assessment: string
}

interface SubPlans {
  morningRoutine: string
  lessonPlans: LessonPlan[]
  transitions: string
  afternoonRoutine: string
  subTips: string
}

export function SubPlansGenerator({ profile }: { profile: Profile }) {
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [subjects, setSubjects] = useState('')
  const [notes, setNotes] = useState('')
  const [plans, setPlans] = useState<SubPlans | null>(null)

  const handleGenerate = async () => {
    if (!subjects) {
      toast({
        title: 'Missing Information',
        description: 'Please enter the subjects to cover',
        variant: 'destructive',
      })
      return
    }

    setLoading(true)
    setPlans(null)

    try {
      const response = await fetch('/api/emergency/sub-plans', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          grade_level: profile.grade_level || 'Elementary',
          subjects,
          notes,
        }),
      })

      if (!response.ok) throw new Error('Failed to generate')

      const data = await response.json()
      setPlans(data.plans)

      toast({
        title: 'Sub Plans Generated!',
        description: 'Your substitute teacher plans are ready',
      })
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to generate sub plans. Please try again.',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  const copyToClipboard = () => {
    if (!plans) return
    
    let text = `SUBSTITUTE TEACHER PLANS\n\n`
    text += `MORNING ROUTINE:\n${plans.morningRoutine}\n\n`
    text += `LESSON PLANS:\n`
    plans.lessonPlans.forEach((lesson, i) => {
      text += `\n${i + 1}. ${lesson.subject}\n`
      text += `   Objective: ${lesson.objective}\n`
      text += `   Duration: ${lesson.duration}\n`
      text += `   Materials: ${lesson.materials}\n`
      text += `   Instructions: ${lesson.instructions}\n`
      text += `   Assessment: ${lesson.assessment}\n`
    })
    text += `\nTRANSITIONS:\n${plans.transitions}\n`
    text += `\nAFTERNOON ROUTINE:\n${plans.afternoonRoutine}\n`
    text += `\nTIPS FOR SUBSTITUTE:\n${plans.subTips}\n`
    
    navigator.clipboard.writeText(text)
    toast({ title: 'Copied!', description: 'Plans copied to clipboard' })
  }

  return (
    <div className="space-y-6">
      <Card className="bg-white/60 backdrop-blur-sm border-blue-300/50">
        <CardHeader>
          <CardTitle className="text-slate-900">Sub Plans Generator</CardTitle>
          <CardDescription className="text-slate-900">
            Generate comprehensive substitute teacher plans in seconds
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label className="text-slate-900">Subjects to Cover *</Label>
            <Input
              value={subjects}
              onChange={(e) => setSubjects(e.target.value)}
              placeholder="e.g., Math, Reading, Science, Art"
              className="bg-white/60 border-blue-300/50 text-slate-900"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-slate-900">Additional Notes</Label>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any special instructions, student needs, or context..."
              rows={4}
              className="bg-white/60 border-blue-300/50 text-slate-900"
            />
          </div>

          <Button
            onClick={handleGenerate}
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Generating Plans...
              </>
            ) : (
              <>
                <FileText className="h-4 w-4 mr-2" />
                Generate Sub Plans
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {plans && (
        <div className="space-y-6">
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={copyToClipboard}>
              <Copy className="h-4 w-4 mr-2" />
              Copy All
            </Button>
            <Button variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Export PDF
            </Button>
          </div>

          <Card className="bg-white/60 backdrop-blur-sm border-green-300/50">
            <CardHeader>
              <CardTitle className="text-slate-900">🌅 Morning Routine</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-900 whitespace-pre-wrap">{plans.morningRoutine}</p>
            </CardContent>
          </Card>

          {plans.lessonPlans.map((lesson, index) => (
            <Card key={index} className="bg-white/60 backdrop-blur-sm border-blue-300/50">
              <CardHeader>
                <CardTitle className="text-slate-900">📚 {lesson.subject}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-semibold text-slate-900">Objective:</h4>
                  <p className="text-slate-900">{lesson.objective}</p>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-semibold text-slate-900">Duration:</h4>
                    <p className="text-slate-900">{lesson.duration}</p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-slate-900">Materials:</h4>
                    <p className="text-slate-900">{lesson.materials}</p>
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold text-slate-900">Instructions:</h4>
                  <p className="text-slate-900 whitespace-pre-wrap">{lesson.instructions}</p>
                </div>
                <div>
                  <h4 className="font-semibold text-slate-900">Assessment:</h4>
                  <p className="text-slate-900">{lesson.assessment}</p>
                </div>
              </CardContent>
            </Card>
          ))}

          <Card className="bg-white/60 backdrop-blur-sm border-yellow-300/50">
            <CardHeader>
              <CardTitle className="text-slate-900">🔄 Transitions</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-900 whitespace-pre-wrap">{plans.transitions}</p>
            </CardContent>
          </Card>

          <Card className="bg-white/60 backdrop-blur-sm border-orange-300/50">
            <CardHeader>
              <CardTitle className="text-slate-900">🌇 Afternoon Routine</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-900 whitespace-pre-wrap">{plans.afternoonRoutine}</p>
            </CardContent>
          </Card>

          <Card className="bg-white/60 backdrop-blur-sm border-purple-300/50">
            <CardHeader>
              <CardTitle className="text-slate-900">💡 Tips for Substitute</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-900 whitespace-pre-wrap">{plans.subTips}</p>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}