import { WeekForm } from '@/components/week-planner/week-form'
import { Calendar } from 'lucide-react'

export default function WeekPlannerPage() {
  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-3 mb-2">
          <Calendar className="h-8 w-8 text-primary" />
          <h2 className="text-3xl font-bold tracking-tight">Week Planner</h2>
        </div>
        <p className="text-muted-foreground">
          Create a complete week of lesson plans in minutes. AI will generate everything you need.
        </p>
      </div>

      <WeekForm />
    </div>
  )
}