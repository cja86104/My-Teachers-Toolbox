// app/(dashboard)/dashboard/page.tsx
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/link'
import StatsCard from '@/components/dashboard/stats-card'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import {
  Calendar,
  BookOpen,
  FileText,
  Plus,
  Eye,
  Trash2,
} from 'lucide-react'
import Link from 'next/link'
import { getRecentLessonPlans } from '@/lib/actions/get-lesson-plan'
import { checkRateLimit } from '@/lib/actions/rate-limit'

export default async function DashboardPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Fetch user's profile
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  // Get stats
  const { count: totalPlans } = await supabase
    .from('lesson_plans')
    .select('*', { count: 'only', head: true })
    .eq('user_id', user.id)

  const { count: thisWeekPlans } = await supabase
    .from('lesson_plans')
    .select('*', { count: 'only', head: true })
    .eq('user_id', user.id)
    .gte('created_at', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString())

  const { count: totalResources } = await supabase
    .from('printable_resources')
    .select('*', { count: 'only', head: true })
    .eq('user_id', user.id)

  // Get recent lesson plans
  const recentPlans = await getRecentLessonPlans(user.id, 5)

  // Check rate limit
  const rateLimitStatus = await checkRateLimit(user.id)

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div>
        <h1 className="text-3xl font-bold text-white">
          Welcome back, {profile?.full_name || 'Teacher'}!
        </h1>
        <p className="text-gray-400 mt-2">
          Here's what's happening with your lesson plans today.
        </p>
      </div>

      {/* Rate Limit Warning */}
      {!rateLimitStatus.allowed && (
        <Card className="bg-yellow-900/20 border-yellow-700 p-4">
          <p className="text-yellow-400">
            ⚠️ You've reached your free plan limit ({rateLimitStatus.count}/
            {rateLimitStatus.limit} this month). Upgrade to create unlimited plans!
          </p>
        </Card>
      )}

      {/* Stats Cards */}
      <div className="grid gap-6 md:grid-cols-3">
        <StatsCard
          title="Total Plans"
          value={totalPlans || 0}
          description="All time"
          icon={BookOpen}
        />
        <StatsCard
          title="This Week"
          value={thisWeekPlans || 0}
          description="Last 7 days"
          icon={Calendar}
        />
        <StatsCard
          title="Resources"
          value={totalResources || 0}
          description="Printables"
          icon={FileText}
        />
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-xl font-semibold text-white mb-4">Quick Actions</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <Link href="/week-planner">
            <Card className="bg-gray-800 border-gray-700 p-6 hover:bg-gray-700 transition-colors cursor-pointer">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-600 rounded-lg">
                  <Plus className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-white">New Week Plan</h3>
                  <p className="text-sm text-gray-400">
                    Generate a new lesson plan
                  </p>
                </div>
              </div>
            </Card>
          </Link>

          <Card className="bg-gray-800 border-gray-700 p-6 opacity-50">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-600 rounded-lg">
                <FileText className="h-5 w-5 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-white">Browse Resources</h3>
                <p className="text-sm text-gray-400">Coming soon</p>
              </div>
            </div>
          </Card>

          <Card className="bg-gray-800 border-gray-700 p-6 opacity-50">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-600 rounded-lg">
                <Calendar className="h-5 w-5 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-white">View Calendar</h3>
                <p className="text-sm text-gray-400">Coming soon</p>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Recent Lesson Plans */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-white">
            Recent Lesson Plans
          </h2>
          {totalPlans > 5 && (
            <Button variant="outline" size="sm">
              View All
            </Button>
          )}
        </div>

        {recentPlans.length === 0 ? (
          <Card className="bg-gray-800 border-gray-700 p-8 text-center">
            <BookOpen className="h-12 w-12 text-gray-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-white mb-2">
              No lesson plans yet
            </h3>
            <p className="text-gray-400 mb-4">
              Create your first lesson plan to get started
            </p>
            <Link href="/week-planner">
              <Button>Create Lesson Plan</Button>
            </Link>
          </Card>
        ) : (
          <div className="space-y-3">
            {recentPlans.map((plan) => (
              <Card
                key={plan.id}
                className="bg-gray-800 border-gray-700 p-4 hover:bg-gray-700 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <h3 className="font-semibold text-white">{plan.title}</h3>
                    <div className="flex items-center gap-3 mt-1 text-sm text-gray-400">
                      <span>Grade {plan.grade_level}</span>
                      <span>•</span>
                      <span>
                        {new Date(plan.week_start_date).toLocaleDateString(
                          'en-US',
                          {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          }
                        )}
                      </span>
                      <span>•</span>
                      <span>
                        {new Date(plan.created_at).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                        })}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link href={`/plans/${plan.id}`}>
                      <Button variant="outline" size="sm">
                        <Eye className="h-4 w-4 mr-2" />
                        View
                      </Button>
                    </Link>
                    <Button variant="ghost" size="sm" className="text-red-400">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Generation Counter */}
      <Card className="bg-gray-800 border-gray-700 p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-400">Plans Generated This Month</p>
            <p className="text-2xl font-bold text-white mt-1">
              {rateLimitStatus.count} / {rateLimitStatus.limit}
            </p>
          </div>
          {rateLimitStatus.allowed ? (
            <div className="text-green-400 text-sm">
              {rateLimitStatus.limit - rateLimitStatus.count} remaining
            </div>
          ) : (
            <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
              Upgrade Now
            </Button>
          )}
        </div>
      </Card>
    </div>
  )
}