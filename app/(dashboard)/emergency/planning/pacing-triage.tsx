"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import { Sparkles, AlertCircle } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Profile {
  id: string;
  grade_level: string | null;
}

export function PacingTriage({ profile }: { profile: Profile }) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [subject, setSubject] = useState("math");
  const [unit, setUnit] = useState("");
  const [daysRemaining, setDaysRemaining] = useState("");
  const [currentLesson, setCurrentLesson] = useState("");
  const [lessonsLeft, setLessonsLeft] = useState("");
  const [challenges, setChallenges] = useState("");
  const [suggestions, setSuggestions] = useState("");

  const handleGenerate = async () => {
    if (!unit || !daysRemaining || !lessonsLeft) {
      toast({
        title: "Missing Information",
        description: "Please fill in unit, days remaining, and lessons left",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    setSuggestions("");

    try {
      const response = await fetch("/api/emergency/pacing-triage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          grade_level: profile.grade_level,
          subject,
          unit,
          days_remaining: parseInt(daysRemaining),
          current_lesson: currentLesson,
          lessons_left: parseInt(lessonsLeft),
          challenges,
        }),
      });

      if (!response.ok) throw new Error("Failed to generate");

      const data = await response.json();
      setSuggestions(data.suggestions);

      toast({
        title: "Pacing Plan Generated",
        description: "Review the suggestions below",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate pacing suggestions",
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
          Pacing Guide Triage
        </h2>
        <p className="text-slate-900 mt-1">
          Get AI suggestions on what to prioritize, combine, or cut
        </p>
      </div>

      <div className="bg-gradient-to-r from-amber-50 to-orange-50 border-l-4 border-amber-500 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-amber-600 mt-0.5" />
          <div>
            <h3 className="font-semibold text-amber-900">When to Use This</h3>
            <p className="text-sm text-amber-800 mt-1">
              Use when you're behind on pacing and need to decide what to cut,
              condense, or combine to catch up before assessments or the end of
              the unit.
            </p>
          </div>
        </div>
      </div>

      <Card className="bg-white/60 backdrop-blur-sm border-purple-300/50 text-slate-900">
        <CardHeader>
          <CardTitle className="text-slate-900">Current Situation</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-slate-900" className="text-slate-900">
                Subject *
              </Label>
              <Select value={subject} onValueChange={setSubject}>
                <SelectTrigger className="bg-white/60 border-purple-300/50 text-slate-900">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="math">Math</SelectItem>
                  <SelectItem value="reading">Reading/ELA</SelectItem>
                  <SelectItem value="science">Science</SelectItem>
                  <SelectItem value="social_studies">Social Studies</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-slate-900" className="text-slate-900">
                Unit/Topic *
              </Label>
              <Input
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="e.g., Fractions, Westward Expansion"
                className="bg-white/60 border-purple-300/50 text-slate-900"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label className="text-slate-900" className="text-slate-900">
                Days Until Assessment *
              </Label>
              <Input
                type="number"
                value={daysRemaining}
                onChange={(e) => setDaysRemaining(e.target.value)}
                placeholder="5"
                className="bg-white/60 border-purple-300/50 text-slate-900"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-slate-900" className="text-slate-900">
                Current Lesson
              </Label>
              <Input
                value={currentLesson}
                onChange={(e) => setCurrentLesson(e.target.value)}
                placeholder="Lesson 7"
                className="bg-white/60 border-purple-300/50 text-slate-900"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-slate-900" className="text-slate-900">
                Lessons Left to Cover *
              </Label>
              <Input
                type="number"
                value={lessonsLeft}
                onChange={(e) => setLessonsLeft(e.target.value)}
                placeholder="8"
                className="bg-white/60 border-purple-300/50 text-slate-900"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-slate-900" className="text-slate-900">
              Specific Challenges (Optional)
            </Label>
            <Textarea
              value={challenges}
              onChange={(e) => setChallenges(e.target.value)}
              placeholder="Students struggling with word problems, lost 2 days to assembly, need extra practice on..."
              rows={3}
              className="bg-white/60 border-purple-300/50 text-slate-900"
            />
          </div>

          <Button
            onClick={handleGenerate}
            disabled={loading}
            className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-slate-900"
          >
            {loading ? (
              <>Generating...</>
            ) : (
              <>
                <Sparkles className="h-4 w-4 mr-2" />
                Generate Pacing Plan
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {suggestions && (
        <Card className="bg-white/60 backdrop-blur-sm border-pink-300/50 text-slate-900">
          <CardHeader>
            <CardTitle className="text-slate-900">
              📋 Pacing Recommendations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="prose prose-slate max-w-none">
              <div className="whitespace-pre-line text-slate-900">
                {suggestions}
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
