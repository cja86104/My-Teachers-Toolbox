'use client'



import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

import { Grid3X3, Calculator, BarChart3 } from 'lucide-react'

import { RubricGenerator } from './rubric-generator'

import { GradeCalculator } from './grade-calculator'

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

        <p className="text-slate-900 mt-2 text-lg">

          Quick grading tools and data meeting preparation

        </p>

      </div>



      <Tabs defaultValue="rubric" className="space-y-6">

        <TabsList className="grid w-full grid-cols-3 bg-white/60 backdrop-blur-sm border border-slate-200/50 p-1 rounded-lg">

          <TabsTrigger value="rubric" className="text-slate-700 data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-sm">

            <Grid3X3 className="h-4 w-4 mr-2" />

            Rubric Generator

          </TabsTrigger>

          <TabsTrigger value="calculator" className="text-slate-700 data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-sm">

            <Calculator className="h-4 w-4 mr-2" />

            Grade Calculator

          </TabsTrigger>

          <TabsTrigger value="datameeting" className="text-slate-700 data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-sm">

            <BarChart3 className="h-4 w-4 mr-2" />

            Data Meeting Prep

          </TabsTrigger>

        </TabsList>



        <TabsContent value="rubric">

          <RubricGenerator profile={profile} />

        </TabsContent>



        <TabsContent value="calculator">

          <GradeCalculator profile={profile} />

        </TabsContent>



        <TabsContent value="datameeting">

          <DataMeetingPrep profile={profile} />

        </TabsContent>

      </Tabs>

    </div>

  )

}