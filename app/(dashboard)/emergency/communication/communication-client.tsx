'use client'



import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

import { Mail, Users, Languages } from 'lucide-react'

import { EmailTemplates } from './email-templates'

import { ConferenceKit } from './conference-kit'

import { TranslationHelper } from './translation-helper'



interface Profile {

  id: string

  grade_level: string | null

}



export function CommunicationClient({ profile }: { profile: Profile }) {

  return (

    <div className="space-y-6 max-w-7xl mx-auto">

      <div>

        <h1 className="text-4xl font-bold text-slate-900">Parent Communication</h1>

        <p className="text-slate-900 mt-2 text-lg">

          Professional emails, conference prep, and translation tools

        </p>

      </div>



      <Tabs defaultValue="email" className="space-y-6">

        <TabsList className="grid w-full grid-cols-3 bg-white/60 backdrop-blur-sm border border-slate-200/50 p-1 rounded-lg">

          <TabsTrigger value="email" className="text-slate-700 data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-sm">

            <Mail className="h-4 w-4 mr-2" />

            Email Generator

          </TabsTrigger>

          <TabsTrigger value="conference" className="text-slate-700 data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-sm">

            <Users className="h-4 w-4 mr-2" />

            Conference Kit

          </TabsTrigger>

          <TabsTrigger value="translate" className="text-slate-700 data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-sm">

            <Languages className="h-4 w-4 mr-2" />

            Translation Helper

          </TabsTrigger>

        </TabsList>



        <TabsContent value="email">

          <EmailTemplates profile={profile} />

        </TabsContent>



        <TabsContent value="conference">

          <ConferenceKit profile={profile} />

        </TabsContent>



        <TabsContent value="translate">

          <TranslationHelper profile={profile} />

        </TabsContent>

      </Tabs>

    </div>

  )

}