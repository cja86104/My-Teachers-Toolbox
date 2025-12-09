'use client'

import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Plus, Library, AlertCircle, Users } from 'lucide-react'

export function QuickActions() {
  const router = useRouter()

  const actions = [
    {
      title: 'New Lesson Plan',
      description: 'Generate AI lesson plan for the week',
      icon: Plus,
      color: 'orange',
      onClick: () => router.push('/planner/new'),
    },
    {
      title: 'Browse Activities',
      description: 'Find bell ringers, brain breaks, and more',
      icon: Library,
      color: 'rose',
      onClick: () => router.push('/activities'),
    },
    {
      title: 'Emergency Help',
      description: 'Quick solutions for classroom issues',
      icon: AlertCircle,
      color: 'amber',
      onClick: () => router.push('/emergency'),
    },
    {
      title: 'Team Collaboration',
      description: 'Share plans with grade-level team',
      icon: Users,
      color: 'purple',
      onClick: () => router.push('/team'),
    },
  ]

  return (
    <Card className="bg-gradient-to-br from-slate-900/60 to-slate-900/40 border-orange-500/20">
      <CardHeader>
        <CardTitle className="text-orange-100">Quick Actions</CardTitle>
        <CardDescription className="text-orange-200/60">Common tasks to get you started</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-3">
        {actions.map((action) => (
          <Button
            key={action.title}
            variant="outline"
            className="justify-start h-auto p-4 bg-slate-950/50 border-orange-500/20 hover:bg-orange-900/20 hover:border-orange-500/40 text-orange-100"
            onClick={action.onClick}
          >
            <action.icon className="h-5 w-5 mr-3 text-orange-400" />
            <div className="text-left">
              <div className="font-semibold text-orange-100">{action.title}</div>
              <div className="text-sm text-orange-200/60">{action.description}</div>
            </div>
          </Button>
        ))}
      </CardContent>
    </Card>
  )
}