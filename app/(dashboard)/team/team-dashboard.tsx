"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users, UserCheck, Bell, TrendingUp } from "lucide-react";

interface Profile {
  id: string;
  grade_level: string | null;
  school_name: string | null;
  full_name: string | null;
}

export function TeamDashboard({ profile }: { profile: Profile }) {
  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-4xl font-bold text-slate-900">Teams</h1>
        <p className="text-slate-900 mt-2 text-lg">
          Collaborate with your grade team and student support teams
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Link href="/team/grade">
          <Card className="bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-200 hover:shadow-xl transition-all cursor-pointer h-full">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="p-3 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500">
                  <Users className="h-8 w-8 text-slate-900" />
                </div>
              </div>
              <CardTitle className="text-2xl text-slate-900 mt-4">
                Grade Team
              </CardTitle>
              <CardDescription className="text-slate-900" className="text-base">
                Share lesson plans, activities, templates, and pacing guides
                with your grade-level team
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <p className="text-sm font-medium text-slate-900">Features:</p>
                <ul className="space-y-1">
                  <li className="text-sm text-slate-900 flex items-center gap-2">
                    <div className="h-1.5 w-1.5 rounded-full bg-blue-400" />
                    Share and discover teaching resources
                  </li>
                  <li className="text-sm text-slate-900 flex items-center gap-2">
                    <div className="h-1.5 w-1.5 rounded-full bg-blue-400" />
                    Comment and collaborate on plans
                  </li>
                  <li className="text-sm text-slate-900 flex items-center gap-2">
                    <div className="h-1.5 w-1.5 rounded-full bg-blue-400" />
                    Track version history
                  </li>
                  <li className="text-sm text-slate-900 flex items-center gap-2">
                    <div className="h-1.5 w-1.5 rounded-full bg-blue-400" />
                    Quick copy to your planner
                  </li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href="/team/students">
          <Card className="bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200 hover:shadow-xl transition-all cursor-pointer h-full">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="p-3 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500">
                  <UserCheck className="h-8 w-8 text-slate-900" />
                </div>
              </div>
              <CardTitle className="text-2xl text-slate-900 mt-4">
                Student Team
              </CardTitle>
              <CardDescription className="text-slate-900" className="text-base">
                Collaborate with co-teachers and specialists on shared students
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <p className="text-sm font-medium text-slate-900">Features:</p>
                <ul className="space-y-1">
                  <li className="text-sm text-slate-900 flex items-center gap-2">
                    <div className="h-1.5 w-1.5 rounded-full bg-purple-400" />
                    Student dashboards with all info
                  </li>
                  <li className="text-sm text-slate-900 flex items-center gap-2">
                    <div className="h-1.5 w-1.5 rounded-full bg-purple-400" />
                    Track IEP goals and progress
                  </li>
                  <li className="text-sm text-slate-900 flex items-center gap-2">
                    <div className="h-1.5 w-1.5 rounded-full bg-purple-400" />
                    Communication logs
                  </li>
                  <li className="text-sm text-slate-900 flex items-center gap-2">
                    <div className="h-1.5 w-1.5 rounded-full bg-purple-400" />
                    Action items and assignments
                  </li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="bg-white/60 backdrop-blur-sm border-slate-200 text-slate-900">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-slate-900">
              <Bell className="h-5 w-5" />
              Recent Notifications
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-slate-900">No new notifications</p>
          </CardContent>
        </Card>

        <Card className="bg-white/60 backdrop-blur-sm border-slate-200 text-slate-900">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-slate-900">
              <TrendingUp className="h-5 w-5" />
              Team Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-slate-900">No recent activity</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
