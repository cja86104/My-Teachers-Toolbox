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

interface RecentPlansProps {
  plans: any[];
}

export function RecentPlans({ plans }: RecentPlansProps) {
  const router = useRouter();

  if (plans.length === 0) {
    return (
      <Card className="bg-white/60 backdrop-blur-sm border-purple-300/50 shadow-lg text-slate-900">
        <CardHeader>
          <CardTitle className="text-slate-900">Recent Lesson Plans</CardTitle>
          <CardDescription
            className="text-slate-900"
            className="text-slate-900"
          >
            Your most recent weekly plans
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="p-4 bg-purple-100 rounded-full mb-4">
              <Calendar className="h-12 w-12 text-purple-600" />
            </div>
            <h3 className="text-lg font-semibold text-slate-900 mb-2">
              No lesson plans yet
            </h3>
            <p className="text-sm text-slate-900 mb-6">
              Create your first AI-generated lesson plan to get started
            </p>
            <Button
              onClick={() => router.push("/planner/new")}
              className="bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-slate-900"
            >
              Create Lesson Plan
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-white/60 backdrop-blur-sm border-purple-300/50 shadow-lg text-slate-900">
      <CardHeader>
        <CardTitle className="text-slate-900">Recent Lesson Plans</CardTitle>
        <CardDescription className="text-slate-900" className="text-slate-900">
          Your most recent weekly plans
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {plans.map((plan) => (
          <div
            key={plan.id}
            className="flex items-center justify-between p-4 border border-purple-300/50 rounded-lg hover:bg-purple-50 transition-colors bg-white/40 text-slate-900"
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
                  className="bg-purple-200 text-purple-900 border-purple-300"
                >
                  {plan.status}
                </Badge>
              </div>
              <p className="text-sm text-slate-900">Grade {plan.grade_level}</p>
            </div>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => router.push(`/planner/${plan.id}`)}
              className="text-slate-900 hover:text-slate-900 hover:bg-purple-100"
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
