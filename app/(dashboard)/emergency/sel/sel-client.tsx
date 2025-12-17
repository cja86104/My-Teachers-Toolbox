'use client'

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Heart, Wind, FileText } from 'lucide-react'
import { CheckInTools } from './check-in-tools'
import { CalmingStrategies } from './calming-strategies'
import { ReferralTemplates } from './referral-templates'

interface Profile {
  id: string
  grade_level: string | null
}

export function SELClient({ profile }: { profile: Profile }) {
  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-4xl font-bold text-slate-900">SEL & Student Support</h1>
        <p className="text-slate-600 mt-2 text-lg">
          Tools for emotional check-ins, calming strategies, and student referrals
        </p>
      </div>

      <Tabs defaultValue="checkin" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="checkin">
            <Heart className="h-4 w-4 mr-2" />
            Check-In Tools
          </TabsTrigger>
          <TabsTrigger value="calming">
            <Wind className="h-4 w-4 mr-2" />
            Calming Strategies
          </TabsTrigger>
          <TabsTrigger value="referral">
            <FileText className="h-4 w-4 mr-2" />
            Referral Templates
          </TabsTrigger>
        </TabsList>

        <TabsContent value="checkin">
          <CheckInTools profile={profile} />
        </TabsContent>

        <TabsContent value="calming">
          <CalmingStrategies profile={profile} />
        </TabsContent>

        <TabsContent value="referral">
          <ReferralTemplates profile={profile} />
        </TabsContent>
      </Tabs>
    </div>
  )
}