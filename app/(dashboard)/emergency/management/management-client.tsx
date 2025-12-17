'use client'

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { RotateCcw, FileText, Users } from 'lucide-react'
import { ResetToolkit } from './reset-toolkit'
import { BehaviorPlans } from './behavior-plans'
import { ContactTracker } from './contact-tracker'

interface Profile {
  id: string
  grade_level: string | null
}

export function ManagementClient({ profile }: { profile: Profile }) {
  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-4xl font-bold text-slate-900">Classroom Management</h1>
        <p className="text-slate-600 mt-2 text-lg">
          Tools to reset behavior, create plans, and track parent contact
        </p>
      </div>

      <Tabs defaultValue="reset" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="reset">
            <RotateCcw className="h-4 w-4 mr-2" />
            Reset Toolkit
          </TabsTrigger>
          <TabsTrigger value="behavior">
            <FileText className="h-4 w-4 mr-2" />
            Behavior Plans
          </TabsTrigger>
          <TabsTrigger value="contact">
            <Users className="h-4 w-4 mr-2" />
            Contact Tracker
          </TabsTrigger>
        </TabsList>

        <TabsContent value="reset">
          <ResetToolkit profile={profile} />
        </TabsContent>

        <TabsContent value="behavior">
          <BehaviorPlans profile={profile} />
        </TabsContent>

        <TabsContent value="contact">
          <ContactTracker />
        </TabsContent>
      </Tabs>
    </div>
  )
}