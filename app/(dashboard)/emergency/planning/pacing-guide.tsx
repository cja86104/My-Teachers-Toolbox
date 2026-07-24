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
import { useToast } from "@/components/ui/use-toast";
import { Calendar, Loader2, Copy } from "lucide-react";
import { readSSEStream } from "@/lib/ai/stream-client";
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

interface WeekPlan {
  week: string;
  topics: string[];
  timeAllocation: string;
  standards: string[];
  assessments: string[];
}

interface PacingGuide {
  weeklyBreakdown: WeekPlan[];
  catchUpTime: string;
  adjustmentTips: string;
}

export function PacingGuide({ profile }: { profile: Profile }) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [subject, setSubject] = useState("");
  const [timePeriod, setTimePeriod] = useState("quarter");
  const [customTimePeriod, setCustomTimePeriod] = useState("");
  const [currentUnit, setCurrentUnit] = useState("");
  const [guide, setGuide] = useState<PacingGuide | null>(null);

  const handleGenerate = async () => {
    if (!subject || !currentUnit) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    if (timePeriod === "custom" && !customTimePeriod.trim()) {
      toast({
        title: "Missing Information",
        description: "Please specify your custom time period",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    setGuide(null);

    // Determine the actual time period to send
    const actualTimePeriod = timePeriod === "custom" ? customTimePeriod.trim() : timePeriod;

    try {
      const response = await fetch("/api/emergency/pacing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          grade_level: profile.grade_level || "Elementary",
          subject,
          time_period: actualTimePeriod,
          current_unit: currentUnit,
        }),
      });

      if (!response.ok) throw new Error("Failed to generate");

      const text = await readSSEStream(response);
      const data = JSON.parse(text) as { guide: PacingGuide; curriculum_used: boolean };
      setGuide(data.guide);

      toast({
        title: "Pacing Guide Generated!",
        description: "Your curriculum pacing guide is ready",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate pacing guide. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (!guide) return;

    let text = `PACING GUIDE - ${subject.toUpperCase()}\n\n`;
    guide.weeklyBreakdown.forEach((week) => {
      text += `${week.week}\n`;
      text += `Topics: ${week.topics.join(", ")}\n`;
      text += `Time: ${week.timeAllocation}\n`;
      text += `Standards: ${week.standards.join(", ")}\n`;
      text += `Assessments: ${week.assessments.join(", ")}\n\n`;
    });
    text += `CATCH-UP TIME:\n${guide.catchUpTime}\n\n`;
    text += `ADJUSTMENT TIPS:\n${guide.adjustmentTips}\n`;

    navigator.clipboard.writeText(text);
    toast({
      title: "Copied!",
      description: "Pacing guide copied to clipboard",
    });
  };

  return (
    <div className="space-y-6">
      <Card className="bg-white/60 backdrop-blur-sm border-blue-300/50">
        <CardHeader>
          <CardTitle className="text-slate-900">
            Pacing Guide Generator
          </CardTitle>
          <CardDescription className="text-slate-900">
            Create realistic curriculum pacing guides
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-slate-900">Subject *</Label>
              <Input
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g., Math, Reading, Science"
                className="bg-white/60 border-blue-300/50 text-slate-900"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-slate-900">Time Period *</Label>
              <Select value={timePeriod} onValueChange={setTimePeriod}>
                <SelectTrigger aria-label="Time Period" className="bg-white/60 border-blue-300/50 text-slate-900">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="month">1 Month</SelectItem>
                  <SelectItem value="quarter">Quarter (9 weeks)</SelectItem>
                  <SelectItem value="semester">Semester</SelectItem>
                  <SelectItem value="year">Full Year</SelectItem>
                  <SelectItem value="custom">Custom...</SelectItem>
                </SelectContent>
              </Select>
              {timePeriod === "custom" && (
                <Input
                  value={customTimePeriod}
                  onChange={(e) => setCustomTimePeriod(e.target.value)}
                  placeholder="e.g., 3 weeks, 10 days, 6 weeks"
                  className="bg-white/60 border-blue-300/50 text-slate-900 mt-2"
                />
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-slate-900">Current Unit/Topic *</Label>
            <Input
              value={currentUnit}
              onChange={(e) => setCurrentUnit(e.target.value)}
              placeholder="e.g., Fractions and Decimals, Ecosystems, Revolutionary War"
              className="bg-white/60 border-blue-300/50 text-slate-900"
            />
          </div>

          <Button
            onClick={handleGenerate}
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-500 to-sky-500 hover:from-blue-600 hover:to-sky-600 text-white"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Generating Guide...
              </>
            ) : (
              <>
                <Calendar className="h-4 w-4 mr-2" />
                Generate Pacing Guide
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {guide && (
        <div className="space-y-6">
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={copyToClipboard}>
              <Copy className="h-4 w-4 mr-2" />
              Copy All
            </Button>
          </div>

          <div className="grid gap-4">
            {guide.weeklyBreakdown.map((week, index) => (
              <Card
                key={index}
                className="bg-white/60 backdrop-blur-sm border-blue-200"
              >
                <CardHeader>
                  <CardTitle className="text-slate-900">{week.week}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <h4 className="font-semibold text-slate-900 text-sm">
                      Topics:
                    </h4>
                    <ul className="list-disc list-inside text-slate-900">
                      {week.topics.map((topic, i) => (
                        <li key={i}>{topic}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-semibold text-slate-900 text-sm">
                      Time Allocation:
                    </h4>
                    <p className="text-slate-900">{week.timeAllocation}</p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-slate-900 text-sm">
                      Standards:
                    </h4>
                    <p className="text-slate-900">
                      {week.standards.join(", ")}
                    </p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-slate-900 text-sm">
                      Assessments:
                    </h4>
                    <p className="text-slate-900">
                      {week.assessments.join(", ")}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card className="bg-white/60 backdrop-blur-sm border-green-200">
            <CardHeader>
              <CardTitle className="text-slate-900">
                ⏰ Built-in Catch-Up Time
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-900 whitespace-pre-wrap">
                {guide.catchUpTime}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-white/60 backdrop-blur-sm border-yellow-200">
            <CardHeader>
              <CardTitle className="text-slate-900">
                💡 Adjustment Tips
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-900 whitespace-pre-wrap">
                {guide.adjustmentTips}
              </p>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
