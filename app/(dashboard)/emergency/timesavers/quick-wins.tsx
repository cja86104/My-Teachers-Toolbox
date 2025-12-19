"use client";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Trophy, Clock, Zap } from "lucide-react";

interface Profile {
  grade_level: string | null;
}

export function QuickWins({ profile }: { profile: Profile }) {
  const quickWins = {
    fiveMinute: [
      "Pre-write the date and objectives on the board for tomorrow",
      "Set out materials for the first activity",
      "Grade one stack of exit tickets while students pack up",
      "Prep tomorrow's warm-up on the board or projector",
      "Update your attendance while students do independent work",
    ],
    tenMinute: [
      "Batch grade one assignment type (all math, all writing, etc)",
      "Prep the entire week's morning warm-ups",
      "Set up one learning center with all materials",
      "Write 5 parent emails using templates",
      "Create one anchor chart for upcoming lesson",
    ],
    fifteenMinute: [
      "Copy all handouts for the next 2 weeks",
      "Grade and record one full class set of work",
      "Plan read-alouds for the entire week",
      "Prep all science experiment materials",
      "Update grade book with all pending assignments",
    ],
  };

  const systemsThatSave = [
    {
      title: "Same Template Every Week",
      description:
        "Use the same newsletter, lesson plan, and communication templates. Just update the content.",
    },
    {
      title: "Station Rotation",
      description:
        "Set up stations once, rotate content. Students know the routine, you save setup time.",
    },
    {
      title: "Student Jobs",
      description:
        "Assign classroom jobs for paper passing, board erasing, material distribution.",
    },
    {
      title: "Batch Similar Tasks",
      description:
        "Grade all math at once, write all parent emails at once, prep all copies at once.",
    },
    {
      title: "Use Timers Religiously",
      description:
        "Set timers for grading sessions (20 min max), planning blocks, and transitions.",
    },
    {
      title: "Pre-Pack Materials",
      description:
        "Pack tomorrow's materials in labeled bins or bags before leaving each day.",
    },
  ];

  return (
    <div className="space-y-6">
      <Card className="bg-gradient-to-r from-yellow-50 to-amber-50 border-yellow-300">
        <CardHeader>
          <CardTitle className="text-slate-900 flex items-center gap-2">
            <Trophy className="h-6 w-6 text-yellow-600" />
            Quick Wins Philosophy
          </CardTitle>
          <CardDescription className="text-slate-900">
            Small time investments that compound into hours saved each week
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-slate-900">
            The key to teacher time management isn't working harder—it's
            batching similar tasks, using systems, and making decisions once
            instead of repeatedly. These quick wins are designed to fit into the
            small pockets of time you already have.
          </p>
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-3 gap-6">
        <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-300">
          <CardHeader>
            <CardTitle className="text-slate-900 flex items-center gap-2">
              <Clock className="h-5 w-5 text-green-600" />
              5-Minute Wins
            </CardTitle>
            <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full w-fit">
              Do during class
            </span>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {quickWins.fiveMinute.map((win, index) => (
                <li
                  key={index}
                  className="flex items-start gap-2 text-slate-900"
                >
                  <Zap className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <span className="text-sm">{win}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-300">
          <CardHeader>
            <CardTitle className="text-slate-900 flex items-center gap-2">
              <Clock className="h-5 w-5 text-blue-600" />
              10-Minute Wins
            </CardTitle>
            <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full w-fit">
              Do during prep/lunch
            </span>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {quickWins.tenMinute.map((win, index) => (
                <li
                  key={index}
                  className="flex items-start gap-2 text-slate-900"
                >
                  <Zap className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                  <span className="text-sm">{win}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-pink-50 border-purple-300">
          <CardHeader>
            <CardTitle className="text-slate-900 flex items-center gap-2">
              <Clock className="h-5 w-5 text-purple-600" />
              15-Minute Wins
            </CardTitle>
            <span className="text-xs bg-purple-100 text-purple-800 px-2 py-1 rounded-full w-fit">
              Do before/after school
            </span>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {quickWins.fifteenMinute.map((win, index) => (
                <li
                  key={index}
                  className="flex items-start gap-2 text-slate-900"
                >
                  <Zap className="h-4 w-4 text-purple-600 mt-0.5 flex-shrink-0" />
                  <span className="text-sm">{win}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-white/60 backdrop-blur-sm border-slate-200">
        <CardHeader>
          <CardTitle className="text-slate-900">
            🏆 Systems That Save Hours
          </CardTitle>
          <CardDescription className="text-slate-900">
            Set these up once and save time every single day
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-4">
            {systemsThatSave.map((system, index) => (
              <div
                key={index}
                className="p-4 bg-slate-50 rounded-lg border border-slate-200"
              >
                <h4 className="font-semibold text-slate-900 mb-2">
                  {system.title}
                </h4>
                <p className="text-sm text-slate-900">{system.description}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
