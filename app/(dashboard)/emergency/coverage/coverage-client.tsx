"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { UserCheck, Calendar, ClipboardList } from "lucide-react";
import { CoverageRequest } from "./coverage-request";

interface Profile {
  id: string;
  grade_level: string | null;
}

export function CoverageClient({ profile }: { profile: Profile }) {
  const scheduleTemplate = [
    { time: "8:00 - 8:30", subject: "Morning Meeting / SEL" },
    { time: "8:30 - 9:30", subject: "ELA Block 1" },
    { time: "9:30 - 10:15", subject: "ELA Block 2" },
    { time: "10:15 - 10:30", subject: "Snack / Brain Break" },
    { time: "10:30 - 11:30", subject: "Math" },
    { time: "11:30 - 12:00", subject: "Lunch" },
    { time: "12:00 - 12:30", subject: "Recess" },
    { time: "12:30 - 1:15", subject: "Science / Social Studies" },
    { time: "1:15 - 2:00", subject: "Specials (Art/Music/PE)" },
    { time: "2:00 - 2:30", subject: "Independent Reading / Centers" },
    { time: "2:30 - 2:45", subject: "Pack Up / Dismissal" },
  ];

  const dutySchedule = [
    {
      day: "Monday",
      duty: "Morning Bus Duty",
      time: "7:45 - 8:00 AM",
      location: "Front entrance",
    },
    {
      day: "Tuesday",
      duty: "Lunch Duty",
      time: "11:30 AM - 12:00 PM",
      location: "Cafeteria",
    },
    {
      day: "Wednesday",
      duty: "Recess Duty",
      time: "12:00 - 12:30 PM",
      location: "Playground",
    },
    { day: "Thursday", duty: "No Duty", time: "-", location: "-" },
    {
      day: "Friday",
      duty: "Dismissal Duty",
      time: "2:30 - 2:45 PM",
      location: "Car line",
    },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-4xl font-bold text-slate-900">
          Coverage & Schedule
        </h1>
        <p className="text-slate-900 mt-2 text-lg">
          Request coverage and manage scheduling needs
        </p>
      </div>

      <Tabs defaultValue="request" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="request" className="text-slate-900">
            <UserCheck className="h-4 w-4 mr-2" />
            Coverage Request
          </TabsTrigger>
          <TabsTrigger value="schedule" className="text-slate-900">
            <Calendar className="h-4 w-4 mr-2" />
            My Schedule
          </TabsTrigger>
          <TabsTrigger value="duties" className="text-slate-900">
            <ClipboardList className="h-4 w-4 mr-2" />
            Duty Schedule
          </TabsTrigger>
        </TabsList>

        <TabsContent value="request">
          <CoverageRequest profile={profile} />
        </TabsContent>

        <TabsContent value="schedule">
          <div className="space-y-6">
            <Card className="bg-white/60 backdrop-blur-sm border-blue-300/50">
              <CardHeader>
                <CardTitle className="text-slate-900">
                  Daily Schedule Template
                </CardTitle>
                <CardDescription className="text-slate-900">
                  Your typical daily schedule (customize as needed)
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {scheduleTemplate.map((item, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-4 p-3 bg-slate-50 rounded-lg border border-slate-200"
                    >
                      <span className="font-mono text-sm text-slate-900 w-32">
                        {item.time}
                      </span>
                      <span className="text-slate-900 font-medium">
                        {item.subject}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="duties">
          <div className="space-y-6">
            <Card className="bg-white/60 backdrop-blur-sm border-green-300/50">
              <CardHeader>
                <CardTitle className="text-slate-900">
                  Weekly Duty Schedule
                </CardTitle>
                <CardDescription className="text-slate-900">
                  Your assigned duties for the week
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-slate-200">
                        <th className="text-left p-3 text-slate-900 font-semibold">
                          Day
                        </th>
                        <th className="text-left p-3 text-slate-900 font-semibold">
                          Duty
                        </th>
                        <th className="text-left p-3 text-slate-900 font-semibold">
                          Time
                        </th>
                        <th className="text-left p-3 text-slate-900 font-semibold">
                          Location
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {dutySchedule.map((duty, index) => (
                        <tr key={index} className="border-b border-slate-100">
                          <td className="p-3 text-slate-900 font-medium">
                            {duty.day}
                          </td>
                          <td className="p-3 text-slate-900">{duty.duty}</td>
                          <td className="p-3 text-slate-900">{duty.time}</td>
                          <td className="p-3 text-slate-900">
                            {duty.location}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-yellow-50 border-yellow-300">
              <CardContent className="pt-6">
                <p className="text-slate-900">
                  <strong>Note:</strong> If you need to swap a duty, contact the
                  office or use the Coverage Request form above to find a
                  replacement.
                </p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
