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
import { ClipboardList, Loader2, Copy, Download } from "lucide-react";
import { readSSEStream, parseStreamedJSON } from "@/lib/ai/stream-client";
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

interface BehaviorPlan {
  targetBehavior: string;
  replacement: string;
  triggers: string;
  strategies: string[];
  rewards: string;
  consequences: string;
  dataTracking: string;
}

export function BehaviorPlans({ profile }: { profile: Profile }) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [studentName, setStudentName] = useState("");
  const [behavior, setBehavior] = useState("");
  const [context, setContext] = useState("");
  const [plan, setPlan] = useState<BehaviorPlan | null>(null);

  const handleGenerate = async () => {
    if (!studentName || !behavior || !context) {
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
      const response = await fetch("/api/emergency/behavior-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          grade_level: profile.grade_level || "Elementary",
          student_name: studentName,
          behavior,
          context,
        }),
      });

      if (!response.ok) throw new Error("Failed to generate");

      const text = await readSSEStream(response);
      const plan = parseStreamedJSON<BehaviorPlan>(text);
      setPlan(plan);

      toast({
        title: "Behavior Plan Generated!",
        description: "Review and customize for your student",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate behavior plan. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (!plan) return;

    let text = `BEHAVIOR INTERVENTION PLAN - ${studentName}\n\n`;
    text += `TARGET BEHAVIOR:\n${plan.targetBehavior}\n\n`;
    text += `REPLACEMENT BEHAVIOR:\n${plan.replacement}\n\n`;
    text += `TRIGGERS/ANTECEDENTS:\n${plan.triggers}\n\n`;
    text += `TEACHING STRATEGIES:\n`;
    plan.strategies.forEach((s, i) => {
      text += `${i + 1}. ${s}\n`;
    });
    text += `\nREINFORCEMENT PLAN:\n${plan.rewards}\n\n`;
    text += `CONSEQUENCE PLAN:\n${plan.consequences}\n\n`;
    text += `DATA TRACKING:\n${plan.dataTracking}\n`;

    navigator.clipboard.writeText(text);
    toast({
      title: "Copied!",
      description: "Behavior plan copied to clipboard",
    });
  };

  return (
    <div className="space-y-6">
      <Card className="bg-white/60 backdrop-blur-sm border-blue-300/50">
        <CardHeader>
          <CardTitle className="text-slate-900">
            Behavior Intervention Plan Generator
          </CardTitle>
          <CardDescription className="text-slate-900">
            Create targeted behavior intervention plans for individual students
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-slate-900">Student Name *</Label>
              <Input
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="Student's first name"
                className="bg-white/60 border-blue-300/50 text-slate-900"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-slate-900">Behavior Concern *</Label>
              <Select value={behavior} onValueChange={setBehavior}>
                <SelectTrigger aria-label="Behavior Type" className="bg-white/60 border-blue-300/50 text-slate-900">
                  <SelectValue placeholder="Select behavior" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="talking">Excessive Talking</SelectItem>
                  <SelectItem value="disruption">Class Disruption</SelectItem>
                  <SelectItem value="noncompliance">Non-Compliance</SelectItem>
                  <SelectItem value="aggression">
                    Physical Aggression
                  </SelectItem>
                  <SelectItem value="offtask">Off-Task Behavior</SelectItem>
                  <SelectItem value="outofarea">Out of Seat/Area</SelectItem>
                  <SelectItem value="defiance">Defiance</SelectItem>
                  <SelectItem value="attention">Attention-Seeking</SelectItem>
                  <SelectItem value="avoidance">Work Avoidance</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-slate-900">Context & Details *</Label>
            <Textarea
              value={context}
              onChange={(e) => setContext(e.target.value)}
              placeholder="Describe when/where the behavior happens, what triggers it, how often it occurs, what you've already tried..."
              rows={5}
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
                Generating Plan...
              </>
            ) : (
              <>
                <ClipboardList className="h-4 w-4 mr-2" />
                Generate Behavior Plan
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
            <Button variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Export PDF
            </Button>
          </div>

          <Card className="bg-white/60 backdrop-blur-sm border-red-200">
            <CardHeader>
              <CardTitle className="text-slate-900">
                🎯 Target Behavior
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-900 whitespace-pre-wrap">
                {plan.targetBehavior}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-white/60 backdrop-blur-sm border-green-200">
            <CardHeader>
              <CardTitle className="text-slate-900">
                ✅ Replacement Behavior
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-900 whitespace-pre-wrap">
                {plan.replacement}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-white/60 backdrop-blur-sm border-yellow-200">
            <CardHeader>
              <CardTitle className="text-slate-900">
                ⚡ Triggers & Antecedents
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-900 whitespace-pre-wrap">
                {plan.triggers}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-white/60 backdrop-blur-sm border-blue-200">
            <CardHeader>
              <CardTitle className="text-slate-900">
                📚 Teaching Strategies
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {plan.strategies.map((strategy, index) => (
                  <li
                    key={index}
                    className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg"
                  >
                    <span className="bg-blue-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold flex-shrink-0">
                      {index + 1}
                    </span>
                    <span className="text-slate-900">{strategy}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <div className="grid md:grid-cols-2 gap-6">
            <Card className="bg-white/60 backdrop-blur-sm border-blue-200">
              <CardHeader>
                <CardTitle className="text-slate-900">
                  🏆 Reinforcement Plan
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-900 whitespace-pre-wrap">
                  {plan.rewards}
                </p>
              </CardContent>
            </Card>

            <Card className="bg-white/60 backdrop-blur-sm border-blue-200">
              <CardHeader>
                <CardTitle className="text-slate-900">
                  ⚖️ Consequence Plan
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-900 whitespace-pre-wrap">
                  {plan.consequences}
                </p>
              </CardContent>
            </Card>
          </div>

          <Card className="bg-white/60 backdrop-blur-sm border-slate-200">
            <CardHeader>
              <CardTitle className="text-slate-900">
                📊 Data Tracking Method
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-900 whitespace-pre-wrap">
                {plan.dataTracking}
              </p>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
