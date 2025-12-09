'use client'

import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Calendar, Eye } from 'lucide-react'

interface RecentPlansProps {
  plans: any[]
}

export function RecentPlans({ plans }: RecentPlansProps) {
  const router = useRouter()

  if (plans.length === 0) {
    return (
      <Card className="bg-gradient-to-br from-slate-900/60 to-slate-900/40 border-purple-500/20">
        <CardHeader>
          <CardTitle className="text-purple-100">Recent Lesson Plans</CardTitle>
          <CardDescription className="text-purple-200/60">Your most recent weekly plans</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="p-4 bg-purple-500/10 rounded-full mb-4">
              <Calendar className="h-12 w-12 text-purple-400" />
            </div>
            <h3 className="text-lg font-semibold text-purple-100 mb-2">No lesson plans yet</h3>
            <p className="text-sm text-purple-200/60 mb-6">
              Create your first AI-generated lesson plan to get started
            </p>
            <Button
              onClick={() => router.push('/planner/new')}
              className="bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white"
            >
              Create Lesson Plan
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="bg-gradient-to-br from-slate-900/60 to-slate-900/40 border-purple-500/20">
      <CardHeader>
        <CardTitle className="text-purple-100">Recent Lesson Plans</CardTitle>
        <CardDescription className="text-purple-200/60">Your most recent weekly plans</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {plans.map((plan) => (
          <div
            key={plan.id}
            className="flex items-center justify-between p-4 border border-purple-500/20 rounded-lg hover:bg-purple-900/20 transition-colors"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <p className="font-medium text-purple-100">
                  {new Date(plan.week_start_date).toLocaleDateString()}
                </p>
                <Badge 
                  variant={plan.status === 'published' ? 'default' : 'secondary'}
                  className="bg-purple-500/20 text-purple-200 border-purple-500/30"
                >
                  {plan.status}
                </Badge>
              </div>
              <p className="text-sm text-purple-200/60">Grade {plan.grade_level}</p>
            </div>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => router.push(`/planner/${plan.id}`)}
              className="text-purple-200 hover:text-purple-100 hover:bg-purple-900/20"
            >
              <Eye className="h-4 w-4 mr-2" />
              View
            </Button>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}