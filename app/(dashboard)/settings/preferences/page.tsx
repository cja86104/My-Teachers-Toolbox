import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { PageHeader } from '@/components/shared/page-header'
import { Bell } from 'lucide-react'
import { PreferencesForm, type UserPreferences } from '@/components/settings/preferences-form'

export default async function PreferencesPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Load the user's saved preferences jsonb blob. The column has a
  // NOT NULL '{}'::jsonb default, so on a normal read `data.preferences`
  // will always be a plain object — we fall back to `{}` only defensively
  // in case the fetch itself fails (network error, transient RLS issue).
  const { data: profile } = await supabase
    .from('profiles')
    .select('preferences')
    .eq('id', user.id)
    .single()

  // The jsonb column's TypeScript type is `Json`, which is intentionally
  // broad. The PreferencesForm component validates shape via optional
  // fields on UserPreferences, so narrowing here to UserPreferences is
  // safe: if the stored blob is missing a field the form substitutes the
  // default; if it has extra fields they are ignored.
  const initialPreferences = (profile?.preferences ?? {}) as UserPreferences

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Bell}
        title="Preferences"
        description="Customize your teaching preferences"
      />

      <PreferencesForm
        userId={user.id}
        initialPreferences={initialPreferences}
      />
    </div>
  )
}
