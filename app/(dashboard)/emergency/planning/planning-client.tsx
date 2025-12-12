'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ListChecks, Package, Target } from 'lucide-react'
import { PacingTriage } from './pacing-triage'
import { SubBundleGenerator } from './sub-bundle-generator'
import { StandardsFiller } from './standards-filler'

interface Profile {
  id: string
  grade_level: string | null
  school_name: string | null
}

interface PlanningClientProps {
  profile: Profile
}

export function PlanningClient({ profile }: PlanningClientProps) {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState('pacing')

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Planning Triage</h1>
          <p className="text-slate-600 mt-1">
            Prioritize pacing, generate sub plans, and fill standards gaps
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
        <Card className="bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-slate-900">
              <ListChecks className="h-5 w-5 text-purple-600" />
              Pacing Guide Triage
            </CardTitle>
            <CardDescription>
              Identify what to cut, combine, or condense when behind schedule
            </CardDescription>
          </CardHeader>
        </Card>

        <Card className="bg-gradient-to-br from-pink-50 to-rose-50 border-pink-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-slate-900">
              <Package className="h-5 w-5 text-pink-600" />
              Sub Bundle Generator
            </CardTitle>
            <CardDescription>
              One-day sub plan with activities, schedules, and instructions
            </CardDescription>
          </CardHeader>
        </Card>

        <Card className="bg-gradient-to-br from-rose-50 to-red-50 border-rose-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-slate-900">
              <Target className="h-5 w-5 text-rose-600" />
              Standards Filler
            </CardTitle>
            <CardDescription>
              Quick activity suggestions mapped to standards you need to cover
            </CardDescription>
          </CardHeader>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="pacing">Pacing Triage</TabsTrigger>
          <TabsTrigger value="sub-bundle">Sub Bundle</TabsTrigger>
          <TabsTrigger value="standards">Standards Filler</TabsTrigger>
        </TabsList>

        <TabsContent value="pacing" className="space-y-4">
          <PacingTriage profile={profile} />
        </TabsContent>

        <TabsContent value="sub-bundle" className="space-y-4">
          <SubBundleGenerator profile={profile} />
        </TabsContent>

        <TabsContent value="standards" className="space-y-4">
          <StandardsFiller profile={profile} />
        </TabsContent>
      </Tabs>
    </div>
  )
}