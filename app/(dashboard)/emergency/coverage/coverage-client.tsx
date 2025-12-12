'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Users, CloudRain, Calendar } from 'lucide-react'
import { CoverageOrganizer } from './coverage-organizer'
import { IndoorRecessBank } from './indoor-recess-bank'
import { ScheduleBoard } from './schedule-board'

interface Profile {
  id: string
  grade_level: string | null
  school_name: string | null
}

interface CoverageClientProps {
  profile: Profile
}

export function CoverageClient({ profile }: CoverageClientProps) {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState('coverage')

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Coverage & Schedule</h1>
          <p className="text-slate-600 mt-1">
            Last-minute coverage, indoor recess ideas, and schedule changes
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
        <Card className="bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-slate-900">
              <Users className="h-5 w-5 text-blue-600" />
              Coverage Organizer
            </CardTitle>
            <CardDescription>
              Track who is covering which class, room, or duty when schedules change
            </CardDescription>
          </CardHeader>
        </Card>

        <Card className="bg-gradient-to-br from-cyan-50 to-teal-50 border-cyan-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-slate-900">
              <CloudRain className="h-5 w-5 text-cyan-600" />
              Indoor Recess Bank
            </CardTitle>
            <CardDescription>
              Activities organized by noise level, materials needed, and time
            </CardDescription>
          </CardHeader>
        </Card>

        <Card className="bg-gradient-to-br from-teal-50 to-green-50 border-teal-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-slate-900">
              <Calendar className="h-5 w-5 text-teal-600" />
              Schedule Board
            </CardTitle>
            <CardDescription>
              Quick view of specials, assemblies, and testing schedule changes
            </CardDescription>
          </CardHeader>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="coverage">Coverage Organizer</TabsTrigger>
          <TabsTrigger value="recess">Indoor Recess</TabsTrigger>
          <TabsTrigger value="schedule">Schedule Board</TabsTrigger>
        </TabsList>

        <TabsContent value="coverage" className="space-y-4">
          <CoverageOrganizer profile={profile} />
        </TabsContent>

        <TabsContent value="recess" className="space-y-4">
          <IndoorRecessBank profile={profile} />
        </TabsContent>

        <TabsContent value="schedule" className="space-y-4">
          <ScheduleBoard profile={profile} />
        </TabsContent>
      </Tabs>
    </div>
  )
}