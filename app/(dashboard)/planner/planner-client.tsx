'use client'

import { Calendar, Plus, FileText } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { PageHeader } from '@/components/shared/page-header'
import { EmptyState } from '@/components/shared/empty-state'

interface PlannerClientProps {
  lessonPlans: any[] // replace with your actual lesson plan type
}

export default function PlannerClient({ lessonPlans }: PlannerClientProps) {
  const router = useRouter()

  const handleNewPlan = () => {
    router.push('/planner/new')
  }

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Calendar}
        title="Week Planner"
        description="AI-generated lesson plans for your classroom"
        action={{
          label: "New Plan",
          icon: Plus,
          onClick: handleNewPlan
        }}
      />
      
      {lessonPlans.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No lesson plans yet"
          description="Create your first AI-powered weekly lesson plan"
          action={{
            label: "Create Plan",
            onClick: handleNewPlan
          }}
        />
      ) : (
        <div className="grid gap-4">
          {lessonPlans.map((plan) => (
            <div key={plan.id} className="p-4 bg-white rounded-lg shadow">
              {/* Your lesson plan card content */}
              <p>{plan.week_start_date}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}