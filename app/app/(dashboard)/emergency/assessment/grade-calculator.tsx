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
import { useToast } from "@/components/ui/use-toast";
import { Calculator, Plus, Trash2, RotateCcw } from "lucide-react";

interface Profile {
  grade_level: string | null;
}

interface GradeEntry {
  id: string;
  name: string;
  score: number;
  total: number;
  weight: number;
}

export function GradeCalculator({ profile }: { profile: Profile }) {
  const { toast } = useToast();
  const [entries, setEntries] = useState<GradeEntry[]>([
    { id: "1", name: "Assignment 1", score: 0, total: 100, weight: 1 },
  ]);
  const [useWeights, setUseWeights] = useState(false);

  const addEntry = () => {
    const newId = (entries.length + 1).toString();
    setEntries([
      ...entries,
      {
        id: newId,
        name: `Assignment ${entries.length + 1}`,
        score: 0,
        total: 100,
        weight: 1,
      },
    ]);
  };

  const removeEntry = (id: string) => {
    if (entries.length === 1) {
      toast({
        title: "Cannot Remove",
        description: "You need at least one entry",
        variant: "destructive",
      });
      return;
    }
    setEntries(entries.filter((e) => e.id !== id));
  };

  const updateEntry = (
    id: string,
    field: keyof GradeEntry,
    value: string | number,
  ) => {
    setEntries(
      entries.map((e) => (e.id === id ? { ...e, [field]: value } : e)),
    );
  };

  const resetAll = () => {
    setEntries([
      { id: "1", name: "Assignment 1", score: 0, total: 100, weight: 1 },
    ]);
  };

  const calculateGrade = () => {
    if (useWeights) {
      const totalWeight = entries.reduce((sum, e) => sum + e.weight, 0);
      const weightedSum = entries.reduce((sum, e) => {
        const percentage = e.total > 0 ? (e.score / e.total) * 100 : 0;
        return sum + percentage * e.weight;
      }, 0);
      return totalWeight > 0 ? weightedSum / totalWeight : 0;
    } else {
      const totalScore = entries.reduce((sum, e) => sum + e.score, 0);
      const totalPossible = entries.reduce((sum, e) => sum + e.total, 0);
      return totalPossible > 0 ? (totalScore / totalPossible) * 100 : 0;
    }
  };

  const getLetterGrade = (percentage: number) => {
    if (percentage >= 93) return "A";
    if (percentage >= 90) return "A-";
    if (percentage >= 87) return "B+";
    if (percentage >= 83) return "B";
    if (percentage >= 80) return "B-";
    if (percentage >= 77) return "C+";
    if (percentage >= 73) return "C";
    if (percentage >= 70) return "C-";
    if (percentage >= 67) return "D+";
    if (percentage >= 63) return "D";
    if (percentage >= 60) return "D-";
    return "F";
  };

  const getGradeColor = (percentage: number) => {
    if (percentage >= 90) return "text-green-600 bg-green-50 border-green-200";
    if (percentage >= 80) return "text-blue-600 bg-blue-50 border-blue-200";
    if (percentage >= 70)
      return "text-yellow-600 bg-yellow-50 border-yellow-200";
    if (percentage >= 60)
      return "text-orange-600 bg-orange-50 border-orange-200";
    return "text-red-600 bg-red-50 border-red-200";
  };

  const finalGrade = calculateGrade();
  const letterGrade = getLetterGrade(finalGrade);

  return (
    <div className="space-y-6">
      <Card className="bg-white/60 backdrop-blur-sm border-green-300/50">
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="text-slate-900">Grade Calculator</CardTitle>
              <CardDescription className="text-slate-900">
                Calculate student grades quickly and accurately
              </CardDescription>
            </div>
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 text-sm text-slate-900">
                <input
                  type="checkbox"
                  checked={useWeights}
                  onChange={(e) => setUseWeights(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300"
                />
                Use Weighted Grades
              </label>
              <Button variant="outline" size="sm" onClick={resetAll}>
                <RotateCcw className="h-4 w-4 mr-1" />
                Reset
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            {entries.map((entry, index) => (
              <div
                key={entry.id}
                className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg border border-slate-200"
              >
                <div className="flex-1">
                  <Input
                    value={entry.name}
                    onChange={(e) =>
                      updateEntry(entry.id, "name", e.target.value)
                    }
                    placeholder="Assignment name"
                    className="text-slate-900 bg-white"
                  />
                </div>
                <div className="w-24">
                  <Label className="text-xs text-slate-900">Score</Label>
                  <Input
                    type="number"
                    min="0"
                    value={entry.score}
                    onChange={(e) =>
                      updateEntry(
                        entry.id,
                        "score",
                        parseFloat(e.target.value) || 0,
                      )
                    }
                    className="text-slate-900 bg-white"
                  />
                </div>
                <div className="w-24">
                  <Label className="text-xs text-slate-900">Total</Label>
                  <Input
                    type="number"
                    min="1"
                    value={entry.total}
                    onChange={(e) =>
                      updateEntry(
                        entry.id,
                        "total",
                        parseFloat(e.target.value) || 100,
                      )
                    }
                    className="text-slate-900 bg-white"
                  />
                </div>
                {useWeights && (
                  <div className="w-20">
                    <Label className="text-xs text-slate-900">Weight</Label>
                    <Input
                      type="number"
                      min="0"
                      step="0.1"
                      value={entry.weight}
                      onChange={(e) =>
                        updateEntry(
                          entry.id,
                          "weight",
                          parseFloat(e.target.value) || 1,
                        )
                      }
                      className="text-slate-900 bg-white"
                    />
                  </div>
                )}
                <div className="w-16 text-center">
                  <Label className="text-xs text-slate-900">%</Label>
                  <p className="font-semibold text-slate-900">
                    {entry.total > 0
                      ? ((entry.score / entry.total) * 100).toFixed(1)
                      : "0.0"}
                    %
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removeEntry(entry.id)}
                  className="text-red-600 hover:text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>

          <Button variant="outline" onClick={addEntry} className="w-full">
            <Plus className="h-4 w-4 mr-2" />
            Add Entry
          </Button>
        </CardContent>
      </Card>

      <Card className={`border-2 ${getGradeColor(finalGrade)}`}>
        <CardContent className="pt-6">
          <div className="text-center">
            <div className="flex items-center justify-center gap-4">
              <div>
                <p className="text-sm font-medium text-slate-900 mb-1">
                  Final Grade
                </p>
                <p className="text-5xl font-bold">{finalGrade.toFixed(1)}%</p>
              </div>
              <div className="text-6xl font-bold">{letterGrade}</div>
            </div>
            <div className="mt-4 pt-4 border-t border-slate-200">
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div>
                  <p className="text-slate-900">Total Points</p>
                  <p className="font-semibold text-slate-900">
                    {entries.reduce((sum, e) => sum + e.score, 0)} /{" "}
                    {entries.reduce((sum, e) => sum + e.total, 0)}
                  </p>
                </div>
                <div>
                  <p className="text-slate-900">Entries</p>
                  <p className="font-semibold text-slate-900">
                    {entries.length}
                  </p>
                </div>
                <div>
                  <p className="text-slate-900">Average Per Entry</p>
                  <p className="font-semibold text-slate-900">
                    {entries.length > 0
                      ? (
                          entries.reduce((sum, e) => sum + e.score, 0) /
                          entries.length
                        ).toFixed(1)
                      : 0}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-white/60 backdrop-blur-sm border-slate-200">
        <CardHeader>
          <CardTitle className="text-slate-900">
            Grading Scale Reference
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-4 md:grid-cols-6 gap-2 text-center text-sm">
            <div className="p-2 bg-green-50 rounded border border-green-200">
              <p className="font-bold text-green-700">A</p>
              <p className="text-slate-900">93-100</p>
            </div>
            <div className="p-2 bg-green-50 rounded border border-green-200">
              <p className="font-bold text-green-700">A-</p>
              <p className="text-slate-900">90-92</p>
            </div>
            <div className="p-2 bg-blue-50 rounded border border-blue-200">
              <p className="font-bold text-blue-700">B+</p>
              <p className="text-slate-900">87-89</p>
            </div>
            <div className="p-2 bg-blue-50 rounded border border-blue-200">
              <p className="font-bold text-blue-700">B</p>
              <p className="text-slate-900">83-86</p>
            </div>
            <div className="p-2 bg-blue-50 rounded border border-blue-200">
              <p className="font-bold text-blue-700">B-</p>
              <p className="text-slate-900">80-82</p>
            </div>
            <div className="p-2 bg-yellow-50 rounded border border-yellow-200">
              <p className="font-bold text-yellow-700">C+</p>
              <p className="text-slate-900">77-79</p>
            </div>
            <div className="p-2 bg-yellow-50 rounded border border-yellow-200">
              <p className="font-bold text-yellow-700">C</p>
              <p className="text-slate-900">73-76</p>
            </div>
            <div className="p-2 bg-yellow-50 rounded border border-yellow-200">
              <p className="font-bold text-yellow-700">C-</p>
              <p className="text-slate-900">70-72</p>
            </div>
            <div className="p-2 bg-orange-50 rounded border border-orange-200">
              <p className="font-bold text-orange-700">D+</p>
              <p className="text-slate-900">67-69</p>
            </div>
            <div className="p-2 bg-orange-50 rounded border border-orange-200">
              <p className="font-bold text-orange-700">D</p>
              <p className="text-slate-900">63-66</p>
            </div>
            <div className="p-2 bg-orange-50 rounded border border-orange-200">
              <p className="font-bold text-orange-700">D-</p>
              <p className="text-slate-900">60-62</p>
            </div>
            <div className="p-2 bg-red-50 rounded border border-red-200">
              <p className="font-bold text-red-700">F</p>
              <p className="text-slate-900">0-59</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
