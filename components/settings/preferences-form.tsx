'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useToast } from '@/components/ui/use-toast'
import { Loader2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import type { Json, TablesUpdate } from '@/lib/types/database'

// Shape of the user's saved preferences blob stored in profiles.preferences
// (a jsonb column). All fields are optional because a brand-new account has
// no saved preferences until the first save. Exported so the server-side
// page can type the data it loads from the DB before passing it here.
export interface UserPreferences {
  email_notifications?: boolean
  weekly_digest?: boolean
  lesson_reminders?: boolean
  default_lesson_length?: string
  preferred_subjects?: string
}

interface PreferencesFormProps {
  userId: string
  initialPreferences: UserPreferences | null
}

export function PreferencesForm({ userId, initialPreferences }: PreferencesFormProps) {
  const [saving, setSaving] = useState(false)
  const { toast } = useToast()
  const supabase = createClient()

  // Preferences state — explicit generic types so the state is not inferred
  // as `any`, which would propagate into the update payload and break the
  // TypeScript check against the profiles.preferences column (Json).
  const [emailNotifications, setEmailNotifications] = useState<boolean>(
    initialPreferences?.email_notifications ?? true,
  )
  const [weeklyDigest, setWeeklyDigest] = useState<boolean>(
    initialPreferences?.weekly_digest ?? true,
  )
  const [lessonReminders, setLessonReminders] = useState<boolean>(
    initialPreferences?.lesson_reminders ?? true,
  )
  const [defaultLessonLength, setDefaultLessonLength] = useState<string>(
    initialPreferences?.default_lesson_length ?? '45',
  )
  const [preferredSubjects, setPreferredSubjects] = useState<string>(
    initialPreferences?.preferred_subjects ?? 'all',
  )

  const handleSave = async () => {
    setSaving(true)
    try {
      const preferences: Json = {
        email_notifications: emailNotifications,
        weekly_digest: weeklyDigest,
        lesson_reminders: lessonReminders,
        default_lesson_length: defaultLessonLength,
        preferred_subjects: preferredSubjects,
      }

      // Type the update payload explicitly against the profiles table
      // Update type. Without this, the Supabase client's strict
      // RejectExcessProperties helper collapses the preferences field's
      // expected type to `never` and rejects the Json value below.
      const updatePayload: TablesUpdate<'profiles'> = {
        preferences,
        updated_at: new Date().toISOString(),
      }

      const { error } = await supabase
        .from('profiles')
        .update(updatePayload)
        .eq('id', userId)

      if (error) throw error

      toast({
        title: 'Preferences Saved',
        description: 'Your preferences have been updated.',
      })
    } catch (error) {
      console.error('Error saving preferences:', error)
      toast({
        title: 'Error',
        description: 'Failed to save preferences.',
        variant: 'destructive',
      })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card className="bg-white/60 backdrop-blur-sm border-orange-300/50">
        <CardHeader>
          <CardTitle className="text-slate-900">Notifications</CardTitle>
          <CardDescription className="text-slate-600">
            Manage how you receive updates
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="text-slate-900">Email Notifications</Label>
              <p className="text-sm text-slate-600">Receive important updates via email</p>
            </div>
            <Switch
              checked={emailNotifications}
              onCheckedChange={setEmailNotifications}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="text-slate-900">Weekly Digest</Label>
              <p className="text-sm text-slate-600">Get a summary of your week every Sunday</p>
            </div>
            <Switch
              checked={weeklyDigest}
              onCheckedChange={setWeeklyDigest}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="text-slate-900">Lesson Reminders</Label>
              <p className="text-sm text-slate-600">Remind me to plan lessons for the week</p>
            </div>
            <Switch
              checked={lessonReminders}
              onCheckedChange={setLessonReminders}
            />
          </div>
        </CardContent>
      </Card>

      <Card className="bg-white/60 backdrop-blur-sm border-orange-300/50">
        <CardHeader>
          <CardTitle className="text-slate-900">Lesson Planning</CardTitle>
          <CardDescription className="text-slate-600">
            Default settings for lesson generation
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label className="text-slate-900">Default Lesson Length</Label>
            <Select value={defaultLessonLength} onValueChange={setDefaultLessonLength}>
              <SelectTrigger aria-label="Preference" className="bg-white/60 border-orange-300/50 text-slate-900">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="30">30 minutes</SelectItem>
                <SelectItem value="45">45 minutes</SelectItem>
                <SelectItem value="60">60 minutes</SelectItem>
                <SelectItem value="90">90 minutes</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label className="text-slate-900">Preferred Subjects</Label>
            <Select value={preferredSubjects} onValueChange={setPreferredSubjects}>
              <SelectTrigger aria-label="Preference" className="bg-white/60 border-orange-300/50 text-slate-900">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Subjects</SelectItem>
                <SelectItem value="core">Core Subjects Only</SelectItem>
                <SelectItem value="ela-math">ELA & Math Focus</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Button onClick={handleSave} disabled={saving}>
        {saving ? (
          <>
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            Saving...
          </>
        ) : (
          'Save Preferences'
        )}
      </Button>
    </div>
  )
}
