'use client'



import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

import { RotateCcw, ClipboardList, Phone } from 'lucide-react'

import { ResetToolkit } from './reset-toolkit'

import { BehaviorPlans } from './behavior-plans'

import { ParentContactTracker } from './parent-contact-tracker'



interface Profile {

  id: string

  grade_level: string | null

}



export function ManagementClient({ profile }: { profile: Profile }) {

  return (

    <div className="space-y-6 max-w-7xl mx-auto">

      <div>

        <h1 className="text-4xl font-bold text-slate-900">Classroom Management</h1>

        <p className="text-slate-900 mt-2 text-lg">

          Reset your classroom and manage student behavior

        </p>

      </div>



      <Tabs defaultValue="reset" className="space-y-6">

        <TabsList className="grid w-full grid-cols-3 bg-white/60 backdrop-blur-sm border border-slate-200/50 p-1 rounded-lg">

          <TabsTrigger value="reset" className="text-slate-700 data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-sm">

            <RotateCcw className="h-4 w-4 mr-2" />

            Reset Toolkit

          </TabsTrigger>

          <TabsTrigger value="behavior" className="text-slate-700 data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-sm">

            <ClipboardList className="h-4 w-4 mr-2" />

            Behavior Plans

          </TabsTrigger>

          <TabsTrigger value="contacts" className="text-slate-700 data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-sm">

            <Phone className="h-4 w-4 mr-2" />

            Parent Contacts

          </TabsTrigger>

        </TabsList>



        <TabsContent value="reset">

          <ResetToolkit profile={profile} />

        </TabsContent>



        <TabsContent value="behavior">

          <BehaviorPlans profile={profile} />

        </TabsContent>



        <TabsContent value="contacts">

          <ParentContactTracker profile={profile} />

        </TabsContent>

      </Tabs>

    </div>

  )

}