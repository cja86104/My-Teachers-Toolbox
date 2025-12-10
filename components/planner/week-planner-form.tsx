'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/components/ui/use-toast'
import { SubjectInput } from './subject-input'
import { Plus, Sparkles } from 'lucide-react'

interface WeekPlannerFormProps {
  profile: {
    id: string
    grade_level: string | null
    school_name: string | null
  }
}

interface Subject {
  id: string
  name: string
  duration: number
  days: number
  standards: string
  objectives: string
  notes: string
}

export function WeekPlannerForm({ profile }: WeekPlannerFormProps) {
  const router = useRouter()
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [nextId, setNextId] = useState(2)
  
  const getNextMonday = () => {
    const today = new Date()
    const dayOfWeek = today.getDay()
    const daysUntilMonday = dayOfWeek === 0 ? 1 : dayOfWeek === 1 ? 0 : 8 - dayOfWeek
    const nextMonday = new Date(today)
    nextMonday.setDate(today.getDate() + daysUntilMonday)
    return nextMonday.toISOString().split('T')[0]
  }

  const [weekStartDate, setWeekStartDate] = useState(getNextMonday())
  const [subjects, setSubjects] = useState<Subject[]>([
    {
      id: 'subject-0',
      name: 'Reading/ELA',
      duration: 90,
      days: 5,
      standards: '',
      objectives: '',
      notes: '',
    },
    {
      id: 'subject-1',
      name: 'Math',
      duration: 60,
      days: 5,
      standards: '',
      objectives: '',
      notes: '',
    },
  ])

  const addSubject = () => {
    setSubjects([
      ...subjects,
      {
        id: `subject-${nextId}`,
        name: '',
        duration: 45,
        days: 5,
        standards: '',
        objectives: '',
        notes: '',
      },
    ])
    setNextId(nextId + 1)
  }

  const removeSubject = (id: string) => {
    if (subjects.length <= 1) {
      toast({
        title: 'Cannot Remove',
        description: 'You must have at least one subject',
        variant: 'destructive',
      })
      return
    }
    setSubjects(subjects.filter((s) => s.id !== id))
  }

  const updateSubject = (id: string, field: keyof Subject, value: string | number) => {
    setSubjects(subjects.map((s) => (s.id === id ? { ...s, [field]: value } : s)))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    const missingFields: string[] = []
    if (!weekStartDate) missingFields.push('Week Start Date')
    
    subjects.forEach((subject, index) => {
      if (!subject.name.trim()) missingFields.push(`Subject ${index + 1} Name`)
      if (!subject.duration || subject.duration <= 0) missingFields.push(`Subject ${index + 1} Duration`)
      if (!subject.days || subject.days <= 0) missingFields.push(`Subject ${index + 1} Days`)
    })
    
    if (missingFields.length > 0) {
      toast({
        title: 'Missing Required Fields',
        description: `Please fill out: ${missingFields.join(', ')}`,
        variant: 'destructive',
      })
      return
    }

    setLoading(true)

    try {
      const response = await fetch('/api/planner/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          week_start_date: weekStartDate,
          grade_level: profile.grade_level,
          subjects: subjects.map(s => ({
            name: s.name,
            duration: s.duration,
            days: s.days,
            standards: s.standards,
            objectives: s.objectives,
            notes: s.notes,
          })),
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate lesson plan')
      }

      toast({
        title: 'Success!',
        description: 'Your lesson plan has been generated',
      })

      router.push(`/planner/${data.lesson_plan_id}`)
    } catch (error) {
      console.error('Generation error:', error)
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to generate lesson plan',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 pb-24">
      <Card className="bg-white/60 backdrop-blur-sm border-orange-300/50 shadow-lg">
        <CardHeader>
          <CardTitle className="text-slate-900">Basic Information</CardTitle>
          <CardDescription className="text-slate-600">
            Set up your week and grade level
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="weekStart" className="text-slate-900">
                Week Start Date (Monday) *
              </Label>
              <Input
                id="weekStart"
                type="date"
                value={weekStartDate}
                onChange={(e) => setWeekStartDate(e.target.value)}
                disabled={loading}
                className="bg-white/60 border-orange-300/50 text-slate-900"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="gradeLevel" className="text-slate-900">
                Grade Level
              </Label>
              <Input
                id="gradeLevel"
                type="text"
                value={`Grade ${profile.grade_level}`}
                disabled
                className="bg-white/40 border-orange-300/50 text-slate-600"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-white/60 backdrop-blur-sm border-rose-300/50 shadow-lg">
        <CardHeader>
          <CardTitle className="text-slate-900">Subjects</CardTitle>
          <CardDescription className="text-slate-600">
            Add any subjects - each can have 1-5 days of lessons
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {subjects.map((subject, index) => (
            <SubjectInput
              key={subject.id}
              subject={subject}
              index={index}
              onUpdate={updateSubject}
              onRemove={removeSubject}
              disabled={loading}
            />
          ))}
          
          <Button
            type="button"
            variant="outline"
            onClick={addSubject}
            disabled={loading}
            className="w-full border-rose-300/50 hover:bg-rose-100/50 text-slate-900"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Another Subject
          </Button>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-4">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push('/dashboard')}
          disabled={loading}
          className="border-slate-300 hover:bg-slate-100 text-slate-900"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={loading}
          className="bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white px-8"
        >
          {loading ? (
            <>Generating with AI...</>
          ) : (
            <>
              <Sparkles className="h-4 w-4 mr-2" />
              Generate Week Plan
            </>
          )}
        </Button>
      </div>
    </form>
  )
}