"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import { Target, Sparkles } from "lucide-react";
import { readSSEStream } from "@/lib/ai/stream-client";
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

interface ActivitySuggestion {
  title: string;
  description: string;
  duration: string;
  materials: string;
  alignment: string;
}

export function StandardsFiller({ profile }: { profile: Profile }) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [subject, setSubject] = useState("math");
  const [standard, setStandard] = useState("");
  const [timeAvailable, setTimeAvailable] = useState("30");
  const [constraints, setConstraints] = useState("");
  const [suggestions, setSuggestions] = useState<ActivitySuggestion[]>([]);

  const handleGenerate = async () => {
    if (!standard) {
      toast({
        title: "Missing Information",
        description: "Please enter a standard or skill to cover",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    setSuggestions([]);

    try {
      const response = await fetch("/api/emergency/standards-filler", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          grade_level: profile.grade_level,
          subject,
          standard,
          time_available: parseInt(timeAvailable),
          constraints,
        }),
      });

      if (!response.ok) throw new Error("Failed to generate");

      const text = await readSSEStream(response);
      const data = JSON.parse(text) as { suggestions: ActivitySuggestion[] };
      setSuggestions(data.suggestions);

      toast({
        title: "Activities Generated",
        description: `${data.suggestions.length} activity suggestions ready`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate activity suggestions",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Standards Filler</h2>
        <p className="text-slate-900 mt-1">
          Get quick activity ideas aligned to standards you need to cover
        </p>
      </div>

      <Card className="bg-white/60 backdrop-blur-sm border-blue-300/50 text-slate-900">
        <CardHeader>
          <CardTitle className="text-slate-900">Standard to Cover</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-slate-900">
                Subject *
              </Label>
              <Select value={subject} onValueChange={setSubject}>
                <SelectTrigger aria-label="Subject" className="bg-white/60 border-blue-300/50 text-slate-900">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="math">Math</SelectItem>
                  <SelectItem value="reading">Reading/ELA</SelectItem>
                  <SelectItem value="science">Science</SelectItem>
                  <SelectItem value="social_studies">Social Studies</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-slate-900">
                Time Available (minutes)
              </Label>
              <Input
                type="number"
                value={timeAvailable}
                onChange={(e) => setTimeAvailable(e.target.value)}
                placeholder="30"
                className="bg-white/60 border-blue-300/50 text-slate-900"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-slate-900">
              Standard or Skill *
            </Label>
            <Textarea
              value={standard}
              onChange={(e) => setStandard(e.target.value)}
              placeholder="e.g., 3.NF.1 - Understand fractions as parts of a whole, or 'Students will identify main idea and supporting details'"
              rows={3}
              className="bg-white/60 border-blue-300/50 text-slate-900"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-slate-900">
              Constraints (Optional)
            </Label>
            <Textarea
              value={constraints}
              onChange={(e) => setConstraints(e.target.value)}
              placeholder="No technology, minimal prep, small group only, etc."
              rows={2}
              className="bg-white/60 border-blue-300/50 text-slate-900"
            />
          </div>

          <Button
            onClick={handleGenerate}
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-500 to-sky-500 hover:from-blue-600 hover:to-sky-600 text-white"
          >
            {loading ? (
              <>Generating...</>
            ) : (
              <>
                <Sparkles className="h-4 w-4 mr-2" />
                Generate Activity Ideas
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {suggestions.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-xl font-bold text-slate-900">
            🎯 Activity Suggestions
          </h3>
          {suggestions.map((activity, index) => (
            <Card
              key={index}
              className="bg-white/60 backdrop-blur-sm border-red-300/50 text-slate-900"
            >
              <CardHeader>
                <CardTitle className="text-lg text-slate-900">
                  {activity.title}
                </CardTitle>
                <div className="flex gap-3 mt-2">
                  <span className="px-2 py-1 bg-red-100 text-red-800 text-xs font-semibold rounded">
                    {activity.duration}
                  </span>
                  <span className="px-2 py-1 bg-slate-100 text-slate-800 text-xs font-semibold rounded text-slate-900">
                    {activity.materials}
                  </span>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    Activity:
                  </p>
                  <p className="text-sm text-slate-900 mt-1">
                    {activity.description}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    Standards Alignment:
                  </p>
                  <p className="text-sm text-slate-900 mt-1">
                    {activity.alignment}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
