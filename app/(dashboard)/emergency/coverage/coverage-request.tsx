"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import { UserCheck, Loader2, Copy, Download } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Profile {
  grade_level: string | null;
}

interface CoverageRequest {
  summary: string;
  scheduleDetails: string;
  classInfo: string;
  lessonPlans: string;
  specialNotes: string;
  emergencyContact: string;
}

export function CoverageRequest({ profile }: { profile: Profile }) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [coverageType, setCoverageType] = useState("");
  const [date, setDate] = useState("");
  const [timeNeeded, setTimeNeeded] = useState("");
  const [reason, setReason] = useState("");
  const [specialInstructions, setSpecialInstructions] = useState("");
  const [coverage, setCoverage] = useState<CoverageRequest | null>(null);

  const handleGenerate = async () => {
    if (!coverageType || !date || !timeNeeded || !reason) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    setCoverage(null);

    try {
      const response = await fetch("/api/emergency/coverage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          grade_level: profile.grade_level || "Elementary",
          coverage_type: coverageType,
          date,
          time_needed: timeNeeded,
          reason,
          special_instructions: specialInstructions,
        }),
      });

      if (!response.ok) throw new Error("Failed to generate");

      const data = await response.json();
      setCoverage(data.coverage);

      toast({
        title: "Coverage Request Generated!",
        description: "Review and submit to administration",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate coverage request. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (!coverage) return;

    let text = `COVERAGE REQUEST\n\n`;
    text += `SUMMARY:\n${coverage.summary}\n\n`;
    text += `SCHEDULE DETAILS:\n${coverage.scheduleDetails}\n\n`;
    text += `CLASS INFORMATION:\n${coverage.classInfo}\n\n`;
    text += `LESSON PLANS:\n${coverage.lessonPlans}\n\n`;
    text += `SPECIAL NOTES:\n${coverage.specialNotes}\n\n`;
    text += `EMERGENCY CONTACT:\n${coverage.emergencyContact}\n`;

    navigator.clipboard.writeText(text);
    toast({
      title: "Copied!",
      description: "Coverage request copied to clipboard",
    });
  };

  return (
    <div className="space-y-6">
      <Card className="bg-white/60 backdrop-blur-sm border-blue-300/50">
        <CardHeader>
          <CardTitle className="text-slate-900">
            Coverage Request Generator
          </CardTitle>
          <CardDescription className="text-slate-900">
            Create professional coverage requests for meetings, appointments, or
            absences
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-slate-900">Coverage Type *</Label>
              <Select value={coverageType} onValueChange={setCoverageType}>
                <SelectTrigger aria-label="Type" className="bg-white/60 border-blue-300/50 text-slate-900">
<SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="meeting">
                    Meeting/Professional Development
                  </SelectItem>
                  <SelectItem value="appointment">
                    Personal Appointment
                  </SelectItem>
                  <SelectItem value="absence">Full Day Absence</SelectItem>
                  <SelectItem value="emergency">Emergency Coverage</SelectItem>
                  <SelectItem value="duty">Duty Coverage</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-slate-900">Date *</Label>
              <Input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="bg-white/60 border-blue-300/50 text-slate-900"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-slate-900">Time Needed *</Label>
            <Input
              value={timeNeeded}
              onChange={(e) => setTimeNeeded(e.target.value)}
              placeholder="e.g., 9:00 AM - 11:00 AM, Full day, 1:00 PM - end of day"
              className="bg-white/60 border-blue-300/50 text-slate-900"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-slate-900">Reason *</Label>
            <Textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Explain why you need coverage: meeting, appointment, professional development, etc."
              rows={3}
              className="bg-white/60 border-blue-300/50 text-slate-900"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-slate-900">Special Instructions</Label>
            <Textarea
              value={specialInstructions}
              onChange={(e) => setSpecialInstructions(e.target.value)}
              placeholder="Any special notes for the covering teacher: student needs, behavior plans, allergies, routines, etc."
              rows={3}
              className="bg-white/60 border-blue-300/50 text-slate-900"
            />
          </div>

          <Button
            onClick={handleGenerate}
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Generating Request...
              </>
            ) : (
              <>
                <UserCheck className="h-4 w-4 mr-2" />
                Generate Coverage Request
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {coverage && (
        <div className="space-y-6">
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={copyToClipboard}>
              <Copy className="h-4 w-4 mr-2" />
              Copy All
            </Button>
            <Button variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Export PDF
            </Button>
          </div>

          <Card className="bg-white/60 backdrop-blur-sm border-blue-200">
            <CardHeader>
              <CardTitle className="text-slate-900">
                📋 Request Summary
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-900 whitespace-pre-wrap">
                {coverage.summary}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-white/60 backdrop-blur-sm border-purple-200">
            <CardHeader>
              <CardTitle className="text-slate-900">
                📅 Schedule Details
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-900 whitespace-pre-wrap">
                {coverage.scheduleDetails}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-white/60 backdrop-blur-sm border-green-200">
            <CardHeader>
              <CardTitle className="text-slate-900">
                👥 Class Information
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-900 whitespace-pre-wrap">
                {coverage.classInfo}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-white/60 backdrop-blur-sm border-yellow-200">
            <CardHeader>
              <CardTitle className="text-slate-900">📚 Lesson Plans</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-900 whitespace-pre-wrap">
                {coverage.lessonPlans}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-white/60 backdrop-blur-sm border-orange-200">
            <CardHeader>
              <CardTitle className="text-slate-900">📝 Special Notes</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-900 whitespace-pre-wrap">
                {coverage.specialNotes}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-white/60 backdrop-blur-sm border-red-200">
            <CardHeader>
              <CardTitle className="text-slate-900">
                📞 Emergency Contact
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-900 whitespace-pre-wrap">
                {coverage.emergencyContact}
              </p>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
