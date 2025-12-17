'use client'

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Mail, Briefcase, Languages } from 'lucide-react'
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
        <p className="text-slate-600 mt-2 text-lg">
          Templates, conference prep, and translation tools for effective parent partnerships
        </p>
      </div>

      <Tabs defaultValue="email" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="email">
            <Mail className="h-4 w-4 mr-2" />
            Email Templates
          </TabsTrigger>
          <TabsTrigger value="conference">
            <Briefcase className="h-4 w-4 mr-2" />
            Conference Kit
          </TabsTrigger>
          <TabsTrigger value="translate">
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
          <TranslationHelper />
        </TabsContent>
      </Tabs>
    </div>
  )
}