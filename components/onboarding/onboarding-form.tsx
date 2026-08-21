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
import { PAID_TIER } from "@/lib/stripe/plan";

interface OnboardingFormProps {
  profile: {
    id: string;
    full_name: string | null;
    grade_level: string | null;
    school_name: string | null;
    district_name: string | null;
    state: string | null;
    subscription_status?: string | null;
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
      // Only provision a trial if the user doesn't already have an active or
      // trialing subscription — prevents overwriting a paid plan on re-runs.
      const existingStatus = profile.subscription_status;
      const needsTrial =
        !existingStatus ||
        existingStatus === 'free' ||
        existingStatus === null;

      const trialFields = needsTrial
        ? {
            subscription_status: 'trialing',
            subscription_tier: PAID_TIER,
            trial_ends_at: new Date(
              Date.now() + 14 * 24 * 60 * 60 * 1000
            ).toISOString(),
          }
        : {};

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
          ...trialFields,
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
      className="space-y-4 bg-white/90 backdrop-blur-sm p-6 rounded-lg border border-blue-300/50 shadow-lg"
    >
      <div className="space-y-2">
        <Label htmlFor="fullName" className="text-slate-700 font-medium">
          Full Name *
        </Label>
        <Input
          id="fullName"
          type="text"
          placeholder="Jane Smith"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          disabled={loading}
          className="bg-white border-blue-300/50 text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-blue-500"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="gradeLevel" className="text-slate-700 font-medium">
          Grade Level *
        </Label>
        <Select
          value={gradeLevel}
          onValueChange={setGradeLevel}
          disabled={loading}
        >
          <SelectTrigger aria-label="Grade Level" className="bg-white border-blue-300/50 text-slate-900 focus:border-blue-500 focus:ring-blue-500">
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
        <Label htmlFor="schoolName" className="text-slate-700 font-medium">
          School Name *
        </Label>
        <Input
          id="schoolName"
          type="text"
          placeholder="Pine Elementary School"
          value={schoolName}
          onChange={(e) => setSchoolName(e.target.value)}
          disabled={loading}
          className="bg-white border-blue-300/50 text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-blue-500"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="districtName" className="text-slate-700 font-medium">
          School District
        </Label>
        <Input
          id="districtName"
          type="text"
          placeholder="Winchester Public Schools"
          value={districtName}
          onChange={(e) => setDistrictName(e.target.value)}
          disabled={loading}
          className="bg-white border-blue-300/50 text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-blue-500"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="state" className="text-slate-700 font-medium">
          State *
        </Label>
        <Select
          value={state}
          onValueChange={setState}
          disabled={loading}
        >
          <SelectTrigger aria-label="State" className="bg-white border-blue-300/50 text-slate-900 focus:border-blue-500 focus:ring-blue-500">
            <SelectValue placeholder="Select your state" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Alabama">Alabama</SelectItem>
            <SelectItem value="Alaska">Alaska</SelectItem>
            <SelectItem value="Arizona">Arizona</SelectItem>
            <SelectItem value="Arkansas">Arkansas</SelectItem>
            <SelectItem value="California">California</SelectItem>
            <SelectItem value="Colorado">Colorado</SelectItem>
            <SelectItem value="Connecticut">Connecticut</SelectItem>
            <SelectItem value="Delaware">Delaware</SelectItem>
            <SelectItem value="Florida">Florida</SelectItem>
            <SelectItem value="Georgia">Georgia</SelectItem>
            <SelectItem value="Hawaii">Hawaii</SelectItem>
            <SelectItem value="Idaho">Idaho</SelectItem>
            <SelectItem value="Illinois">Illinois</SelectItem>
            <SelectItem value="Indiana">Indiana</SelectItem>
            <SelectItem value="Iowa">Iowa</SelectItem>
            <SelectItem value="Kansas">Kansas</SelectItem>
            <SelectItem value="Kentucky">Kentucky</SelectItem>
            <SelectItem value="Louisiana">Louisiana</SelectItem>
            <SelectItem value="Maine">Maine</SelectItem>
            <SelectItem value="Maryland">Maryland</SelectItem>
            <SelectItem value="Massachusetts">Massachusetts</SelectItem>
            <SelectItem value="Michigan">Michigan</SelectItem>
            <SelectItem value="Minnesota">Minnesota</SelectItem>
            <SelectItem value="Mississippi">Mississippi</SelectItem>
            <SelectItem value="Missouri">Missouri</SelectItem>
            <SelectItem value="Montana">Montana</SelectItem>
            <SelectItem value="Nebraska">Nebraska</SelectItem>
            <SelectItem value="Nevada">Nevada</SelectItem>
            <SelectItem value="New Hampshire">New Hampshire</SelectItem>
            <SelectItem value="New Jersey">New Jersey</SelectItem>
            <SelectItem value="New Mexico">New Mexico</SelectItem>
            <SelectItem value="New York">New York</SelectItem>
            <SelectItem value="North Carolina">North Carolina</SelectItem>
            <SelectItem value="North Dakota">North Dakota</SelectItem>
            <SelectItem value="Ohio">Ohio</SelectItem>
            <SelectItem value="Oklahoma">Oklahoma</SelectItem>
            <SelectItem value="Oregon">Oregon</SelectItem>
            <SelectItem value="Pennsylvania">Pennsylvania</SelectItem>
            <SelectItem value="Rhode Island">Rhode Island</SelectItem>
            <SelectItem value="South Carolina">South Carolina</SelectItem>
            <SelectItem value="South Dakota">South Dakota</SelectItem>
            <SelectItem value="Tennessee">Tennessee</SelectItem>
            <SelectItem value="Texas">Texas</SelectItem>
            <SelectItem value="Utah">Utah</SelectItem>
            <SelectItem value="Vermont">Vermont</SelectItem>
            <SelectItem value="Virginia">Virginia</SelectItem>
            <SelectItem value="Washington">Washington</SelectItem>
            <SelectItem value="West Virginia">West Virginia</SelectItem>
            <SelectItem value="Wisconsin">Wisconsin</SelectItem>
            <SelectItem value="Wyoming">Wyoming</SelectItem>
            <SelectItem value="District of Columbia">District of Columbia</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Button
        type="submit"
        className="w-full bg-gradient-to-r from-blue-500 to-sky-500 hover:from-blue-600 hover:to-sky-600 text-white font-medium"
        disabled={loading}
      >
        {loading ? "Setting up your classroom..." : "Complete Setup"}
      </Button>
    </form>
  );
}
