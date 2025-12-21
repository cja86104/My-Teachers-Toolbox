import { createClient } from '@/lib/supabase/server'
import { StatsCards } from '@/components/dashboard/stats-cards'
import { QuickActions } from '@/components/dashboard/quick-actions'
import { RecentPlans } from '@/components/dashboard/recent-plans'
import { ActivityFeed } from '@/components/dashboard/activity-feed'
import { AIReflectionCoach } from '@/components/dashboard/ai-reflection-coach'
import { BarChart } from 'lucide-react'

export default async function DashboardPage() {
  const supabase = await createClient()
  
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return null
  }

  // Fetch profile to check subscription
  const { data: profile } = await supabase
    .from('profiles')
    .select('subscription_tier, subscription_status')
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
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-gradient-to-br from-orange-400 to-rose-400 rounded-lg shadow-md">
          <BarChart className="h-6 w-6 text-slate-900" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-slate-900">Overview of your teaching toolkit</p>
        </div>
      </div>

      <StatsCards
        totalPlans={totalPlans}
        plansThisMonth={totalPlans}
      />

      {/* AI Reflection Coach - Premium Feature */}
      <AIReflectionCoach isPro={isPro} userId={user.id} />

      <div className="grid gap-6 md:grid-cols-2">
        <QuickActions />
        <RecentPlans plans={lessonPlans || []} />
      </div>

      <ActivityFeed limit={10} />
    </div>
  )
}