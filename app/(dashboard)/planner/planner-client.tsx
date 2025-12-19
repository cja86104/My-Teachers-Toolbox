"use client";

import { Calendar, Plus, FileText, Clock, BookOpen } from "lucide-react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface LessonPlan {
  id: string;
  week_start_date: string;
  grade_level: string;
  status: string;
  created_at: string;
}

interface PlannerClientProps {
  lessonPlans: LessonPlan[];
}

export default function PlannerClient({ lessonPlans }: PlannerClientProps) {
  const router = useRouter();

  const handleNewPlan = () => {
    router.push("/planner/new");
  };

  const handleViewPlan = (planId: string) => {
    router.push(`/planner/${planId}`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Calendar}
        title="Week Planner"
        description="AI-generated lesson plans for your classroom"
        action={{
          label: "New Plan",
          icon: Plus,
          onClick: handleNewPlan,
        }}
      />

      {lessonPlans.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No lesson plans yet"
          description="Create your first AI-powered weekly lesson plan"
          action={{
            label: "Create Plan",
            onClick: handleNewPlan,
          }}
        />
      ) : (
        <div className="grid gap-4">
          {lessonPlans.map((plan) => (
            <Card
              key={plan.id}
              className="bg-white/60 backdrop-blur-sm border-orange-300/50 shadow-lg hover:shadow-xl transition-shadow cursor-pointer text-slate-900"
              onClick={() => handleViewPlan(plan.id)}
            >
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-gradient-to-br from-orange-400 to-rose-400 rounded-lg">
                      <Calendar className="h-5 w-5 text-slate-900" />
                    </div>
                    <div>
                      <CardTitle className="text-slate-900">
                        Week of{" "}
                        {new Date(plan.week_start_date).toLocaleDateString(
                          "en-US",
                          {
                            month: "long",
                            day: "numeric",
                            year: "numeric",
                          },
                        )}
                      </CardTitle>
                      <CardDescription
                        className="text-slate-900"
                        className="text-slate-900"
                      >
                        Grade {plan.grade_level}
                      </CardDescription>
                    </div>
                  </div>
                  <Badge
                    variant="outline"
                    className={
                      plan.status === "draft"
                        ? "bg-yellow-100 border-yellow-300 text-yellow-900"
                        : "bg-green-100 border-green-300 text-green-900"
                    }
                  >
                    {plan.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4 text-sm text-slate-900">
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    <span>
                      Created {new Date(plan.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
