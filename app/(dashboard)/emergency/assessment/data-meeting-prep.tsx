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
import { BarChart3, Loader2, Copy } from "lucide-react";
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

interface DataSummary {
  keyFindings: string[];
  concernAreas: string[];
  successAreas: string[];
  nextSteps: string[];
  discussionQuestions: string[];
}

export function DataMeetingPrep({ profile }: { profile: Profile }) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [meetingType, setMeetingType] = useState("");
  const [dataType, setDataType] = useState("");
  const [dataPoints, setDataPoints] = useState("");
  const [context, setContext] = useState("");
  const [summary, setSummary] = useState<DataSummary | null>(null);

  const handleGenerate = async () => {
    if (!meetingType || !dataPoints) {
      toast({
        title: "Missing Information",
        description: "Please fill in meeting type and data points",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    setSummary(null);

    try {
      const response = await fetch("/api/emergency/data-meeting", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          grade_level: profile.grade_level || "Elementary",
          meeting_type: meetingType,
          data_type: dataType,
          data_points: dataPoints,
          context,
        }),
      });

      if (!response.ok) throw new Error("Failed to generate");

      const data = await response.json();
      setSummary(data.summary);

      toast({
        title: "Data Summary Generated!",
        description: "Ready for your data meeting",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate data summary. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (!summary) return;

    let text = `DATA MEETING PREPARATION\n\n`;
    text += `KEY FINDINGS:\n`;
    summary.keyFindings.forEach((f, i) => (text += `${i + 1}. ${f}\n`));
    text += `\nAREAS OF CONCERN:\n`;
    summary.concernAreas.forEach((c, i) => (text += `${i + 1}. ${c}\n`));
    text += `\nSUCCESS AREAS:\n`;
    summary.successAreas.forEach((s, i) => (text += `${i + 1}. ${s}\n`));
    text += `\nNEXT STEPS:\n`;
    summary.nextSteps.forEach((n, i) => (text += `${i + 1}. ${n}\n`));
    text += `\nDISCUSSION QUESTIONS:\n`;
    summary.discussionQuestions.forEach((q, i) => (text += `${i + 1}. ${q}\n`));

    navigator.clipboard.writeText(text);
    toast({
      title: "Copied!",
      description: "Data summary copied to clipboard",
    });
  };

  return (
    <div className="space-y-6">
      <Card className="bg-white/60 backdrop-blur-sm border-orange-300/50">
        <CardHeader>
          <CardTitle className="text-slate-900">Data Meeting Prep</CardTitle>
          <CardDescription className="text-slate-900">
            Analyze data and prepare for PLC, grade level, or admin meetings
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-slate-900">Meeting Type *</Label>
              <Select value={meetingType} onValueChange={setMeetingType}>
                <SelectTrigger aria-label="Data Type" className="bg-white/60 border-orange-300/50 text-slate-900">
                  <SelectValue placeholder="Select meeting type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="plc">PLC Meeting</SelectItem>
                  <SelectItem value="gradelevel">Grade Level Team</SelectItem>
                  <SelectItem value="admin">Admin/Principal</SelectItem>
                  <SelectItem value="parent">Parent Conference</SelectItem>
                  <SelectItem value="iep">IEP Meeting</SelectItem>
                  <SelectItem value="rti">RTI/MTSS Meeting</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-slate-900">Data Type</Label>
              <Select value={dataType} onValueChange={setDataType}>
                <SelectTrigger aria-label="Data Type" className="bg-white/60 border-orange-300/50 text-slate-900">
                  <SelectValue placeholder="Select data type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="assessment">Assessment Scores</SelectItem>
                  <SelectItem value="benchmark">Benchmark Data</SelectItem>
                  <SelectItem value="progress">Progress Monitoring</SelectItem>
                  <SelectItem value="grades">Grade Book Data</SelectItem>
                  <SelectItem value="behavior">Behavior Data</SelectItem>
                  <SelectItem value="attendance">Attendance Data</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-slate-900">Data Points *</Label>
            <Textarea
              value={dataPoints}
              onChange={(e) => setDataPoints(e.target.value)}
              placeholder="Enter your data: scores, percentages, observations, trends. Example: '65% proficient on unit test, down from 78% last time. 5 students below 50%, 3 students at 90%+'"
              rows={5}
              className="bg-white/60 border-orange-300/50 text-slate-900"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-slate-900">
              Additional Context (Optional)
            </Label>
            <Textarea
              value={context}
              onChange={(e) => setContext(e.target.value)}
              placeholder="Any context: absences, new students, curriculum changes, interventions tried..."
              rows={3}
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
                Analyzing Data...
              </>
            ) : (
              <>
                <BarChart3 className="h-4 w-4 mr-2" />
                Analyze Data
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {summary && (
        <div className="space-y-6">
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={copyToClipboard}>
              <Copy className="h-4 w-4 mr-2" />
              Copy All
            </Button>
          </div>

          <Card className="bg-white/60 backdrop-blur-sm border-blue-200">
            <CardHeader>
              <CardTitle className="text-slate-900">📊 Key Findings</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {summary.keyFindings.map((finding, index) => (
                  <li
                    key={index}
                    className="flex items-start gap-2 text-slate-900"
                  >
                    <span className="text-blue-600 font-bold">•</span>
                    {finding}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <div className="grid md:grid-cols-2 gap-6">
            <Card className="bg-white/60 backdrop-blur-sm border-red-200">
              <CardHeader>
                <CardTitle className="text-slate-900">
                  ⚠️ Areas of Concern
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {summary.concernAreas.map((concern, index) => (
                    <li
                      key={index}
                      className="flex items-start gap-2 text-slate-900"
                    >
                      <span className="text-red-600 font-bold">•</span>
                      {concern}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <Card className="bg-white/60 backdrop-blur-sm border-green-200">
              <CardHeader>
                <CardTitle className="text-slate-900">
                  ✅ Success Areas
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {summary.successAreas.map((success, index) => (
                    <li
                      key={index}
                      className="flex items-start gap-2 text-slate-900"
                    >
                      <span className="text-green-600 font-bold">•</span>
                      {success}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>

          <Card className="bg-white/60 backdrop-blur-sm border-purple-200">
            <CardHeader>
              <CardTitle className="text-slate-900">
                📋 Recommended Next Steps
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {summary.nextSteps.map((step, index) => (
                  <li
                    key={index}
                    className="flex items-start gap-3 p-2 bg-purple-50 rounded text-slate-900"
                  >
                    <span className="bg-purple-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold flex-shrink-0">
                      {index + 1}
                    </span>
                    {step}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card className="bg-white/60 backdrop-blur-sm border-yellow-200">
            <CardHeader>
              <CardTitle className="text-slate-900">
                💬 Discussion Questions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {summary.discussionQuestions.map((question, index) => (
                  <li
                    key={index}
                    className="flex items-start gap-2 text-slate-900"
                  >
                    <span className="text-yellow-600 font-bold">?</span>
                    {question}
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
