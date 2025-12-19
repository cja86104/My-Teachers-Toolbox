"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Package, ListChecks, Archive } from "lucide-react";
import { SupplyLists } from "./supply-lists";
import { RoomReset } from "./room-reset";
import { InventoryTracker } from "./inventory-tracker";

interface Profile {
  id: string;
  grade_level: string | null;
}

export function LogisticsClient({ profile }: { profile: Profile }) {
  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-4xl font-bold text-slate-900">
          Logistics & Materials
        </h1>
        <p className="text-slate-900 mt-2 text-lg">
          Manage supplies, room setup, and classroom inventory
        </p>
      </div>

      <Tabs defaultValue="supplies" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="supplies" className="text-slate-900">
            <Package className="h-4 w-4 mr-2" />
            Supply Lists
          </TabsTrigger>
          <TabsTrigger value="roomreset" className="text-slate-900">
            <ListChecks className="h-4 w-4 mr-2" />
            Room Reset
          </TabsTrigger>
          <TabsTrigger value="inventory" className="text-slate-900">
            <Archive className="h-4 w-4 mr-2" />
            Inventory Tracker
          </TabsTrigger>
        </TabsList>

        <TabsContent value="supplies">
          <SupplyLists profile={profile} />
        </TabsContent>

        <TabsContent value="roomreset">
          <RoomReset profile={profile} />
        </TabsContent>

        <TabsContent value="inventory">
          <InventoryTracker profile={profile} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
