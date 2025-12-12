import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { SubReadinessClient } from './sub-readiness-client'

export default async function SubReadinessPage() {
  const supabase = await createClient()
  
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  const { data: subPlans } = await supabase
    .from('sub_plans')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  return <SubReadinessClient profile={profile} existingPlans={subPlans || []} />
}