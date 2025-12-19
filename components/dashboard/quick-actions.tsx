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
import { Plus, Library, AlertCircle, Users } from "lucide-react";

export function QuickActions() {
  const router = useRouter();

  const actions = [
    {
      title: "New Lesson Plan",
      description: "Generate AI lesson plan for the week",
      icon: Plus,
      onClick: () => router.push("/planner/new"),
    },
    {
      title: "Browse Activities",
      description: "Find bell ringers, brain breaks, and more",
      icon: Library,
      onClick: () => router.push("/activities"),
    },
    {
      title: "Emergency Help",
      description: "Quick solutions for classroom issues",
      icon: AlertCircle,
      onClick: () => router.push("/emergency"),
    },
    {
      title: "Team Collaboration",
      description: "Share plans with grade-level team",
      icon: Users,
      onClick: () => router.push("/team"),
    },
  ];

  return (
    <Card className="bg-white/60 backdrop-blur-sm border-orange-300/50 shadow-lg text-slate-900">
      <CardHeader>
        <CardTitle className="text-slate-900">Quick Actions</CardTitle>
        <CardDescription className="text-slate-900" className="text-slate-900">
          Common tasks to get you started
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-3">
        {actions.map((action) => (
          <Button
            key={action.title}
            variant="outline"
            className="justify-start h-auto p-4 bg-white/40 border-orange-300/50 hover:bg-orange-100/50 text-slate-900 text-slate-900"
            onClick={action.onClick}
          >
            <action.icon className="h-5 w-5 mr-3 text-orange-600" />
            <div className="text-left">
              <div className="font-semibold text-slate-900">{action.title}</div>
              <div className="text-sm text-slate-900">{action.description}</div>
            </div>
          </Button>
        ))}
      </CardContent>
    </Card>
  );
}
