"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import {
  FileDown,
  Flame,
  Lock,
  Heart as HeartPulse,
  AlertCircle,
} from "lucide-react";

interface Profile {
  id: string;
  grade_level: string | null;
}

export function EmergencyProcedures({ profile }: { profile: Profile }) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const [fireProcedure, setFireProcedure] = useState(
    "1. Stop, drop, and roll if on fire\n2. Line up at door quietly\n3. Walk to designated meeting spot on field\n4. Stay with class, take attendance\n5. Wait for all-clear from administration",
  );
  const [lockdownProcedure, setLockdownProcedure] = useState(
    "1. Lock classroom door immediately\n2. Turn off lights\n3. Move students away from doors/windows\n4. Silence all phones and devices\n5. Remain quiet until all-clear announcement",
  );
  const [medicalEmergency, setMedicalEmergency] = useState(
    "1. Call office immediately (ext 100)\n2. Do NOT move injured student\n3. Send reliable student for help if phone unavailable\n4. Keep other students calm and away from scene\n5. Follow nurse/admin instructions",
  );
  const [allergyReaction, setAllergyReaction] = useState(
    "1. Call 911 and office immediately\n2. Use student's EpiPen if available (outer thigh)\n3. Have student lie down, elevate feet\n4. Monitor breathing and consciousness\n5. Second dose may be given after 5-10 minutes",
  );

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/emergency/procedures", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          grade_level: profile.grade_level,
          fire: fireProcedure,
          lockdown: lockdownProcedure,
          medical: medicalEmergency,
          allergy: allergyReaction,
        }),
      });

      if (!response.ok) throw new Error("Failed to generate");

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `emergency-procedures-${new Date().toISOString().split("T")[0]}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast({
        title: "Success!",
        description: "Emergency procedures cards generated and downloaded",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate procedures",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">
          Emergency Procedures
        </h2>
        <p className="text-slate-900 mt-1">
          Quick-reference cards for critical situations
        </p>
      </div>

      <div className="bg-gradient-to-r from-red-50 to-orange-50 border-l-4 border-red-500 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-red-600 mt-0.5" />
          <div>
            <h3 className="font-semibold text-red-900">Print and Post</h3>
            <p className="text-sm text-red-800 mt-1">
              Print these cards and keep copies by your desk, near the door, and
              in your sub folder. Make sure substitutes and support staff can
              find them quickly.
            </p>
          </div>
        </div>
      </div>

      <Card className="bg-white/60 backdrop-blur-sm border-red-300/50 text-slate-900">
        <CardHeader>
          <CardTitle className="text-slate-900 flex items-center gap-2">
            <Flame className="h-5 w-5 text-red-600" />
            Fire Emergency
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <Label className="text-slate-900" className="text-slate-900">
            Fire Drill / Fire Emergency Procedure
          </Label>
          <Textarea
            value={fireProcedure}
            onChange={(e) => setFireProcedure(e.target.value)}
            rows={6}
            className="bg-white/60 border-red-300/50 font-mono text-sm text-slate-900"
          />
        </CardContent>
      </Card>

      <Card className="bg-white/60 backdrop-blur-sm border-orange-300/50 text-slate-900">
        <CardHeader>
          <CardTitle className="text-slate-900 flex items-center gap-2">
            <Lock className="h-5 w-5 text-orange-600" />
            Lockdown Emergency
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <Label className="text-slate-900" className="text-slate-900">
            Lockdown Procedure
          </Label>
          <Textarea
            value={lockdownProcedure}
            onChange={(e) => setLockdownProcedure(e.target.value)}
            rows={6}
            className="bg-white/60 border-orange-300/50 font-mono text-sm text-slate-900"
          />
        </CardContent>
      </Card>

      <Card className="bg-white/60 backdrop-blur-sm border-pink-300/50 text-slate-900">
        <CardHeader>
          <CardTitle className="text-slate-900 flex items-center gap-2">
            <HeartPulse className="h-5 w-5 text-pink-600" />
            Medical Emergency
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <Label className="text-slate-900" className="text-slate-900">
            Medical Emergency Procedure
          </Label>
          <Textarea
            value={medicalEmergency}
            onChange={(e) => setMedicalEmergency(e.target.value)}
            rows={6}
            className="bg-white/60 border-pink-300/50 font-mono text-sm text-slate-900"
          />
        </CardContent>
      </Card>

      <Card className="bg-white/60 backdrop-blur-sm border-purple-300/50 text-slate-900">
        <CardHeader>
          <CardTitle className="text-slate-900 flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-purple-600" />
            Allergic Reaction
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <Label className="text-slate-900" className="text-slate-900">
            Severe Allergic Reaction Procedure
          </Label>
          <Textarea
            value={allergyReaction}
            onChange={(e) => setAllergyReaction(e.target.value)}
            rows={6}
            className="bg-white/60 border-purple-300/50 font-mono text-sm text-slate-900"
          />
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button
          onClick={handleGenerate}
          disabled={loading}
          className="bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 text-slate-900"
        >
          {loading ? (
            <>Generating...</>
          ) : (
            <>
              <FileDown className="h-4 w-4 mr-2" />
              Generate Printable Cards
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
