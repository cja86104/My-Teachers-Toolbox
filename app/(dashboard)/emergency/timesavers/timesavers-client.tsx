'use client'



import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

import { Bell, Zap, Trophy } from 'lucide-react'

import { AutomatedReminders } from './automated-reminders'

import { BatchTasks } from './batch-tasks'

import { QuickWins } from './quick-wins'



interface Profile {

  id: string

  grade_level: string | null

}



export function TimesaversClient({ profile }: { profile: Profile }) {

  return (

    <div className="space-y-6 max-w-7xl mx-auto">

      <div>

        <h1 className="text-4xl font-bold text-slate-900">Time Savers</h1>

        <p className="text-slate-900 mt-2 text-lg">

          Automated reminders, batch task generators, and quick win strategies

        </p>

      </div>



      <Tabs defaultValue="reminders" className="space-y-6">

        <TabsList className="grid w-full grid-cols-3 bg-white/60 backdrop-blur-sm border border-slate-200/50 p-1 rounded-lg">

          <TabsTrigger value="reminders" className="text-slate-700 data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-sm">

            <Bell className="h-4 w-4 mr-2" />

            Auto Reminders

          </TabsTrigger>

          <TabsTrigger value="batch" className="text-slate-700 data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-sm">

            <Zap className="h-4 w-4 mr-2" />

            Batch Tasks

          </TabsTrigger>

          <TabsTrigger value="quickwins" className="text-slate-700 data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-sm">

            <Trophy className="h-4 w-4 mr-2" />

            Quick Wins

          </TabsTrigger>

        </TabsList>



        <TabsContent value="reminders">

          <AutomatedReminders profile={profile} />

        </TabsContent>



        <TabsContent value="batch">

          <BatchTasks profile={profile} />

        </TabsContent>



        <TabsContent value="quickwins">

          <QuickWins profile={profile} />

        </TabsContent>

      </Tabs>

    </div>

  )

}