import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, TrendingUp } from "lucide-react";

interface StatsCardsProps {
  totalPlans: number;
  plansThisMonth: number;
}

export function StatsCards({ totalPlans, plansThisMonth }: StatsCardsProps) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card className="bg-white/60 backdrop-blur-sm border-orange-300/50 shadow-lg text-slate-900">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-slate-900">
            Total Lesson Plans
          </CardTitle>
          <Calendar className="h-4 w-4 text-orange-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-slate-900">{totalPlans}</div>
          <p className="text-xs text-slate-900">All time</p>
        </CardContent>
      </Card>

      <Card className="bg-white/60 backdrop-blur-sm border-rose-300/50 shadow-lg text-slate-900">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-slate-900">
            Plans This Month
          </CardTitle>
          <TrendingUp className="h-4 w-4 text-rose-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-slate-900">
            {plansThisMonth}
          </div>
          <p className="text-xs text-slate-900">Current month</p>
        </CardContent>
      </Card>
    </div>
  );
}
