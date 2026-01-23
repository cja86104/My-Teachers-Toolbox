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
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/components/ui/use-toast";
import { Heart, Loader2, Copy, Download } from "lucide-react";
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

interface MedicalLog {
  summary: string;
  studentPresentation: string;
  actionsTaken: string;
  parentCommunication: string;
  followUpRequired: string;
  recommendations: string;
}

export function MedicalLog({ profile }: { profile: Profile }) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [studentName, setStudentName] = useState("");
  const [incidentType, setIncidentType] = useState("");
  const [symptoms, setSymptoms] = useState("");
  const [actionsTaken, setActionsTaken] = useState("");
  const [parentContacted, setParentContacted] = useState(false);
  const [notes, setNotes] = useState("");
  const [log, setLog] = useState<MedicalLog | null>(null);

  const handleGenerate = async () => {
    if (!studentName || !incidentType || !symptoms || !actionsTaken) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    setLog(null);

    try {
      const response = await fetch("/api/emergency/medical", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          student_name: studentName,
          grade_level: profile.grade_level || "Elementary",
          incident_type: incidentType,
          symptoms,
          actions_taken: actionsTaken,
          parent_contacted: parentContacted,
          notes,
        }),
      });

      if (!response.ok) throw new Error("Failed to generate");

      const data = await response.json();
      setLog(data.log);

      toast({
        title: "Medical Log Generated!",
        description: "Review and save to records",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate medical log. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (!log) return;

    let text = `MEDICAL/HEALTH LOG - ${studentName}\n\n`;
    text += `SUMMARY:\n${log.summary}\n\n`;
    text += `STUDENT PRESENTATION:\n${log.studentPresentation}\n\n`;
    text += `ACTIONS TAKEN:\n${log.actionsTaken}\n\n`;
    text += `PARENT COMMUNICATION:\n${log.parentCommunication}\n\n`;
    text += `FOLLOW-UP REQUIRED:\n${log.followUpRequired}\n\n`;
    text += `RECOMMENDATIONS:\n${log.recommendations}\n`;

    navigator.clipboard.writeText(text);
    toast({ title: "Copied!", description: "Medical log copied to clipboard" });
  };

  return (
    <div className="space-y-6">
      <Card className="bg-white/60 backdrop-blur-sm border-pink-300/50">
        <CardHeader>
          <CardTitle className="text-slate-900">Medical/Health Log</CardTitle>
          <CardDescription className="text-slate-900">
            Document student health incidents for school records
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-slate-900">Student Name *</Label>
              <Input
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="Student's name"
                className="bg-white/60 border-pink-300/50 text-slate-900"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-slate-900">Incident Type *</Label>
              <Select value={incidentType} onValueChange={setIncidentType}>
                <SelectTrigger aria-label="Type" className="bg-white/60 border-pink-300/50 text-slate-900">
<SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="illness">Illness</SelectItem>
                  <SelectItem value="injury">Injury</SelectItem>
                  <SelectItem value="allergic">Allergic Reaction</SelectItem>
                  <SelectItem value="medication">
                    Medication Administered
                  </SelectItem>
                  <SelectItem value="firstaid">First Aid Given</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-slate-900">Symptoms/Observations *</Label>
            <Textarea
              value={symptoms}
              onChange={(e) => setSymptoms(e.target.value)}
              placeholder="Describe what you observed: symptoms, complaints, visible injuries, behavior changes..."
              rows={4}
              className="bg-white/60 border-pink-300/50 text-slate-900"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-slate-900">Actions Taken *</Label>
            <Textarea
              value={actionsTaken}
              onChange={(e) => setActionsTaken(e.target.value)}
              placeholder="What did you do? First aid, sent to nurse, called parent, gave medication, etc."
              rows={3}
              className="bg-white/60 border-pink-300/50 text-slate-900"
            />
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id="parentContacted"
              checked={parentContacted}
              onCheckedChange={(checked) =>
                setParentContacted(checked as boolean)
              }
            />
            <Label htmlFor="parentContacted" className="text-slate-900">
              Parent/Guardian has been contacted
            </Label>
          </div>

          <div className="space-y-2">
            <Label className="text-slate-900">Additional Notes</Label>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any other relevant information..."
              rows={2}
              className="bg-white/60 border-pink-300/50 text-slate-900"
            />
          </div>

          <Button
            onClick={handleGenerate}
            disabled={loading}
            className="w-full bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Generating Log...
              </>
            ) : (
              <>
                <Heart className="h-4 w-4 mr-2" />
                Generate Medical Log
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {log && (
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

          <Card className="bg-white/60 backdrop-blur-sm border-pink-200">
            <CardHeader>
              <CardTitle className="text-slate-900">
                📋 Incident Summary
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-900 whitespace-pre-wrap">
                {log.summary}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-white/60 backdrop-blur-sm border-slate-200">
            <CardHeader>
              <CardTitle className="text-slate-900">
                👁️ Student Presentation
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-900 whitespace-pre-wrap">
                {log.studentPresentation}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-white/60 backdrop-blur-sm border-green-200">
            <CardHeader>
              <CardTitle className="text-slate-900">✅ Actions Taken</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-900 whitespace-pre-wrap">
                {log.actionsTaken}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-white/60 backdrop-blur-sm border-blue-200">
            <CardHeader>
              <CardTitle className="text-slate-900">
                📞 Parent Communication
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-900 whitespace-pre-wrap">
                {log.parentCommunication}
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
                {log.followUpRequired}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-white/60 backdrop-blur-sm border-purple-200">
            <CardHeader>
              <CardTitle className="text-slate-900">
                💡 Recommendations
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-900 whitespace-pre-wrap">
                {log.recommendations}
              </p>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
