'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/components/ui/use-toast'
import { Sparkles, Download } from 'lucide-react'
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

interface RubricCriteria {
  category: string
  level4: string
  level3: string
  level2: string
  level1: string
}

interface Rubric {
  title: string
  criteria: RubricCriteria[]
}

export function RubricGenerator({ profile }: { profile: Profile }) {
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [assignmentType, setAssignmentType] = useState('writing')
  const [assignmentTitle, setAssignmentTitle] = useState('')
  const [focusAreas, setFocusAreas] = useState('')
  const [rubric, setRubric] = useState<Rubric | null>(null)

  const handleGenerate = async () => {
    if (!assignmentTitle) {
      toast({
        title: 'Missing Information',
        description: 'Please provide assignment title',
        variant: 'destructive',
      })
      return
    }

    setLoading(true)
    setRubric(null)

    try {
      const response = await fetch('/api/emergency/rubric', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          grade_level: profile.grade_level,
          assignment_type: assignmentType,
          assignment_title: assignmentTitle,
          focus_areas: focusAreas,
        }),
      })

      if (!response.ok) throw new Error('Failed to generate')

      const data = await response.json()
      setRubric(data.rubric)

      toast({
        title: 'Rubric Generated!',
        description: 'Review and customize as needed',
      })
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to generate rubric',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card className="bg-white/60 backdrop-blur-sm border-purple-300/50">
        <CardHeader>
          <CardTitle className="text-slate-900">Quick Rubric Generator</CardTitle>
          <CardDescription>
            Generate a 4-point rubric in seconds for any assignment
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-slate-900">Assignment Type</Label>
              <Select value={assignmentType} onValueChange={setAssignmentType}>
                <SelectTrigger className="bg-white/60 border-purple-300/50">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="writing">Writing Assignment</SelectItem>
                  <SelectItem value="project">Project/Presentation</SelectItem>
                  <SelectItem value="math">Math Problem Solving</SelectItem>
                  <SelectItem value="science">Science Lab/Experiment</SelectItem>
                  <SelectItem value="reading">Reading Comprehension</SelectItem>
                  <SelectItem value="art">Art Project</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-slate-900">Assignment Title *</Label>
              <Input
                value={assignmentTitle}
                onChange={(e) => setAssignmentTitle(e.target.value)}
                placeholder="e.g., Persuasive Essay, Science Fair Project"
                className="bg-white/60 border-purple-300/50"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-slate-900">Focus Areas (Optional)</Label>
            <Textarea
              value={focusAreas}
              onChange={(e) => setFocusAreas(e.target.value)}
              placeholder="e.g., Grammar, organization, evidence, creativity"
              rows={3}
              className="bg-white/60 border-purple-300/50"
            />
          </div>

          <Button
            onClick={handleGenerate}
            disabled={loading}
            className="w-full bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white"
          >
            {loading ? (
              <>Generating Rubric...</>
            ) : (
              <>
                <Sparkles className="h-4 w-4 mr-2" />
                Generate Rubric
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {rubric && (
        <Card className="bg-white/60 backdrop-blur-sm border-slate-200">
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle className="text-slate-900">{rubric.title}</CardTitle>
              <Button size="sm" variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Export PDF
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-slate-100">
                    <th className="border border-slate-300 p-3 text-left font-semibold text-slate-900">
                      Criteria
                    </th>
                    <th className="border border-slate-300 p-3 text-center font-semibold text-slate-900">
                      4 - Exemplary
                    </th>
                    <th className="border border-slate-300 p-3 text-center font-semibold text-slate-900">
                      3 - Proficient
                    </th>
                    <th className="border border-slate-300 p-3 text-center font-semibold text-slate-900">
                      2 - Developing
                    </th>
                    <th className="border border-slate-300 p-3 text-center font-semibold text-slate-900">
                      1 - Beginning
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {rubric.criteria.map((criterion, index) => (
                    <tr key={index}>
                      <td className="border border-slate-300 p-3 font-semibold text-slate-900 bg-slate-50">
                        {criterion.category}
                      </td>
                      <td className="border border-slate-300 p-3 text-sm text-slate-800">
                        {criterion.level4}
                      </td>
                      <td className="border border-slate-300 p-3 text-sm text-slate-800">
                        {criterion.level3}
                      </td>
                      <td className="border border-slate-300 p-3 text-sm text-slate-800">
                        {criterion.level2}
                      </td>
                      <td className="border border-slate-300 p-3 text-sm text-slate-800">
                        {criterion.level1}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}