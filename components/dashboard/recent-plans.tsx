"use client";

import { useRouter } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, Eye } from "lucide-react";

interface PlanSummary {
  id: string;
  week_start_date: string;
  grade_level: string;
  status?: string | null;
}

interface RecentPlansProps {
  plans: PlanSummary[];
}

export function RecentPlans({ plans }: RecentPlansProps) {
  const router = useRouter();

  if (plans.length === 0) {
    return (
      <Card className="bg-white/60 backdrop-blur-sm border-blue-300/50 shadow-lg">
        <CardHeader>
          <CardTitle className="text-slate-900">Recent Lesson Plans</CardTitle>
          <CardDescription className="text-slate-600">
            Your most recent weekly plans
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="p-4 bg-blue-100 rounded-full mb-4">
              <Calendar className="h-12 w-12 text-blue-700" />
            </div>
            <h3 className="text-lg font-semibold text-slate-900 mb-2">
              No lesson plans yet
            </h3>
            <p className="text-sm text-slate-600 mb-6">
              Create your first AI-generated lesson plan to get started
            </p>
            <Button
              onClick={() => router.push("/planner/new")}
              className="bg-gradient-to-r from-blue-500 to-sky-500 hover:from-blue-600 hover:to-sky-600 text-white"
            >
              Create Lesson Plan
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-white/60 backdrop-blur-sm border-blue-300/50 shadow-lg">
      <CardHeader>
        <CardTitle className="text-slate-900">Recent Lesson Plans</CardTitle>
        <CardDescription className="text-slate-600">
          Your most recent weekly plans
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {plans.map((plan) => (
          <div
            key={plan.id}
            className="flex items-center justify-between p-4 border border-blue-300/50 rounded-lg hover:bg-blue-50 transition-colors bg-white/40"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <p className="font-medium text-slate-900">
                  {new Date(plan.week_start_date).toLocaleDateString()}
                </p>
                <Badge
                  variant={
                    plan.status === "published" ? "default" : "secondary"
                  }
                  className="bg-blue-200 text-blue-900 border-blue-300"
                >
                  {plan.status}
                </Badge>
              </div>
              <p className="text-sm text-slate-600">Grade {plan.grade_level}</p>
            </div>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => router.push(`/planner/${plan.id}`)}
              className="text-slate-700 hover:text-slate-900 hover:bg-blue-100"
            >
              <Eye className="h-4 w-4 mr-2" />
              View
            </Button>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
