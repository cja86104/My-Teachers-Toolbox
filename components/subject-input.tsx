'use client'

import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { X } from 'lucide-react'
import { Subject } from '@/lib/types/lesson-plan'

interface SubjectInputProps {
  index: number
  subject: Subject | ''
  durationMinutes: number
  standards: string[]
  currentUnit: string
  focusSkills: string[]
  onUpdate: (index: number, field: string, value: any) => void
  onRemove: (index: number) => void
}

const subjectOptions: { value: Subject; label: string }[] = [
  { value: 'reading', label: 'Reading/ELA' },
  { value: 'math', label: 'Math' },
  { value: 'science', label: 'Science' },
  { value: 'social_studies', label: 'Social Studies' },
  { value: 'writing', label: 'Writing' },
]

export function SubjectInput({
  index,
  subject,
  durationMinutes,
  standards,
  currentUnit,
  focusSkills,
  onUpdate,
  onRemove,
}: SubjectInputProps) {
  return (
    <Card>
      <CardContent className="pt-6">
        <div className="space-y-4">
          <div className="flex items-start justify-between">
            <h3 className="text-lg font-semibold">Subject {index + 1}</h3>
            {index > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onRemove(index)}
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Subject</Label>
              <Select
                value={subject}
                onValueChange={(value) => onUpdate(index, 'subject', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select subject" />
                </SelectTrigger>
                <SelectContent>
                  {subjectOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Duration (minutes)</Label>
              <Input
                type="number"
                min="15"
                max="120"
                value={durationMinutes}
                onChange={(e) =>
                  onUpdate(index, 'durationMinutes', parseInt(e.target.value))
                }
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Standards (comma-separated)</Label>
            <Input
              placeholder="e.g., CCSS.ELA-LITERACY.RL.2.3, CCSS.ELA-LITERACY.RL.2.5"
              value={standards.join(', ')}
              onChange={(e) =>
                onUpdate(
                  index,
                  'standards',
                  e.target.value.split(',').map((s) => s.trim()).filter(Boolean)
                )
              }
            />
          </div>

          <div className="space-y-2">
            <Label>Current Unit (optional)</Label>
            <Input
              placeholder="e.g., Fractions, American Symbols, etc."
              value={currentUnit}
              onChange={(e) => onUpdate(index, 'currentUnit', e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label>Focus Skills (comma-separated, optional)</Label>
            <Input
              placeholder="e.g., main idea, context clues"
              value={focusSkills.join(', ')}
              onChange={(e) =>
                onUpdate(
                  index,
                  'focusSkills',
                  e.target.value.split(',').map((s) => s.trim()).filter(Boolean)
                )
              }
            />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}