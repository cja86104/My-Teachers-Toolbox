import { getUser } from '@/lib/actions/auth'
import { getLessonPlans, getRecentLessonPlans } from '@/lib/actions/lesson-plans'
import { StatsCard } from '@/components/dashboard/stats-card'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Calendar, FileText, BookOpen, Plus } from 'lucide-react'
import Link from 'next/link'
import { redirect } from 'next/navigation'

export default async function DashboardPage() {
  const user = await getUser()
  
  if (!user) {
    redirect('/login')
  }

  const allPlans = await getLessonPlans(user.id)
  const recentPlans = await getRecentLessonPlans(user.id, 5)

  const thisWeekPlans = allPlans.filter(plan => {
    const planDate = new Date(plan.week_start_date)
    const today = new Date()
    const weekStart = new Date(today.setDate(today.getDate() - today.getDay() + 1))
    const weekEnd = new Date(weekStart)
    weekEnd.setDate(weekEnd.getDate() + 6)
    return planDate >= weekStart && planDate <= weekEnd
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">
            Welcome back, {user.user_metadata?.full_name?.split(' ')[0] || 'Teacher'}
          </h2>
          <p className="text-muted-foreground">
            Here's what's happening with your lesson plans
          </p>
        </div>
        <Link href="/week-planner">
          <Button size="lg">
            <Plus className="mr-2 h-5 w-5" />
            New Week Plan
          </Button>
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <StatsCard
          title="Total Lesson Plans"
          value={allPlans.length}
          description="All time"
          icon={FileText}
        />
        <StatsCard
          title="This Week's Plans"
          value={thisWeekPlans.length}
          description="Current week"
          icon={Calendar}
        />
        <StatsCard
          title="Resources Created"
          value="0"
          description="Coming soon"
          icon={BookOpen}
        />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recent Lesson Plans</CardTitle>
            <CardDescription>Your most recently created plans</CardDescription>
          </CardHeader>
          <CardContent>
            {recentPlans.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <FileText className="mx-auto h-12 w-12 mb-4 opacity-50" />
                <p className="mb-4">No lesson plans yet</p>
                <Link href="/week-planner">
                  <Button>Create Your First Plan</Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {recentPlans.map((plan) => (
                  <div
                    key={plan.id}
                    className="flex items-center justify-between rounded-lg border p-4"
                  >
                    <div>
                      <p className="font-medium">
                        Week of {new Date(plan.week_start_date).toLocaleDateString()}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Grade {plan.grade_level} • {plan.status}
                      </p>
                    </div>
                    <Link href={`/daily-view?plan=${plan.id}`}>
                      <Button variant="outline" size="sm">
                        View
                      </Button>
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Common tasks to get you started</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Link href="/week-planner">
              <Button variant="outline" className="w-full justify-start">
                <Calendar className="mr-2 h-4 w-4" />
                Plan a New Week
              </Button>
            </Link>
            <Link href="/daily-view">
              <Button variant="outline" className="w-full justify-start">
                <FileText className="mr-2 h-4 w-4" />
                View Today's Plan
              </Button>
            </Link>
            <Link href="/resources">
              <Button variant="outline" className="w-full justify-start">
                <BookOpen className="mr-2 h-4 w-4" />
                Browse Resources
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}