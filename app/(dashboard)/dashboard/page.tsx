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

  // Fetch profile to check subscription and get display name
  const { data: profile } = await supabase
    .from('profiles')
    .select('subscription_tier, subscription_status, full_name, grade_level')
    .eq('id', user.id)
    .single()

  // Trialing Professional users get full Pro access during their trial
  const isPro =
    profile?.subscription_tier === 'professional' &&
    (profile?.subscription_status === 'active' || profile?.subscription_status === 'trialing')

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

  // Fetch real reflection stats for the Teaching Journey bar
  const { data: reflectionStatsRaw } = await supabase.rpc('get_reflection_stats', {
    p_user_id: user.id,
  })
  const rawStats = reflectionStatsRaw?.[0]
  const reflectionStats = {
    totalReflections: rawStats?.total_reflections ?? 0,
    avgPerWeek: rawStats?.avg_reflections_per_week ?? 0,
    topicsCount: rawStats?.most_common_tags?.length ?? 0,
  }

  return (
    <DashboardClient
      totalPlans={totalPlans || 0}
      plansThisMonth={plansThisMonth || 0}
      lessonPlans={lessonPlans || []}
      isPro={isPro}
      userId={user.id}
      reflectionStats={reflectionStats}
      userName={profile?.full_name ?? null}
    />
  )
}
