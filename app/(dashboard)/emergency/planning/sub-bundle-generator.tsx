"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import { Package, Sparkles, FileDown } from "lucide-react";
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

/**
 * The Subject Focus options.
 *
 * `value` is what the <Select> stores; `label` is what gets sent to the model.
 * They are deliberately different: the raw values are snake_case tokens
 * ("social_studies") and this string is interpolated straight into a natural
 * language prompt, where the human label reads correctly.
 *
 * "any" carries no focus at all, so it is omitted from the request rather than
 * sent as the literal word "any".
 */
const SUBJECT_OPTIONS = [
  { value: 'any', label: 'Any (Generic Day)' },
  { value: 'math', label: 'Math' },
  { value: 'reading', label: 'Reading/ELA' },
  { value: 'science', label: 'Science' },
  { value: 'social_studies', label: 'Social Studies' },
  { value: 'review', label: 'Review Day' },
] as const

export function SubBundleGenerator({ profile }: { profile: Profile }) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [subject, setSubject] = useState("any");
  const [topic, setTopic] = useState("");
  const [materials, setMaterials] = useState("");
  const [specialInstructions, setSpecialInstructions] = useState("");
  const [bundle, setBundle] = useState("");

  const handleGenerate = async () => {
    setLoading(true);
    setBundle("");

    try {
      const response = await fetch("/api/emergency/sub-bundle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          grade_level: profile.grade_level || "Elementary",
          date,
          subjects:
            subject === 'any'
              ? undefined
              : SUBJECT_OPTIONS.find((o) => o.value === subject)?.label,
          topics: topic || undefined,
          materials,
          special_instructions: specialInstructions,
        }),
      });

      if (!response.ok) throw new Error("Failed to generate");

      const text = await readSSEStream(response);
      const data = JSON.parse(text) as { bundle: string };
      setBundle(data.bundle);

      toast({
        title: "Sub Bundle Generated",
        description: "Review the plan below",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate sub bundle",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    const element = document.createElement("a");
    const file = new Blob([bundle], { type: "text/plain" });
    element.href = URL.createObjectURL(file);
    element.download = `sub-plan-${date}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">
          Sub Bundle Generator
        </h2>
        <p className="text-slate-900 mt-1">
          Generate a complete one-day sub plan in seconds
        </p>
      </div>

      <Card className="bg-white/60 backdrop-blur-sm text-slate-900">
        <CardHeader>
          <CardTitle className="text-slate-900">Plan Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-slate-900">
                Date
              </Label>
              <Input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="bg-white/60 border-blue-300/50 text-slate-900"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-slate-900">
                Subject Focus (Optional)
              </Label>
              <Select value={subject} onValueChange={setSubject}>
                <SelectTrigger aria-label="Subject Focus" className="bg-white/60 border-blue-300/50 text-slate-900">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SUBJECT_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-slate-900">
              Topic/Unit (Optional)
            </Label>
            <Input
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g., Multiplication, Reading Comprehension, States of Matter"
              className="bg-white/60 border-blue-300/50 text-slate-900"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-slate-900">
              Available Materials (Optional)
            </Label>
            <Textarea
              value={materials}
              onChange={(e) => setMaterials(e.target.value)}
              placeholder="Worksheets on desk, manipulatives in bin, chromebooks available, etc."
              rows={3}
              className="bg-white/60 border-blue-300/50 text-slate-900"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-slate-900">
              Special Instructions (Optional)
            </Label>
            <Textarea
              value={specialInstructions}
              onChange={(e) => setSpecialInstructions(e.target.value)}
              placeholder="Students go to PE at 10:00, lunch at 11:30, avoid group work, etc."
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
              <>Generating...</>
            ) : (
              <>
                <Sparkles className="h-4 w-4 mr-2" />
                Generate Sub Bundle
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {bundle && (
        <Card className="bg-white/60 backdrop-blur-sm text-slate-900">
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle className="text-slate-900">
                📦 Complete Sub Bundle
              </CardTitle>
              <Button
                onClick={handleDownload}
                variant="outline"
                size="sm"
              >
                <FileDown className="h-4 w-4 mr-2" />
                Download
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="prose prose-slate max-w-none">
              <pre className="whitespace-pre-wrap text-sm text-slate-900 font-sans bg-slate-50 p-4 rounded-lg text-slate-900">
                {bundle}
              </pre>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
