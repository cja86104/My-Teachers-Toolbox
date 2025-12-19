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

    if (!fullName || !gradeLevel || !schoolName || !state) {
      toast({
        title: "Missing Information",
        description: "Please fill out all required fields.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase
        .from("profiles")
        .update({
          full_name: fullName,
          grade_level: gradeLevel,
          school_name: schoolName,
          district_name: districtName,
          state: state,
          onboarding_completed: true,
          updated_at: new Date().toISOString(),
        })
        .eq("id", profile?.id);

      if (error) {
        console.error("Supabase error:", error);
        toast({
          title: "Error",
          description: error.message,
          variant: "destructive",
        });
        return;
      }

      toast({
        title: "Success!",
        description: "Your classroom is ready. Welcome!",
      });

      // Force refresh and redirect
      router.refresh();
      router.push("/dashboard");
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
      className="space-y-4 bg-card p-6 rounded-lg border"
    >
      <div className="space-y-2">
        <Label className="text-slate-900" htmlFor="fullName">
          Full Name *
        </Label>
        <Input
          id="fullName"
          type="text"
          placeholder="Jane Smith"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          required
          disabled={loading}
        />
      </div>

      <div className="space-y-2">
        <Label className="text-slate-900" htmlFor="gradeLevel">
          Grade Level *
        </Label>
        <Select
          value={gradeLevel}
          onValueChange={setGradeLevel}
          required
          disabled={loading}
        >
          <SelectTrigger>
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
        <Label className="text-slate-900" htmlFor="schoolName">
          School Name *
        </Label>
        <Input
          id="schoolName"
          type="text"
          placeholder="Pine Elementary School"
          value={schoolName}
          onChange={(e) => setSchoolName(e.target.value)}
          required
          disabled={loading}
        />
      </div>

      <div className="space-y-2">
        <Label className="text-slate-900" htmlFor="districtName">
          School District
        </Label>
        <Input
          id="districtName"
          type="text"
          placeholder="Winchester Public Schools"
          value={districtName}
          onChange={(e) => setDistrictName(e.target.value)}
          disabled={loading}
        />
      </div>

      <div className="space-y-2">
        <Label className="text-slate-900" htmlFor="state">
          State *
        </Label>
        <Input
          id="state"
          type="text"
          placeholder="Virginia"
          value={state}
          onChange={(e) => setState(e.target.value)}
          required
          disabled={loading}
        />
      </div>

      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? "Setting up your classroom..." : "Complete Setup"}
      </Button>
    </form>
  );
}
