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
import { Target, Loader2, Copy } from "lucide-react";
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

interface PriorityItem {
  task: string;
  why: string;
  timeNeeded: string;
  quickWin?: string;
  adaptation?: string;
}

interface PriorityPlan {
  mustDo: PriorityItem[];
  shouldDo: PriorityItem[];
  canWait: string[];
}

export function PriorityPlanner({ profile }: { profile: Profile }) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [timeAvailable, setTimeAvailable] = useState("1hour");
  const [subjects, setSubjects] = useState("");
  const [currentSituation, setCurrentSituation] = useState("");
  const [plan, setPlan] = useState<PriorityPlan | null>(null);

  const handleGenerate = async () => {
    if (!subjects || !currentSituation) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    setPlan(null);

    try {
      const response = await fetch("/api/emergency/priority", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          grade_level: profile.grade_level || "Elementary",
          time_available: timeAvailable,
          subjects,
          current_situation: currentSituation,
        }),
      });

      if (!response.ok) throw new Error("Failed to generate");

      const data = await response.json();
      setPlan(data.plan);

      toast({
        title: "Priority Plan Generated!",
        description: "Focus on what matters most",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate priority plan. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (!plan) return;

    let text = `PRIORITY PLAN\n\n`;
    text += `MUST DO (Non-negotiable):\n`;
    plan.mustDo.forEach((item, i) => {
      text += `${i + 1}. ${item.task}\n   Why: ${item.why}\n   Time: ${item.timeNeeded}\n   Quick Win: ${item.quickWin}\n\n`;
    });
    text += `SHOULD DO (Important):\n`;
    plan.shouldDo.forEach((item, i) => {
      text += `${i + 1}. ${item.task}\n   Why: ${item.why}\n   Time: ${item.timeNeeded}\n   Adaptation: ${item.adaptation}\n\n`;
    });
    text += `CAN WAIT:\n`;
    plan.canWait.forEach((item, i) => {
      text += `${i + 1}. ${item}\n`;
    });

    navigator.clipboard.writeText(text);
    toast({
      title: "Copied!",
      description: "Priority plan copied to clipboard",
    });
  };

  return (
    <div className="space-y-6">
      <Card className="bg-white/60 backdrop-blur-sm border-orange-300/50">
        <CardHeader>
          <CardTitle className="text-slate-900">Priority Planner</CardTitle>
          <CardDescription className="text-slate-900">
            When you're behind, focus on what matters most
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-slate-900">Time Available *</Label>
              <Select value={timeAvailable} onValueChange={setTimeAvailable}>
                <SelectTrigger aria-label="Number of Priorities" className="bg-white/60 border-orange-300/50 text-slate-900">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="30min">30 minutes</SelectItem>
                  <SelectItem value="1hour">1 hour</SelectItem>
                  <SelectItem value="2hours">2 hours</SelectItem>
                  <SelectItem value="evening">Full evening</SelectItem>
                  <SelectItem value="weekend">Weekend</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-slate-900">Subjects to Plan *</Label>
              <Input
                value={subjects}
                onChange={(e) => setSubjects(e.target.value)}
                placeholder="e.g., Math, Reading, Science"
                className="bg-white/60 border-orange-300/50 text-slate-900"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-slate-900">Current Situation *</Label>
            <Textarea
              value={currentSituation}
              onChange={(e) => setCurrentSituation(e.target.value)}
              placeholder="Describe what's going on. What are you behind on? What's coming up? What's stressing you?"
              rows={4}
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
                Prioritizing...
              </>
            ) : (
              <>
                <Target className="h-4 w-4 mr-2" />
                Generate Priority Plan
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {plan && (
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
                🔴 MUST DO - Non-Negotiable
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {plan.mustDo.map((item, index) => (
                <div
                  key={index}
                  className="p-4 bg-white rounded-lg border border-red-200"
                >
                  <h4 className="font-semibold text-slate-900">{item.task}</h4>
                  <p className="text-sm text-slate-900 mt-1">
                    <strong>Why critical:</strong> {item.why}
                  </p>
                  <p className="text-sm text-slate-900">
                    <strong>Time needed:</strong> {item.timeNeeded}
                  </p>
                  <p className="text-sm text-green-700">
                    <strong>Quick win:</strong> {item.quickWin}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-yellow-50 to-amber-50 border-yellow-300">
            <CardHeader>
              <CardTitle className="text-slate-900">
                🟡 SHOULD DO - Important
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {plan.shouldDo.map((item, index) => (
                <div
                  key={index}
                  className="p-4 bg-white rounded-lg border border-yellow-200"
                >
                  <h4 className="font-semibold text-slate-900">{item.task}</h4>
                  <p className="text-sm text-slate-900 mt-1">
                    <strong>Why important:</strong> {item.why}
                  </p>
                  <p className="text-sm text-slate-900">
                    <strong>Time needed:</strong> {item.timeNeeded}
                  </p>
                  <p className="text-sm text-blue-700">
                    <strong>If short on time:</strong> {item.adaptation}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-green-50 to-emerald-50 border-green-300">
            <CardHeader>
              <CardTitle className="text-slate-900">
                🟢 CAN WAIT - Postpone These
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {plan.canWait.map((item, index) => (
                  <li
                    key={index}
                    className="text-slate-900 flex items-start gap-2"
                  >
                    <span className="text-green-600">✓</span>
                    {item}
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
