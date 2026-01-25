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
import { Zap, Loader2, Download, Copy } from "lucide-react";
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

interface BatchOutput {
  title: string;
  content: string;
}

export function BatchTasks({ profile }: { profile: Profile }) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [taskType, setTaskType] = useState("labels");
  const [inputData, setInputData] = useState("");
  const [outputs, setOutputs] = useState<BatchOutput[]>([]);

  const handleGenerate = async () => {
    if (!inputData) {
      toast({
        title: "Missing Information",
        description: "Please provide input data",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    setOutputs([]);

    try {
      const response = await fetch("/api/emergency/batch-tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          grade_level: profile.grade_level || "Elementary",
          task_type: taskType,
          input_data: inputData,
        }),
      });

      if (!response.ok) throw new Error("Failed to generate");

      const data = await response.json();
      setOutputs(data.outputs);

      toast({
        title: "Batch Tasks Generated!",
        description: "Review your output below",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate batch tasks. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const copyOutput = (content: string) => {
    navigator.clipboard.writeText(content);
    toast({
      title: "Copied!",
      description: "Content copied to clipboard",
    });
  };

  const copyAll = () => {
    const allContent = outputs
      .map((o) => `${o.title}\n${o.content}`)
      .join("\n\n---\n\n");
    navigator.clipboard.writeText(allContent);
    toast({
      title: "Copied!",
      description: "All content copied to clipboard",
    });
  };

  return (
    <div className="space-y-6">
      <Card className="bg-white/60 backdrop-blur-sm border-yellow-300/50">
        <CardHeader>
          <CardTitle className="text-slate-900">Batch Task Generator</CardTitle>
          <CardDescription className="text-slate-900">
            Generate multiple items at once - labels, certificates, notes, and
            more
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label className="text-slate-900">Task Type *</Label>
            <Select value={taskType} onValueChange={setTaskType}>
              <SelectTrigger aria-label="Task Type" className="bg-white/60 border-yellow-300/50 text-slate-900">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="labels">Name Labels/Tags</SelectItem>
                <SelectItem value="certificates">Certificates</SelectItem>
                <SelectItem value="notes">Parent Notes</SelectItem>
                <SelectItem value="mailmerge">Email Templates</SelectItem>
                <SelectItem value="seating">Seating Chart</SelectItem>
                <SelectItem value="groups">Random Groups</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label className="text-slate-900">Input Data *</Label>
            <Textarea
              value={inputData}
              onChange={(e) => setInputData(e.target.value)}
              placeholder={
                taskType === "labels"
                  ? "Enter student names (one per line):\nJohn Smith\nJane Doe\nMike Johnson"
                  : taskType === "certificates"
                    ? "Enter student names (one per line) for certificates"
                    : taskType === "notes"
                      ? "Enter student names (one per line) to generate positive notes"
                      : taskType === "mailmerge"
                        ? "Enter parent emails and names:\nparent@email.com, John Smith\nparent2@email.com, Jane Doe"
                        : taskType === "seating"
                          ? "Enter all student names (one per line)"
                          : "Enter all student names (one per line)"
              }
              rows={10}
              className="bg-white/60 border-yellow-300/50 font-mono text-sm text-slate-900"
            />
          </div>

          <Button
            onClick={handleGenerate}
            disabled={loading}
            className="w-full bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Zap className="h-4 w-4 mr-2" />
                Generate Batch Tasks
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {outputs.length > 0 && (
        <div className="space-y-4">
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={copyAll}>
              <Copy className="h-4 w-4 mr-2" />
              Copy All
            </Button>
            <Button variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Download All as PDF
            </Button>
          </div>

          {outputs.map((output, index) => (
            <Card
              key={index}
              className="bg-white/60 backdrop-blur-sm border-slate-200"
            >
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle className="text-slate-900">
                    {output.title}
                  </CardTitle>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => copyOutput(output.content)}
                  >
                    <Copy className="h-4 w-4 mr-1" />
                    Copy
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                  <pre className="whitespace-pre-wrap text-slate-900 font-sans text-sm">
                    {output.content}
                  </pre>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
