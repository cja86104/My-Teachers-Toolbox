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
import { useToast } from "@/components/ui/use-toast";
import { ListChecks, Loader2, Download } from "lucide-react";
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

interface ChecklistSection {
  title: string;
  tasks: string[];
}

export function RoomReset({ profile }: { profile: Profile }) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [resetType, setResetType] = useState("daily");
  const [checklist, setChecklist] = useState<ChecklistSection[]>([]);
  const [completedTasks, setCompletedTasks] = useState<Set<string>>(new Set());

  const handleGenerate = async () => {
    setLoading(true);
    setChecklist([]);
    setCompletedTasks(new Set());

    try {
      const response = await fetch("/api/emergency/room-reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          grade_level: profile.grade_level || "Elementary",
          reset_type: resetType,
        }),
      });

      if (!response.ok) throw new Error("Failed to generate");

      const data = await response.json();
      setChecklist(data.checklist);

      toast({
        title: "Checklist Generated!",
        description: "Start checking off tasks",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate checklist. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const toggleTask = (taskId: string) => {
    const newCompleted = new Set(completedTasks);
    if (newCompleted.has(taskId)) {
      newCompleted.delete(taskId);
    } else {
      newCompleted.add(taskId);
    }
    setCompletedTasks(newCompleted);
  };

  const totalTasks = checklist.reduce(
    (sum, section) => sum + section.tasks.length,
    0,
  );
  const completedCount = completedTasks.size;
  const progress =
    totalTasks > 0 ? Math.round((completedCount / totalTasks) * 100) : 0;

  return (
    <div className="space-y-6">
      <Card className="bg-white/60 backdrop-blur-sm border-green-300/50">
        <CardHeader>
          <CardTitle className="text-slate-900">Room Reset Checklist</CardTitle>
          <CardDescription className="text-slate-900">
            Step-by-step checklists to reset your classroom
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label className="text-slate-900">Reset Type *</Label>
            <Select value={resetType} onValueChange={setResetType}>
              <SelectTrigger aria-label="Reset Level" className="bg-white/60 border-green-300/50 text-slate-900">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="daily">End of Day</SelectItem>
                <SelectItem value="weekly">End of Week</SelectItem>
                <SelectItem value="break">Before Break</SelectItem>
                <SelectItem value="newunit">New Unit Prep</SelectItem>
                <SelectItem value="deep">Deep Clean</SelectItem>
                <SelectItem value="yearend">Year-End Closeout</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button
            onClick={handleGenerate}
            disabled={loading}
            className="w-full bg-gradient-to-r from-green-500 to-teal-500 hover:from-green-600 hover:to-teal-600 text-white"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Generating Checklist...
              </>
            ) : (
              <>
                <ListChecks className="h-4 w-4 mr-2" />
                Generate Checklist
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {checklist.length > 0 && (
        <>
          <Card className="bg-gradient-to-r from-green-50 to-teal-50 border-green-200">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold text-slate-900">Progress</h3>
                <span className="text-2xl font-bold text-green-700">
                  {progress}%
                </span>
              </div>
              <div className="w-full bg-green-200 rounded-full h-4">
                <div
                  className="bg-gradient-to-r from-green-500 to-teal-500 h-4 rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="text-sm text-slate-900 mt-2">
                {completedCount} of {totalTasks} tasks completed
              </p>
            </CardContent>
          </Card>

          <div className="space-y-4">
            {checklist.map((section, sectionIndex) => (
              <Card
                key={sectionIndex}
                className="bg-white/60 backdrop-blur-sm border-slate-200"
              >
                <CardHeader>
                  <CardTitle className="text-slate-900 flex items-center gap-2">
                    <ListChecks className="h-5 w-5 text-green-600" />
                    {section.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {section.tasks.map((task, taskIndex) => {
                      const taskId = `${sectionIndex}-${taskIndex}`;
                      const isCompleted = completedTasks.has(taskId);
                      return (
                        <li key={taskIndex} className="flex items-start gap-3">
                          <input
                            type="checkbox"
                            checked={isCompleted}
                            onChange={() => toggleTask(taskId)}
                            className="mt-1 h-5 w-5 rounded border-slate-300 text-green-600 focus:ring-green-500"
                          />
                          <span
                            className={`text-slate-900 ${
                              isCompleted ? "line-through opacity-60" : ""
                            }`}
                          >
                            {task}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="flex gap-2">
            <Button variant="outline" className="flex-1">
              <Download className="h-4 w-4 mr-2" />
              Export Checklist
            </Button>
            <Button
              onClick={() => setCompletedTasks(new Set())}
              variant="outline"
              className="flex-1"
            >
              Reset All
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
