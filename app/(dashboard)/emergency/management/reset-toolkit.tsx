'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/components/ui/use-toast'
import { Sparkles } from 'lucide-react'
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

interface ResetStrategy {
  immediate: string[]
  thisWeek: string[]
  longTerm: string[]
}

export function ResetToolkit({ profile }: { profile: Profile }) {
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [issue, setIssue] = useState('behavior')
  const [description, setDescription] = useState('')
  const [strategies, setStrategies] = useState<ResetStrategy | null>(null)

  const handleGenerate = async () => {
    if (!description) {
      toast({
        title: 'Missing Information',
        description: 'Please describe what needs resetting',
        variant: 'destructive',
      })
      return
    }

    setLoading(true)
    setStrategies(null)

    try {
      const response = await fetch('/api/emergency/reset-toolkit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          grade_level: profile.grade_level,
          issue,
          description,
        }),
      })

      if (!response.ok) throw new Error('Failed to generate')

      const data = await response.json()
      setStrategies(data.strategies)

      toast({
        title: 'Reset Plan Generated!',
        description: 'Review your classroom reset strategies',
      })
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to generate reset plan',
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
          <CardTitle className="text-slate-900">Classroom Reset Toolkit</CardTitle>
          <CardDescription>
            Get strategies to reset behavior, routines, or classroom culture
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label className="text-slate-900">What needs resetting?</Label>
            <Select value={issue} onValueChange={setIssue}>
              <SelectTrigger className="bg-white/60 border-orange-300/50">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="behavior">Behavior/Discipline</SelectItem>
                <SelectItem value="routines">Routines/Procedures</SelectItem>
                <SelectItem value="transitions">Transitions</SelectItem>
                <SelectItem value="engagement">Student Engagement</SelectItem>
                <SelectItem value="respect">Respect/Community</SelectItem>
                <SelectItem value="workhabits">Work Habits</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label className="text-slate-900">Describe the situation</Label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g., Students are talking during independent work time, not following transition signals..."
              rows={4}
              className="bg-white/60 border-orange-300/50"
            />
          </div>

          <Button
            onClick={handleGenerate}
            disabled={loading}
            className="w-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white"
          >
            {loading ? (
              <>Generating Reset Plan...</>
            ) : (
              <>
                <Sparkles className="h-4 w-4 mr-2" />
                Generate Reset Strategies
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {strategies && (
        <div className="grid md:grid-cols-3 gap-6">
          <Card className="bg-white/60 backdrop-blur-sm border-red-200">
            <CardHeader>
              <CardTitle className="text-slate-900 flex items-center gap-2">
                🚨 Do This NOW
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {strategies.immediate.map((strategy, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <span className="text-red-600 font-bold">•</span>
                    <span className="text-slate-800 text-sm">{strategy}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card className="bg-white/60 backdrop-blur-sm border-orange-200">
            <CardHeader>
              <CardTitle className="text-slate-900 flex items-center gap-2">
                📅 This Week
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {strategies.thisWeek.map((strategy, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <span className="text-orange-600 font-bold">•</span>
                    <span className="text-slate-800 text-sm">{strategy}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card className="bg-white/60 backdrop-blur-sm border-green-200">
            <CardHeader>
              <CardTitle className="text-slate-900 flex items-center gap-2">
                🌱 Long-Term
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {strategies.longTerm.map((strategy, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <span className="text-green-600 font-bold">•</span>
                    <span className="text-slate-800 text-sm">{strategy}</span>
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