"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertTriangle, FileText, Heart } from "lucide-react";
import { IncidentLogForm } from "./incident-log-form";
import { EmergencyProcedures } from "./emergency-procedures";
import { AllergyCards } from "./allergy-cards";

interface Profile {
  id: string;
  grade_level: string | null;
  school_name: string | null;
}

interface SafetyClientProps {
  profile: Profile;
}

export function SafetyClient({ profile }: SafetyClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("incident");

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">
            Student Safety & Medical
          </h1>
          <p className="text-slate-900 mt-1">
            Incident logging, emergency procedures, and medical information
          </p>
        </div>
        <Button
          onClick={() => router.push("/emergency")}
          variant="outline"
          className="border-slate-300 bg-white text-slate-900 text-slate-900"
        >
          Back to Emergency Tools
        </Button>
      </div>

      <div className="bg-gradient-to-r from-red-50 to-orange-50 border-l-4 border-red-500 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 text-red-600 mt-0.5" />
          <div>
            <h3 className="font-semibold text-red-900">
              Critical Safety Tools
            </h3>
            <p className="text-sm text-red-800 mt-1">
              Log incidents immediately with timestamps. Keep emergency
              procedures and allergy info accessible at all times.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-gradient-to-br from-red-50 to-orange-50 border-red-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-slate-900">
              <FileText className="h-5 w-5 text-red-600" />
              Incident Log
            </CardTitle>
            <CardDescription
              className="text-slate-900"
              className="text-slate-900"
            >
              Document injuries, nurse visits, and behavior incidents with
              timestamps
            </CardDescription>
          </CardHeader>
        </Card>

        <Card className="bg-gradient-to-br from-orange-50 to-amber-50 border-orange-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-slate-900">
              <AlertTriangle className="h-5 w-5 text-orange-600" />
              Emergency Procedures
            </CardTitle>
            <CardDescription
              className="text-slate-900"
              className="text-slate-900"
            >
              Quick-reference cards for fire, lockdown, medical emergencies
            </CardDescription>
          </CardHeader>
        </Card>

        <Card className="bg-gradient-to-br from-amber-50 to-yellow-50 border-amber-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-slate-900">
              <Heart className="h-5 w-5 text-amber-600" />
              Allergy/Medical Cards
            </CardTitle>
            <CardDescription
              className="text-slate-900"
              className="text-slate-900"
            >
              Critical student medical info at a glance for any adult
            </CardDescription>
          </CardHeader>
        </Card>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="space-y-4"
      >
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="incident">Incident Log</TabsTrigger>
          <TabsTrigger value="procedures">Emergency Procedures</TabsTrigger>
          <TabsTrigger value="allergy">Allergy Cards</TabsTrigger>
        </TabsList>

        <TabsContent value="incident" className="space-y-4">
          <IncidentLogForm profile={profile} />
        </TabsContent>

        <TabsContent value="procedures" className="space-y-4">
          <EmergencyProcedures profile={profile} />
        </TabsContent>

        <TabsContent value="allergy" className="space-y-4">
          <AllergyCards profile={profile} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
