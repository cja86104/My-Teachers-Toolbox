import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { DashboardClient } from './dashboard-client'

export default async function DashboardPage() {
  const supabase = await createClient()
  
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Fetch profile to check subscription and get name
  const { data: profile } = await supabase
    .from('profiles')
    .select('subscription_tier, subscription_status, first_name')
    .eq('id', user.id)
    .single()

  const isPro = profile?.subscription_tier === 'professional' && profile?.subscription_status === 'active'

  const { data: lessonPlans } = await supabase
    .from('lesson_plans')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(5)

  const totalPlans = lessonPlans?.length || 0

  return (
    <DashboardClient 
      totalPlans={totalPlans}
      plansThisMonth={totalPlans}
      lessonPlans={lessonPlans || []}
      isPro={isPro}
      userId={user.id}
      firstName={profile?.first_name || undefined}
    />
  )
}
