'use client'

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Package, ListChecks, ClipboardList } from 'lucide-react'
import { SupplyLists } from './supply-lists'
import { RoomReset } from './room-reset'
import { InventoryTracker } from './inventory-tracker'

interface Profile {
  id: string
  grade_level: string | null
}

export function LogisticsClient({ profile }: { profile: Profile }) {
  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-4xl font-bold text-slate-900">Logistics & Materials</h1>
        <p className="text-slate-600 mt-2 text-lg">
          Supply lists, room organization checklists, and inventory tracking
        </p>
      </div>

      <Tabs defaultValue="supplies" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="supplies">
            <Package className="h-4 w-4 mr-2" />
            Supply Lists
          </TabsTrigger>
          <TabsTrigger value="reset">
            <ListChecks className="h-4 w-4 mr-2" />
            Room Reset
          </TabsTrigger>
          <TabsTrigger value="inventory">
            <ClipboardList className="h-4 w-4 mr-2" />
            Inventory Tracker
          </TabsTrigger>
        </TabsList>

        <TabsContent value="supplies">
          <SupplyLists profile={profile} />
        </TabsContent>

        <TabsContent value="reset">
          <RoomReset profile={profile} />
        </TabsContent>

        <TabsContent value="inventory">
          <InventoryTracker />
        </TabsContent>
      </Tabs>
    </div>
  )
}