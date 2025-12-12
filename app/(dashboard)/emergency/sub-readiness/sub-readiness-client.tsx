'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { FileText, Users, Calendar, Download, Plus } from 'lucide-react'
import { ClassSnapshotForm } from './class-snapshot-form'
import { DayAtGlanceForm } from './day-at-glance-form'
import { SubFeedbackView } from './sub-feedback-view'

interface Profile {
  id: string
  grade_level: string | null
  school_name: string | null
}

interface SubPlan {
  id: string
  title: string
  date: string
  created_at: string
}

interface SubReadinessClientProps {
  profile: Profile
  existingPlans: SubPlan[]
}

export function SubReadinessClient({ profile, existingPlans }: SubReadinessClientProps) {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState('snapshot')

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Sub Readiness Tools</h1>
          <p className="text-slate-600 mt-1">
            Everything a substitute needs to know at a glance
          </p>
        </div>
        <Button
          onClick={() => router.push('/emergency')}
          variant="outline"
          className="border-slate-300 bg-white text-slate-900"
        >
          Back to Emergency Tools
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-gradient-to-br from-orange-50 to-rose-50 border-orange-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-slate-900">
              <Users className="h-5 w-5 text-orange-600" />
              Class Snapshot
            </CardTitle>
            <CardDescription>
              One-page overview with student names, allergies, helpers, and key routines
            </CardDescription>
          </CardHeader>
        </Card>

        <Card className="bg-gradient-to-br from-rose-50 to-pink-50 border-rose-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-slate-900">
              <Calendar className="h-5 w-5 text-rose-600" />
              Day at a Glance
            </CardTitle>
            <CardDescription>
              Auto-compiled schedule, procedures, snapshot, and backup lesson
            </CardDescription>
          </CardHeader>
        </Card>

        <Card className="bg-gradient-to-br from-pink-50 to-purple-50 border-pink-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-slate-900">
              <FileText className="h-5 w-5 text-pink-600" />
              Sub Feedback
            </CardTitle>
            <CardDescription>
              Quick form for subs to report behavior, completed work, and issues
            </CardDescription>
          </CardHeader>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="snapshot">Class Snapshot</TabsTrigger>
          <TabsTrigger value="day-glance">Day at a Glance</TabsTrigger>
          <TabsTrigger value="feedback">Sub Feedback</TabsTrigger>
        </TabsList>

        <TabsContent value="snapshot" className="space-y-4">
          <ClassSnapshotForm profile={profile} />
        </TabsContent>

        <TabsContent value="day-glance" className="space-y-4">
          <DayAtGlanceForm profile={profile} />
        </TabsContent>

        <TabsContent value="feedback" className="space-y-4">
          <SubFeedbackView />
        </TabsContent>
      </Tabs>

      {existingPlans.length > 0 && (
        <Card className="bg-white/60 backdrop-blur-sm border-orange-300/50">
          <CardHeader>
            <CardTitle className="text-slate-900">Recent Sub Plans</CardTitle>
            <CardDescription>Previously created sub readiness materials</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {existingPlans.slice(0, 5).map((plan) => (
                <div
                  key={plan.id}
                  className="flex items-center justify-between p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors"
                >
                  <div>
                    <p className="font-medium text-slate-900">{plan.title}</p>
                    <p className="text-sm text-slate-600">
                      {new Date(plan.date).toLocaleDateString()}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => router.push(`/emergency/sub-readiness/${plan.id}`)}
                    className="border-slate-300"
                  >
                    <Download className="h-4 w-4 mr-1" />
                    View
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}