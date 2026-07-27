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
import { Grid3X3, Loader2, Copy, Download } from "lucide-react";
import { readSSEStream } from "@/lib/ai/stream-client";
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

interface RubricCriterion {
  category: string;
  level4: string;
  level3: string;
  level2: string;
  level1: string;
}

interface Rubric {
  title: string;
  criteria: RubricCriterion[];
}

export function RubricGenerator({ profile }: { profile: Profile }) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [assignmentType, setAssignmentType] = useState("");
  const [assignmentTitle, setAssignmentTitle] = useState("");
  const [focusAreas, setFocusAreas] = useState("");
  const [rubric, setRubric] = useState<Rubric | null>(null);

  const handleGenerate = async () => {
    if (!assignmentType || !assignmentTitle) {
      toast({
        title: "Missing Information",
        description: "Please fill in assignment type and title",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    setRubric(null);

    try {
      const response = await fetch("/api/emergency/rubric", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          grade_level: profile.grade_level || "Elementary",
          assignment_type: assignmentType,
          assignment_title: assignmentTitle,
          focus_areas: focusAreas,
        }),
      });

      if (!response.ok) throw new Error("Failed to generate");

      const text = await readSSEStream(response);
      const data = JSON.parse(text) as { rubric: Rubric; curriculum_used: boolean };
      setRubric(data.rubric);

      toast({
        title: "Rubric Generated!",
        description: "Your grading rubric is ready",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate rubric. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (!rubric) return;

    let text = `${rubric.title}\n\n`;
    rubric.criteria.forEach((c) => {
      text += `${c.category}\n`;
      text += `  4 - Exemplary: ${c.level4}\n`;
      text += `  3 - Proficient: ${c.level3}\n`;
      text += `  2 - Developing: ${c.level2}\n`;
      text += `  1 - Beginning: ${c.level1}\n\n`;
    });

    navigator.clipboard.writeText(text);
    toast({ title: "Copied!", description: "Rubric copied to clipboard" });
  };

  return (
    <div className="space-y-6">
      <Card className="bg-white/60 backdrop-blur-sm border-blue-300/50">
        <CardHeader>
          <CardTitle className="text-slate-900">Rubric Generator</CardTitle>
          <CardDescription className="text-slate-900">
            Create detailed grading rubrics for any assignment
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-slate-900">Assignment Type *</Label>
              <Select value={assignmentType} onValueChange={setAssignmentType}>
                <SelectTrigger aria-label="Type" className="bg-white/60 border-blue-300/50 text-slate-900">
<SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="writing">Writing Assignment</SelectItem>
                  <SelectItem value="project">Project</SelectItem>
                  <SelectItem value="presentation">Presentation</SelectItem>
                  <SelectItem value="math">Math Assignment</SelectItem>
                  <SelectItem value="science">
                    Science Lab/Experiment
                  </SelectItem>
                  <SelectItem value="art">Art Project</SelectItem>
                  <SelectItem value="reading">Reading Response</SelectItem>
                  <SelectItem value="research">Research Project</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-slate-900">Assignment Title *</Label>
              <Input
                value={assignmentTitle}
                onChange={(e) => setAssignmentTitle(e.target.value)}
                placeholder="e.g., Persuasive Essay, Science Fair Project"
                className="bg-white/60 border-blue-300/50 text-slate-900"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-slate-900">Focus Areas (Optional)</Label>
            <Textarea
              value={focusAreas}
              onChange={(e) => setFocusAreas(e.target.value)}
              placeholder="What specific skills or elements should be assessed? Leave blank for standard criteria."
              rows={3}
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
                Generating Rubric...
              </>
            ) : (
              <>
                <Grid3X3 className="h-4 w-4 mr-2" />
                Generate Rubric
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {rubric && (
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

          <Card className="bg-white/60 backdrop-blur-sm border-slate-200">
            <CardHeader>
              <CardTitle className="text-slate-900">{rubric.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr>
                      <th className="border border-slate-300 bg-slate-100 p-3 text-left text-slate-900 font-semibold">
                        Criteria
                      </th>
                      <th className="border border-slate-300 bg-green-100 p-3 text-center text-slate-900 font-semibold">
                        4 - Exemplary
                      </th>
                      <th className="border border-slate-300 bg-blue-100 p-3 text-center text-slate-900 font-semibold">
                        3 - Proficient
                      </th>
                      <th className="border border-slate-300 bg-yellow-100 p-3 text-center text-slate-900 font-semibold">
                        2 - Developing
                      </th>
                      <th className="border border-slate-300 bg-red-100 p-3 text-center text-slate-900 font-semibold">
                        1 - Beginning
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {rubric.criteria.map((criterion, index) => (
                      <tr key={index}>
                        <td className="border border-slate-300 bg-slate-50 p-3 font-semibold text-slate-900">
                          {criterion.category}
                        </td>
                        <td className="border border-slate-300 p-3 text-sm text-slate-900">
                          {criterion.level4}
                        </td>
                        <td className="border border-slate-300 p-3 text-sm text-slate-900">
                          {criterion.level3}
                        </td>
                        <td className="border border-slate-300 p-3 text-sm text-slate-900">
                          {criterion.level2}
                        </td>
                        <td className="border border-slate-300 p-3 text-sm text-slate-900">
                          {criterion.level1}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
