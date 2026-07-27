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
import { Users, Loader2, Copy, Download } from "lucide-react";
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

interface ConferenceGuide {
  agenda: string[];
  talkingPoints: string[];
  strengthsToHighlight: string[];
  concernsToAddress: string[];
  questionsToAsk: string[];
  actionSteps: string[];
}

export function ConferenceKit({ profile }: { profile: Profile }) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [studentName, setStudentName] = useState("");
  const [conferenceType, setConferenceType] = useState("");
  const [keyTopics, setKeyTopics] = useState("");
  const [guide, setGuide] = useState<ConferenceGuide | null>(null);

  const handleGenerate = async () => {
    if (!studentName || !conferenceType || !keyTopics) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    setGuide(null);

    try {
      const response = await fetch("/api/emergency/conference-kit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          grade_level: profile.grade_level || "Elementary",
          student_name: studentName,
          conference_type: conferenceType,
          key_topics: keyTopics,
        }),
      });

      if (!response.ok) throw new Error("Failed to generate");

      const text = await readSSEStream(response);
      const guide = parseStreamedJSON<ConferenceGuide>(text);
      setGuide(guide);

      toast({
        title: "Conference Kit Generated!",
        description: "You are ready for your meeting",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate conference kit. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (!guide) return;

    let text = `CONFERENCE PREPARATION - ${studentName}\n\n`;
    text += `AGENDA:\n`;
    guide.agenda.forEach((item, i) => (text += `${i + 1}. ${item}\n`));
    text += `\nTALKING POINTS:\n`;
    guide.talkingPoints.forEach((item, i) => (text += `• ${item}\n`));
    text += `\nSTRENGTHS TO HIGHLIGHT:\n`;
    guide.strengthsToHighlight.forEach((item, i) => (text += `• ${item}\n`));
    text += `\nCONCERNS TO ADDRESS:\n`;
    guide.concernsToAddress.forEach((item, i) => (text += `• ${item}\n`));
    text += `\nQUESTIONS TO ASK PARENTS:\n`;
    guide.questionsToAsk.forEach((item, i) => (text += `${i + 1}. ${item}\n`));
    text += `\nACTION STEPS:\n`;
    guide.actionSteps.forEach((item, i) => (text += `${i + 1}. ${item}\n`));

    navigator.clipboard.writeText(text);
    toast({
      title: "Copied!",
      description: "Conference kit copied to clipboard",
    });
  };

  return (
    <div className="space-y-6">
      <Card className="bg-white/60 backdrop-blur-sm border-green-300/50">
        <CardHeader>
          <CardTitle className="text-slate-900">
            Conference Preparation Kit
          </CardTitle>
          <CardDescription className="text-slate-900">
            Generate comprehensive preparation materials for parent conferences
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
                className="bg-white/60 border-green-300/50 text-slate-900"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-slate-900">Conference Type *</Label>
              <Select value={conferenceType} onValueChange={setConferenceType}>
                <SelectTrigger aria-label="Type" className="bg-white/60 border-green-300/50 text-slate-900">
<SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="regular">Regular Check-in</SelectItem>
                  <SelectItem value="concern">
                    Academic/Behavior Concern
                  </SelectItem>
                  <SelectItem value="iep">IEP Meeting</SelectItem>
                  <SelectItem value="504">504 Meeting</SelectItem>
                  <SelectItem value="behavior">
                    Behavior Intervention
                  </SelectItem>
                  <SelectItem value="retention">
                    Retention Discussion
                  </SelectItem>
                  <SelectItem value="gifted">
                    Gifted/Advanced Placement
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-slate-900">Key Topics to Discuss *</Label>
            <Textarea
              value={keyTopics}
              onChange={(e) => setKeyTopics(e.target.value)}
              placeholder="What do you need to discuss? Include academic performance, behavior, social skills, specific incidents, goals, etc."
              rows={5}
              className="bg-white/60 border-green-300/50 text-slate-900"
            />
          </div>

          <Button
            onClick={handleGenerate}
            disabled={loading}
            className="w-full bg-gradient-to-r from-green-500 to-teal-500 hover:from-green-600 hover:to-teal-600 text-white"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Preparing Conference Kit...
              </>
            ) : (
              <>
                <Users className="h-4 w-4 mr-2" />
                Generate Conference Kit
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
            <Button variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Export PDF
            </Button>
          </div>

          <Card className="bg-gradient-to-r from-blue-50 to-sky-50 border-blue-300">
            <CardHeader>
              <CardTitle className="text-slate-900">
                📋 Conference Agenda
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="space-y-2">
                {guide.agenda.map((item, index) => (
                  <li
                    key={index}
                    className="flex items-start gap-3 p-2 bg-white rounded text-slate-900"
                  >
                    <span className="bg-blue-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold flex-shrink-0">
                      {index + 1}
                    </span>
                    {item}
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-purple-50 to-pink-50 border-purple-300">
            <CardHeader>
              <CardTitle className="text-slate-900">
                💬 Key Talking Points
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {guide.talkingPoints.map((point, index) => (
                  <li
                    key={index}
                    className="flex items-start gap-2 text-slate-900"
                  >
                    <span className="text-purple-600 font-bold">•</span>
                    {point}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <div className="grid md:grid-cols-2 gap-6">
            <Card className="bg-gradient-to-r from-green-50 to-emerald-50 border-green-300">
              <CardHeader>
                <CardTitle className="text-slate-900">
                  ✨ Strengths to Highlight
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {guide.strengthsToHighlight.map((strength, index) => (
                    <li
                      key={index}
                      className="flex items-start gap-2 text-slate-900"
                    >
                      <span className="text-green-600 font-bold">+</span>
                      {strength}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-r from-orange-50 to-amber-50 border-orange-300">
              <CardHeader>
                <CardTitle className="text-slate-900">
                  ⚠️ Concerns to Address
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {guide.concernsToAddress.map((concern, index) => (
                    <li
                      key={index}
                      className="flex items-start gap-2 text-slate-900"
                    >
                      <span className="text-orange-600 font-bold">!</span>
                      {concern}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>

          <Card className="bg-gradient-to-r from-pink-50 to-rose-50 border-pink-300">
            <CardHeader>
              <CardTitle className="text-slate-900">
                ❓ Questions to Ask Parents
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="space-y-2">
                {guide.questionsToAsk.map((question, index) => (
                  <li
                    key={index}
                    className="flex items-start gap-3 p-2 bg-white rounded text-slate-900"
                  >
                    <span className="bg-pink-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold flex-shrink-0">
                      {index + 1}
                    </span>
                    {question}
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-teal-50 to-cyan-50 border-teal-300">
            <CardHeader>
              <CardTitle className="text-slate-900">✅ Action Steps</CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="space-y-2">
                {guide.actionSteps.map((step, index) => (
                  <li
                    key={index}
                    className="flex items-start gap-3 p-2 bg-white rounded text-slate-900"
                  >
                    <span className="bg-teal-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold flex-shrink-0">
                      {index + 1}
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
