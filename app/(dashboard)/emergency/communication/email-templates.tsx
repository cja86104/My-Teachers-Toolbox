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
import { Mail, Loader2, Copy } from "lucide-react";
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

export function EmailTemplates({ profile }: { profile: Profile }) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [emailType, setEmailType] = useState("");
  const [studentName, setStudentName] = useState("");
  const [specificDetails, setSpecificDetails] = useState("");
  const [tone, setTone] = useState("warm");
  const [email, setEmail] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!emailType || !studentName) {
      toast({
        title: "Missing Information",
        description: "Please select email type and enter student name",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    setEmail(null);

    try {
      const response = await fetch("/api/emergency/parent-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          grade_level: profile.grade_level || "Elementary",
          email_type: emailType,
          student_name: studentName,
          specific_details: specificDetails,
          tone,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to generate email");
      }

      setEmail(data.email);

      toast({
        title: "Email Generated!",
        description: "Review and customize before sending",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate email. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (!email) return;
    navigator.clipboard.writeText(email);
    toast({ title: "Copied!", description: "Email copied to clipboard" });
  };

  return (
    <div className="space-y-6">
      <Card className="bg-white/60 backdrop-blur-sm border-blue-300/50">
        <CardHeader>
          <CardTitle className="text-slate-900">
            Parent Email Generator
          </CardTitle>
          <CardDescription className="text-slate-900">
            Generate professional, personalized parent emails in seconds
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-slate-900">Email Type *</Label>
              <Select value={emailType} onValueChange={setEmailType}>
                <SelectTrigger aria-label="Type" className="bg-white/60 border-blue-300/50 text-slate-900">
<SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="positive">Positive Update</SelectItem>
                  <SelectItem value="behavior">Behavior Concern</SelectItem>
                  <SelectItem value="academic">Academic Concern</SelectItem>
                  <SelectItem value="missing">Missing Work</SelectItem>
                  <SelectItem value="conference">Conference Request</SelectItem>
                  <SelectItem value="attendance">
                    Attendance Follow-up
                  </SelectItem>
                  <SelectItem value="introduction">
                    Introduction/Welcome
                  </SelectItem>
                  <SelectItem value="progress">Progress Update</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-slate-900">Tone *</Label>
              <Select value={tone} onValueChange={setTone}>
                <SelectTrigger aria-label="Selection" className="bg-white/60 border-blue-300/50 text-slate-900">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="warm">Warm & Friendly</SelectItem>
                  <SelectItem value="professional">
                    Professional & Formal
                  </SelectItem>
                  <SelectItem value="direct">Direct & Clear</SelectItem>
                  <SelectItem value="empathetic">
                    Empathetic & Supportive
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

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
            <Label className="text-slate-900">Specific Details</Label>
            <Textarea
              value={specificDetails}
              onChange={(e) => setSpecificDetails(e.target.value)}
              placeholder="Include specific details: what happened, when, specific behaviors, assignments, concerns, or positive things to mention..."
              rows={5}
              className="bg-white/60 border-blue-300/50 text-slate-900"
            />
          </div>

          <Button
            onClick={handleGenerate}
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Generating Email...
              </>
            ) : (
              <>
                <Mail className="h-4 w-4 mr-2" />
                Generate Email
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {email && (
        <Card className="bg-white/60 backdrop-blur-sm border-slate-200">
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle className="text-slate-900">Generated Email</CardTitle>
              <Button variant="outline" onClick={copyToClipboard}>
                <Copy className="h-4 w-4 mr-2" />
                Copy
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="bg-white p-6 rounded-lg border border-slate-200">
              <pre className="whitespace-pre-wrap font-sans text-slate-900 text-sm leading-relaxed">
                {email}
              </pre>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
