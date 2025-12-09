import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Calendar, TrendingUp } from 'lucide-react'

interface StatsCardsProps {
  totalPlans: number
  plansThisMonth: number
}

export function StatsCards({ totalPlans, plansThisMonth }: StatsCardsProps) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card className="bg-gradient-to-br from-orange-500/10 to-orange-600/5 border-orange-500/20">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-orange-100">Total Lesson Plans</CardTitle>
          <Calendar className="h-4 w-4 text-orange-400" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-orange-50">{totalPlans}</div>
          <p className="text-xs text-orange-200/60">All time</p>
        </CardContent>
      </Card>
      
      <Card className="bg-gradient-to-br from-rose-500/10 to-rose-600/5 border-rose-500/20">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-rose-100">Plans This Month</CardTitle>
          <TrendingUp className="h-4 w-4 text-rose-400" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-rose-50">{plansThisMonth}</div>
          <p className="text-xs text-rose-200/60">Current month</p>
        </CardContent>
      </Card>
    </div>
  )
}