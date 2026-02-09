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

  // Fetch profile to check subscription
  const { data: profile } = await supabase
    .from('profiles')
    .select('subscription_tier, subscription_status')
    .eq('id', user.id)
    .single()

  const isPro = profile?.subscription_tier === 'professional' && profile?.subscription_status === 'active'

  // Get total count of all lesson plans
  const { count: totalPlans } = await supabase
    .from('lesson_plans')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', user.id)

  // Get count of lesson plans created this month
  const now = new Date()
  const firstOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString()
  
  const { count: plansThisMonth } = await supabase
    .from('lesson_plans')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', user.id)
    .gte('created_at', firstOfMonth)

  // Get 5 most recent for display
  const { data: lessonPlans } = await supabase
    .from('lesson_plans')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(5)

  return (
    <DashboardClient 
      totalPlans={totalPlans || 0}
      plansThisMonth={plansThisMonth || 0}
      lessonPlans={lessonPlans || []}
      isPro={isPro}
      userId={user.id}
    />
  )
}
