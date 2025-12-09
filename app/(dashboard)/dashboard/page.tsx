import { createClient } from '@/lib/supabase/server'
import { StatsCards } from '@/components/dashboard/stats-cards'
import { QuickActions } from '@/components/dashboard/quick-actions'
import { RecentPlans } from '@/components/dashboard/recent-plans'
import { BarChart } from 'lucide-react'

export default async function DashboardPage() {
  const supabase = await createClient()
  
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return null
  }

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
        <div className="p-2 bg-gradient-to-br from-orange-500/20 to-rose-500/20 rounded-lg border border-orange-500/30">
          <BarChart className="h-6 w-6 text-orange-300" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-orange-100">Dashboard</h1>
          <p className="text-orange-200/60">Overview of your teaching toolkit</p>
        </div>
      </div>

      <StatsCards
        totalPlans={totalPlans}
        plansThisMonth={totalPlans}
      />

      <div className="grid gap-6 md:grid-cols-2">
        <QuickActions />
        <RecentPlans plans={lessonPlans || []} />
      </div>
    </div>
  )
}