'use client'

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { FileCheck, Hash, BarChart3 } from 'lucide-react'
import { RubricGenerator } from './rubric-generator'
import { GradeEntry } from './grade-entry'
import { DataMeetingPrep } from './data-meeting-prep'

interface Profile {
  id: string
  grade_level: string | null
}

export function AssessmentClient({ profile }: { profile: Profile }) {
  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-4xl font-bold text-slate-900">Assessment Crunch</h1>
        <p className="text-slate-600 mt-2 text-lg">
          Quick tools for grading, rubrics, and data analysis when you're pressed for time
        </p>
      </div>

      <Tabs defaultValue="rubric" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="rubric">
            <FileCheck className="h-4 w-4 mr-2" />
            Rubric Generator
          </TabsTrigger>
          <TabsTrigger value="grades">
            <Hash className="h-4 w-4 mr-2" />
            Grade Entry
          </TabsTrigger>
          <TabsTrigger value="data">
            <BarChart3 className="h-4 w-4 mr-2" />
            Data Meeting Prep
          </TabsTrigger>
        </TabsList>

        <TabsContent value="rubric">
          <RubricGenerator profile={profile} />
        </TabsContent>

        <TabsContent value="grades">
          <GradeEntry />
        </TabsContent>

        <TabsContent value="data">
          <DataMeetingPrep profile={profile} />
        </TabsContent>
      </Tabs>
    </div>
  )
}