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
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import { RotateCcw, Loader2, Copy } from "lucide-react";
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

interface ResetStrategies {
  immediate: string[];
  thisWeek: string[];
  longTerm: string[];
}

export function ResetToolkit({ profile }: { profile: Profile }) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [issue, setIssue] = useState("");
  const [description, setDescription] = useState("");
  const [strategies, setStrategies] = useState<ResetStrategies | null>(null);

  const handleGenerate = async () => {
    if (!issue || !description) {
      toast({
        title: "Missing Information",
        description: "Please select an issue and describe the situation",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    setStrategies(null);

    try {
      const response = await fetch("/api/emergency/reset-toolkit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          grade_level: profile.grade_level || "Elementary",
          issue,
          description,
        }),
      });

      if (!response.ok) throw new Error("Failed to generate");

      const data = await response.json();
      setStrategies(data.strategies);

      toast({
        title: "Reset Strategies Generated!",
        description: "Action plan ready to implement",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate strategies. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (!strategies) return;

    let text = `CLASSROOM RESET PLAN\n\n`;
    text += `IMMEDIATE - Do This NOW:\n`;
    strategies.immediate.forEach((item, i) => {
      text += `${i + 1}. ${item}\n`;
    });
    text += `\nTHIS WEEK:\n`;
    strategies.thisWeek.forEach((item, i) => {
      text += `${i + 1}. ${item}\n`;
    });
    text += `\nLONG-TERM CHANGES:\n`;
    strategies.longTerm.forEach((item, i) => {
      text += `${i + 1}. ${item}\n`;
    });

    navigator.clipboard.writeText(text);
    toast({ title: "Copied!", description: "Reset plan copied to clipboard" });
  };

  return (
    <div className="space-y-6">
      <Card className="bg-white/60 backdrop-blur-sm border-orange-300/50">
        <CardHeader>
          <CardTitle className="text-slate-900">
            Classroom Reset Toolkit
          </CardTitle>
          <CardDescription className="text-slate-900">
            Get actionable strategies when things aren't working
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label className="text-slate-900">What's Not Working? *</Label>
            <Select value={issue} onValueChange={setIssue}>
              <SelectTrigger aria-label="Reset Type" className="bg-white/60 border-orange-300/50 text-slate-900">
                <SelectValue placeholder="Select the issue" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="behavior">Overall Behavior</SelectItem>
                <SelectItem value="transitions">Transitions</SelectItem>
                <SelectItem value="attention">Attention/Focus</SelectItem>
                <SelectItem value="respect">Respect/Tone</SelectItem>
                <SelectItem value="routines">Routines Not Working</SelectItem>
                <SelectItem value="engagement">Low Engagement</SelectItem>
                <SelectItem value="noise">Noise Level</SelectItem>
                <SelectItem value="work">Work Completion</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label className="text-slate-900">Describe the Situation *</Label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What's happening? When does it occur? How long has this been going on? What have you already tried?"
              rows={5}
              className="bg-white/60 border-orange-300/50 text-slate-900"
            />
          </div>

          <Button
            onClick={handleGenerate}
            disabled={loading}
            className="w-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Generating Strategies...
              </>
            ) : (
              <>
                <RotateCcw className="h-4 w-4 mr-2" />
                Generate Reset Plan
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {strategies && (
        <div className="space-y-6">
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={copyToClipboard}>
              <Copy className="h-4 w-4 mr-2" />
              Copy All
            </Button>
          </div>

          <Card className="bg-gradient-to-r from-red-50 to-orange-50 border-red-300">
            <CardHeader>
              <CardTitle className="text-slate-900">
                🚨 IMMEDIATE - Do This NOW
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {strategies.immediate.map((item, index) => (
                  <li
                    key={index}
                    className="flex items-start gap-3 p-3 bg-white rounded-lg border border-red-200"
                  >
                    <span className="bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold flex-shrink-0">
                      {index + 1}
                    </span>
                    <span className="text-slate-900">{item}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-orange-50 to-yellow-50 border-orange-300">
            <CardHeader>
              <CardTitle className="text-slate-900">📅 THIS WEEK</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {strategies.thisWeek.map((item, index) => (
                  <li
                    key={index}
                    className="flex items-start gap-3 p-3 bg-white rounded-lg border border-orange-200"
                  >
                    <span className="bg-orange-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold flex-shrink-0">
                      {index + 1}
                    </span>
                    <span className="text-slate-900">{item}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-green-50 to-emerald-50 border-green-300">
            <CardHeader>
              <CardTitle className="text-slate-900">
                🎯 LONG-TERM CHANGES
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {strategies.longTerm.map((item, index) => (
                  <li
                    key={index}
                    className="flex items-start gap-3 p-3 bg-white rounded-lg border border-green-200"
                  >
                    <span className="bg-green-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold flex-shrink-0">
                      {index + 1}
                    </span>
                    <span className="text-slate-900">{item}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
