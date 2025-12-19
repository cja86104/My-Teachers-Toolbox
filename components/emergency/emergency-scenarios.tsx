"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertCircle, Clock, Users, Zap, FileText, Wrench } from "lucide-react";

interface EmergencyScenariosProps {
  userId: string;
  gradeLevel?: string;
}

const SCENARIOS = [
  {
    icon: Clock,
    title: "Lesson Ended Early",
    description: "Quick activities to fill unexpected free time",
    color: "text-blue-500",
  },
  {
    icon: AlertCircle,
    title: "Total Chaos",
    description: "Reset activities when classroom is out of control",
    color: "text-red-500",
  },
  {
    icon: Wrench,
    title: "Tech Not Working",
    description: "No-tech backup activities and alternatives",
    color: "text-yellow-500",
  },
  {
    icon: FileText,
    title: "Need Sub Plans NOW",
    description: "Generate emergency substitute teacher plans",
    color: "text-green-500",
  },
  {
    icon: Users,
    title: "Student Meltdown",
    description: "De-escalation strategies and support",
    color: "text-purple-500",
  },
  {
    icon: Zap,
    title: "Running Behind",
    description: "What to cut and how to catch up",
    color: "text-orange-500",
  },
];

export function EmergencyScenarios({
  userId,
  gradeLevel,
}: EmergencyScenariosProps) {
  return (
    <div className="space-y-6">
      <Card className="border-destructive">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-destructive" />
            Choose Your Emergency
          </CardTitle>
          <CardDescription
            className="text-slate-900"
            className="text-slate-900"
          >
            Get instant solutions for common classroom challenges
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {SCENARIOS.map((scenario) => (
              <Card
                key={scenario.title}
                className="hover:shadow-lg transition-shadow cursor-pointer"
              >
                <CardHeader>
                  <div className="flex items-start gap-3">
                    <div
                      className={`p-2 rounded-lg bg-muted ${scenario.color}`}
                    >
                      <scenario.icon className="h-6 w-6" />
                    </div>
                    <div className="flex-1">
                      <CardTitle className="text-base">
                        {scenario.title}
                      </CardTitle>
                      <CardDescription
                        className="text-slate-900"
                        className="text-sm mt-1"
                      >
                        {scenario.description}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <Button variant="outline" className="w-full">
                    Get Help
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>How Emergency Tools Work</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <h4 className="font-medium">1. Select your situation</h4>
            <p className="text-sm text-muted-foreground">
              Choose the emergency scenario that matches what you're facing
            </p>
          </div>
          <div className="space-y-2">
            <h4 className="font-medium">2. Get instant solutions</h4>
            <p className="text-sm text-muted-foreground">
              AI generates context-specific activities and strategies
            </p>
          </div>
          <div className="space-y-2">
            <h4 className="font-medium">3. Implement immediately</h4>
            <p className="text-sm text-muted-foreground">
              Step-by-step instructions you can use right now
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
