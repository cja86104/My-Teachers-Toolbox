'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { useToast } from '@/components/ui/use-toast'
import { Loader2, Zap, Copy, Check } from 'lucide-react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface Profile {
  id: string
  grade_level: string | null
}

const TASK_TYPES = [
  { value: 'parent_emails', label: 'Parent Update Emails', description: 'Generate multiple parent communication emails' },
  { value: 'feedback_comments', label: 'Feedback Comments', description: 'Create personalized student feedback' },
  { value: 'learning_targets', label: 'Learning Targets', description: 'Generate learning objectives for lessons' },
  { value: 'exit_tickets', label: 'Exit Ticket Questions', description: 'Create quick assessment questions' },
  { value: 'discussion_prompts', label: 'Discussion Prompts', description: 'Generate engaging discussion starters' },
]

export function BatchTasks({ profile }: { profile: Profile }) {
  const [taskType, setTaskType] = useState('')
  const [context, setContext] = useState('')
  const [generating, setGenerating] = useState(false)
  const [results, setResults] = useState<string[]>([])
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null)
  const { toast } = useToast()

  const handleGenerate = async () => {
    if (!taskType) {
      toast({
        title: 'Select task type',
        description: 'Please select what type of content to generate',
        variant: 'destructive',
      })
      return
    }

    setGenerating(true)
    setResults([])

    try {
      const response = await fetch('/api/emergency/batch-tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          taskType,
          context,
          gradeLevel: profile.grade_level,
          count: 5,
        }),
      })

      if (!response.ok) throw new Error('Failed to generate')

      const data = await response.json()
      setResults(data.results || [])

      toast({
        title: 'Generated!',
        description: `Created ${data.results?.length || 0} items`,
      })
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to generate content. Please try again.',
        variant: 'destructive',
      })
    } finally {
      setGenerating(false)
    }
  }

  const copyToClipboard = async (text: string, index: number) => {
    await navigator.clipboard.writeText(text)
    setCopiedIndex(index)
    setTimeout(() => setCopiedIndex(null), 2000)
  }

  const selectedTask = TASK_TYPES.find(t => t.value === taskType)

  return (
    <div className="space-y-6">
      <Card className="bg-white/60 backdrop-blur-sm border-yellow-300/50">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-yellow-600" />
            <CardTitle className="text-slate-900">Batch Task Generator</CardTitle>
          </div>
          <CardDescription className="text-slate-600">
            Generate multiple items at once to save time
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label className="text-slate-900">Task Type</Label>
            <Select value={taskType} onValueChange={setTaskType}>
              <SelectTrigger aria-label="Task Type" className="bg-white/60 border-yellow-300/50 text-slate-900">
                <SelectValue placeholder="Select what to generate..." />
              </SelectTrigger>
              <SelectContent>
                {TASK_TYPES.map((type) => (
                  <SelectItem key={type.value} value={type.value}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {selectedTask && (
              <p className="text-sm text-slate-500">{selectedTask.description}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label className="text-slate-900">Context (Optional)</Label>
            <Textarea
              value={context}
              onChange={(e) => setContext(e.target.value)}
              placeholder="Add any specific context, topics, or requirements..."
              rows={3}
              className="bg-white/60 border-yellow-300/50 text-slate-900"
            />
          </div>

          <Button
            onClick={handleGenerate}
            disabled={generating || !taskType}
            className="w-full bg-gradient-to-r from-blue-500 to-sky-500 hover:from-blue-600 hover:to-sky-600 text-white"
          >
            {generating ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Zap className="h-4 w-4 mr-2" />
                Generate 5 Items
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {results.length > 0 && (
        <Card className="bg-white/60 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-slate-900">Generated Results</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {results.map((result, index) => (
              <div
                key={index}
                className="p-3 bg-white rounded-lg border border-slate-200 flex justify-between items-start gap-2"
              >
                <p className="text-slate-900 text-sm flex-1">{result}</p>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => copyToClipboard(result, index)}
                >
                  {copiedIndex === index ? (
                    <Check className="h-4 w-4 text-green-600" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
