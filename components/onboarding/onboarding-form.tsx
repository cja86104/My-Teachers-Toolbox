"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";

interface OnboardingFormProps {
  profile: {
    id: string;
    full_name: string | null;
    grade_level: string | null;
    school_name: string | null;
    district_name: string | null;
    state: string | null;
  } | null;
}

export function OnboardingForm({ profile }: OnboardingFormProps) {
  const [fullName, setFullName] = useState(profile?.full_name || "");
  const [gradeLevel, setGradeLevel] = useState(profile?.grade_level || "");
  const [schoolName, setSchoolName] = useState(profile?.school_name || "");
  const [districtName, setDistrictName] = useState(
    profile?.district_name || "",
  );
  const [state, setState] = useState(profile?.state || "");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();
  const supabase = createClient();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Detailed validation with specific messages
    const missing: string[] = [];
    if (!fullName.trim()) missing.push("Full Name");
    if (!gradeLevel) missing.push("Grade Level");
    if (!schoolName.trim()) missing.push("School Name");
    if (!state.trim()) missing.push("State");

    if (missing.length > 0) {
      toast({
        title: "Missing Required Fields",
        description: `Please fill out: ${missing.join(", ")}`,
        variant: "destructive",
      });
      return;
    }

    if (!profile?.id) {
      toast({
        title: "Error",
        description:
          "Profile ID is missing. Please try logging out and back in.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await supabase
        .from("profiles")
        .update({
          full_name: fullName.trim(),
          grade_level: gradeLevel,
          school_name: schoolName.trim(),
          district_name: districtName.trim() || null,
          state: state.trim(),
          onboarding_completed: true,
          updated_at: new Date().toISOString(),
        })
        .eq("id", profile.id)
        .select();

      if (error) {
        console.error("Supabase error:", error);
        toast({
          title: "Error",
          description: error.message || "Failed to update profile",
          variant: "destructive",
        });
        return;
      }

      toast({
        title: "Success!",
        description: "Your classroom is ready. Welcome!",
      });

      setTimeout(() => {
        router.refresh();
        router.push("/dashboard");
      }, 500);
    } catch (error) {
      console.error("Unexpected error:", error);
      toast({
        title: "Error",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 bg-gradient-to-br from-slate-900/60 to-slate-900/40 p-6 rounded-lg border border-orange-500/30 backdrop-blur-sm"
    >
      <div className="space-y-2">
        <Label
          className="text-slate-900"
          htmlFor="fullName"
          className="text-orange-100"
        >
          Full Name *
        </Label>
        <Input
          id="fullName"
          type="text"
          placeholder="Jane Smith"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          disabled={loading}
          className="bg-slate-950/50 border-orange-500/20 text-orange-50 placeholder:text-orange-200/40 text-slate-900"
        />
      </div>

      <div className="space-y-2">
        <Label
          className="text-slate-900"
          htmlFor="gradeLevel"
          className="text-orange-100"
        >
          Grade Level *
        </Label>
        <Select
          value={gradeLevel}
          onValueChange={setGradeLevel}
          disabled={loading}
        >
          <SelectTrigger className="bg-slate-950/50 border-orange-500/20 text-orange-50 text-slate-900">
            <SelectValue placeholder="Select grade level" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="K">Kindergarten</SelectItem>
            <SelectItem value="1">1st Grade</SelectItem>
            <SelectItem value="2">2nd Grade</SelectItem>
            <SelectItem value="3">3rd Grade</SelectItem>
            <SelectItem value="4">4th Grade</SelectItem>
            <SelectItem value="5">5th Grade</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label
          className="text-slate-900"
          htmlFor="schoolName"
          className="text-orange-100"
        >
          School Name *
        </Label>
        <Input
          id="schoolName"
          type="text"
          placeholder="Pine Elementary School"
          value={schoolName}
          onChange={(e) => setSchoolName(e.target.value)}
          disabled={loading}
          className="bg-slate-950/50 border-orange-500/20 text-orange-50 placeholder:text-orange-200/40 text-slate-900"
        />
      </div>

      <div className="space-y-2">
        <Label
          className="text-slate-900"
          htmlFor="districtName"
          className="text-orange-100"
        >
          School District
        </Label>
        <Input
          id="districtName"
          type="text"
          placeholder="Winchester Public Schools"
          value={districtName}
          onChange={(e) => setDistrictName(e.target.value)}
          disabled={loading}
          className="bg-slate-950/50 border-orange-500/20 text-orange-50 placeholder:text-orange-200/40 text-slate-900"
        />
      </div>

      <div className="space-y-2">
        <Label
          className="text-slate-900"
          htmlFor="state"
          className="text-orange-100"
        >
          State *
        </Label>
        <Input
          id="state"
          type="text"
          placeholder="Virginia"
          value={state}
          onChange={(e) => setState(e.target.value)}
          disabled={loading}
          className="bg-slate-950/50 border-orange-500/20 text-orange-50 placeholder:text-orange-200/40 text-slate-900"
        />
      </div>

      <Button
        type="submit"
        className="w-full bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-slate-900"
        disabled={loading}
      >
        {loading ? "Setting up your classroom..." : "Complete Setup"}
      </Button>
    </form>
  );
}
