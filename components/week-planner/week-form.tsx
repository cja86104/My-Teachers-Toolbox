'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { SubjectInput } from './subject-input'
import { Plus, Sparkles, AlertCircle } from 'lucide-react'
import { GradeLevel, Subject, SubjectInput as SubjectInputType } from '@/lib/types/lesson-plan'
import { useToast } from '@/components/ui/use-toast'
import { useRouter } from 'next/navigation'
import { getGenerationCount } from '@/lib/actions/rate-limit'
import { useEffect } from 'react'

const gradeLevels: { value: GradeLevel; label: string }[] = [
  { value: 'K', label: 'Kindergarten' },
  { value: '1', label: '1st Grade' },
  { value: '2', label: '2nd Grade' },
  { value: '3', label: '3rd Grade' },
  { value: '4', label: '4th Grade' },
  { value: '5', label: '5th Grade' },
]

export function WeekForm() {
  const router = useRouter()
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [generationCount, setGenerationCount] = useState<number | null>(null)
  
  const [gradeLevel, setGradeLevel] = useState<GradeLevel | ''>('')
  const [weekStartDate, setWeekStartDate] = useState('')
  const [subjects, setSubjects] = useState<SubjectInputType[]>([
    {
      subject: '' as Subject,
      durationMinutes: 60,
      standards: [],
      currentUnit: '',
      focusSkills: [],
    },
  ])

  // Load generation count on mount
  useEffect(() => {
    async function loadCount() {
      try {
        const count = await getGenerationCount(await getUserId())
        setGenerationCount(count)
      } catch (error) {
        console.error('Error loading generation count:', error)
      }
    }
    loadCount()
  }, [])

  async function getUserId() {
    // This is a placeholder - in real app, get from auth context
    const response = await fetch('/api/auth/user')
    const data = await response.json()
    return data.userId
  }

  const addSubject = () => {
    setSubjects([
      ...subjects,
      {
        subject: '' as Subject,
        durationMinutes: 60,
        standards: [],
        currentUnit: '',
        focusSkills: [],
      },
    ])
  }

  const removeSubject = (index: number) => {
    setSubjects(subjects.filter((_, i) => i !== index))
  }

  const updateSubject = (index: number, field: string, value: any) => {
    const newSubjects = [...subjects]
    newSubjects[index] = { ...newSubjects[index], [field]: value }
    setSubjects(newSubjects)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!gradeLevel || !weekStartDate) {
      toast({
        variant: 'destructive',
        title: 'Missing Information',
        description: 'Please fill in grade level and week start date',
      })
      return
    }

    const invalidSubjects = subjects.filter(
      (s) => !s.subject || s.standards.length === 0
    )
    if (invalidSubjects.length > 0) {
      toast({
        variant: 'destructive',
        title: 'Incomplete Subjects',
        description: 'Each subject needs a type and at least one standard',
      })
      return
    }

    setLoading(true)

    try {
      const response = await fetch('/api/generate/week-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gradeLevel,
          weekStartDate,
          subjects,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        if (response.status === 429) {
          // Rate limit exceeded
          toast({
            variant: 'destructive',
            title: 'Generation Limit Reached',
            description: data.error,
          })
        } else {
          throw new Error(data.error || 'Failed to generate lesson plan')
        }
        setLoading(false)
        return
      }

      toast({
        title: 'Success!',
        description: 'Your lesson plan has been generated',
      })

      router.push(`/daily-view?plan=${data.lessonPlanId}`)
    } catch (error) {
      console.error('Error generating plan:', error)
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to generate lesson plan. Please try again.',
      })
      setLoading(false)
    }
  }

  const FREE_TIER_LIMIT = 5
  const remaining = generationCount !== null ? FREE_TIER_LIMIT - generationCount : null

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {remaining !== null && remaining <= 2 && (
        <Card className="border-yellow-500/50 bg-yellow-500/10">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-yellow-500 mt-0.5" />
              <div>
                <p className="font-semibold text-yellow-500">
                  {remaining === 0 
                    ? 'Free tier limit reached'
                    : `${remaining} free generation${remaining === 1 ? '' : 's'} remaining this month`
                  }
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  {remaining === 0
                    ? 'Upgrade to continue creating unlimited lesson plans.'
                    : 'Upgrade for unlimited lesson plans and premium features.'
                  }
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Week Information</CardTitle>
          <CardDescription>
            Tell us about the week you're planning
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="grade">Grade Level</Label>
              <Select value={gradeLevel} onValueChange={(value) => setGradeLevel(value as GradeLevel)}>
                <SelectTrigger id="grade">
                  <SelectValue placeholder="Select grade level" />
                </SelectTrigger>
                <SelectContent>
                  {gradeLevels.map((level) => (
                    <SelectItem key={level.value} value={level.value}>
                      {level.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="week-start">Week Start Date</Label>
              <Input
                id="week-start"
                type="date"
                value={weekStartDate}
                onChange={(e) => setWeekStartDate(e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">Subjects to Plan</h3>
          <Button type="button" variant="outline" onClick={addSubject}>
            <Plus className="mr-2 h-4 w-4" />
            Add Subject
          </Button>
        </div>

        {subjects.map((subject, index) => (
          <SubjectInput
            key={index}
            index={index}
            subject={subject.subject}
            durationMinutes={subject.durationMinutes}
            standards={subject.standards}
            currentUnit={subject.currentUnit || ''}
            focusSkills={subject.focusSkills || []}
            onUpdate={updateSubject}
            onRemove={removeSubject}
          />
        ))}
      </div>

      <Card className="border-primary/50 bg-primary/5">
        <CardContent className="pt-6">
          <div className="flex items-start gap-4">
            <Sparkles className="h-5 w-5 text-primary mt-0.5" />
            <div className="flex-1">
              <h4 className="font-semibold mb-2">AI Will Generate:</h4>
              <ul className="space-y-1 text-sm text-muted-foreground">
                <li>• Complete 5-day lesson plans for all subjects</li>
                <li>• Daily bell ringers with SEL focus</li>
                <li>• Morning and closing circle activities</li>
                <li>• Differentiated materials (below, on-level, above)</li>
                <li>• Brain breaks and transition activities</li>
                <li>• Materials lists and detailed instructions</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-4">
        <Button type="button" variant="outline" onClick={() => router.push('/dashboard')}>
          Cancel
        </Button>
        <Button type="submit" size="lg" disabled={loading || (remaining !== null && remaining === 0)}>
          {loading ? (
            <>
              <Sparkles className="mr-2 h-5 w-5 animate-spin" />
              Generating Plan...
            </>
          ) : (
            <>
              <Sparkles className="mr-2 h-5 w-5" />
              Generate Lesson Plan
            </>
          )}
        </Button>
      </div>
    </form>
  )
}