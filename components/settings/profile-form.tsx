'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useToast } from '@/components/ui/use-toast'
import { User, Loader2, Save } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface Profile {
  id: string
  full_name?: string | null
  grade_level?: string | null
  school_name?: string | null
  subjects?: string[] | null
}

interface ProfileFormProps {
  profile: Profile | null
  userId: string
}

const GRADE_LEVELS = ['K', '1', '2', '3', '4', '5']

export function ProfileForm({ profile, userId }: ProfileFormProps) {
  const [fullName, setFullName] = useState(profile?.full_name || '')
  const [gradeLevel, setGradeLevel] = useState(profile?.grade_level || '')
  const [schoolName, setSchoolName] = useState(profile?.school_name || '')
  const [saving, setSaving] = useState(false)
  const { toast } = useToast()
  const supabase = createClient()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!fullName.trim()) {
      toast({
        title: 'Error',
        description: 'Please enter your name.',
        variant: 'destructive',
      })
      return
    }

    setSaving(true)
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: fullName.trim(),
          grade_level: gradeLevel || null,
          school_name: schoolName.trim() || null,
          updated_at: new Date().toISOString(),
        })
        .eq('id', userId)

      if (error) throw error

      toast({
        title: 'Profile Updated',
        description: 'Your profile has been saved successfully.',
      })
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to update profile.'
      toast({
        title: 'Error',
        description: errorMessage,
        variant: 'destructive',
      })
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card className="bg-white/60 backdrop-blur-sm border-orange-300/50">
      <CardHeader>
        <div className="flex items-center gap-2">
          <User className="h-5 w-5 text-slate-700" />
          <CardTitle className="text-slate-900">Profile Information</CardTitle>
        </div>
        <CardDescription className="text-slate-600">
          Update your personal details
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label className="text-slate-900" htmlFor="fullName">
              Full Name
            </Label>
            <Input
              id="fullName"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Your name"
              className="bg-white/60 border-orange-300/50 text-slate-900"
              disabled={saving}
            />
          </div>

          <div className="space-y-2">
            <Label className="text-slate-900" htmlFor="gradeLevel">
              Grade Level
            </Label>
            <Select value={gradeLevel} onValueChange={setGradeLevel} disabled={saving}>
              <SelectTrigger aria-label="Grade Level" className="bg-white/60 border-orange-300/50 text-slate-900">
                <SelectValue placeholder="Select grade level" />
              </SelectTrigger>
              <SelectContent>
                {GRADE_LEVELS.map((grade) => (
                  <SelectItem key={grade} value={grade}>
                    {grade === 'K' ? 'Kindergarten' : `Grade ${grade}`}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label className="text-slate-900" htmlFor="schoolName">
              School Name
            </Label>
            <Input
              id="schoolName"
              type="text"
              value={schoolName}
              onChange={(e) => setSchoolName(e.target.value)}
              placeholder="Your school"
              className="bg-white/60 border-orange-300/50 text-slate-900"
              disabled={saving}
            />
          </div>

          <Button type="submit" disabled={saving}>
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                Save Changes
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
