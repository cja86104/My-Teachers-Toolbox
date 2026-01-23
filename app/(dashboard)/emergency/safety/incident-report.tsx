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
import { AlertTriangle, Loader2, Copy, Download } from "lucide-react";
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

interface IncidentReport {
  summary: string;
  detailedDescription: string;
  studentsInvolved: string;
  immediateActions: string;
  followUpRequired: string;
  parentNotification: string;
}

export function IncidentReport({ profile }: { profile: Profile }) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [incidentType, setIncidentType] = useState("");
  const [studentNames, setStudentNames] = useState("");
  const [description, setDescription] = useState("");
  const [severity, setSeverity] = useState("low");
  const [report, setReport] = useState<IncidentReport | null>(null);

  const handleGenerate = async () => {
    if (!incidentType || !studentNames || !description) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    setReport(null);

    try {
      const response = await fetch("/api/emergency/incident", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          incident_type: incidentType,
          student_names: studentNames,
          description,
          severity,
        }),
      });

      if (!response.ok) throw new Error("Failed to generate");

      const data = await response.json();
      setReport(data.report);

      toast({
        title: "Report Generated!",
        description: "Review and submit to administration",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate report. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (!report) return;

    let text = `INCIDENT REPORT\n\n`;
    text += `SUMMARY:\n${report.summary}\n\n`;
    text += `DETAILED DESCRIPTION:\n${report.detailedDescription}\n\n`;
    text += `STUDENTS INVOLVED:\n${report.studentsInvolved}\n\n`;
    text += `IMMEDIATE ACTIONS TAKEN:\n${report.immediateActions}\n\n`;
    text += `FOLLOW-UP REQUIRED:\n${report.followUpRequired}\n\n`;
    text += `PARENT NOTIFICATION:\n${report.parentNotification}\n`;

    navigator.clipboard.writeText(text);
    toast({ title: "Copied!", description: "Report copied to clipboard" });
  };

  return (
    <div className="space-y-6">
      <Card className="bg-white/60 backdrop-blur-sm border-red-300/50">
        <CardHeader>
          <CardTitle className="text-slate-900">
            Incident Report Generator
          </CardTitle>
          <CardDescription className="text-slate-900">
            Create professional incident reports for school records
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-slate-900">Incident Type *</Label>
              <Select value={incidentType} onValueChange={setIncidentType}>
                <SelectTrigger aria-label="Type" className="bg-white/60 border-red-300/50 text-slate-900">
<SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="behavior">Behavior Incident</SelectItem>
                  <SelectItem value="injury">Injury/Accident</SelectItem>
                  <SelectItem value="bullying">Bullying</SelectItem>
                  <SelectItem value="property">Property Damage</SelectItem>
                  <SelectItem value="conflict">Student Conflict</SelectItem>
                  <SelectItem value="health">Health Emergency</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-slate-900">Severity Level *</Label>
              <Select value={severity} onValueChange={setSeverity}>
                <SelectTrigger aria-label="Selection" className="bg-white/60 border-red-300/50 text-slate-900">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low - Minor incident</SelectItem>
                  <SelectItem value="medium">
                    Medium - Requires follow-up
                  </SelectItem>
                  <SelectItem value="high">High - Serious incident</SelectItem>
                  <SelectItem value="critical">
                    Critical - Immediate action needed
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-slate-900">Students Involved *</Label>
            <Input
              value={studentNames}
              onChange={(e) => setStudentNames(e.target.value)}
              placeholder="Enter student names (comma separated)"
              className="bg-white/60 border-red-300/50 text-slate-900"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-slate-900">Description of Incident *</Label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what happened in detail. Include time, location, what led to the incident, and what you observed..."
              rows={6}
              className="bg-white/60 border-red-300/50 text-slate-900"
            />
          </div>

          <Button
            onClick={handleGenerate}
            disabled={loading}
            className="w-full bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 text-white"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Generating Report...
              </>
            ) : (
              <>
                <AlertTriangle className="h-4 w-4 mr-2" />
                Generate Incident Report
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {report && (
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
                📋 Incident Summary
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-900 whitespace-pre-wrap">
                {report.summary}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-white/60 backdrop-blur-sm border-slate-200">
            <CardHeader>
              <CardTitle className="text-slate-900">
                📝 Detailed Description
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-900 whitespace-pre-wrap">
                {report.detailedDescription}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-white/60 backdrop-blur-sm border-blue-200">
            <CardHeader>
              <CardTitle className="text-slate-900">
                👥 Students Involved
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-900 whitespace-pre-wrap">
                {report.studentsInvolved}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-white/60 backdrop-blur-sm border-green-200">
            <CardHeader>
              <CardTitle className="text-slate-900">
                ✅ Immediate Actions Taken
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-900 whitespace-pre-wrap">
                {report.immediateActions}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-white/60 backdrop-blur-sm border-yellow-200">
            <CardHeader>
              <CardTitle className="text-slate-900">
                📌 Follow-Up Required
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-900 whitespace-pre-wrap">
                {report.followUpRequired}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-white/60 backdrop-blur-sm border-purple-200">
            <CardHeader>
              <CardTitle className="text-slate-900">
                📞 Parent Notification
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-900 whitespace-pre-wrap">
                {report.parentNotification}
              </p>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
