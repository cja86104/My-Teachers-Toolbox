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
import { Calculator, Copy, Download } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface GradeCalculation {
  letterGrade: string;
  percentage: number;
  points: string;
}

export function GradeEntry() {
  const { toast } = useToast();
  const [calculationMode, setCalculationMode] = useState("percentage");
  const [totalPoints, setTotalPoints] = useState("");
  const [earnedPoints, setEarnedPoints] = useState("");
  const [percentage, setPercentage] = useState("");
  const [result, setResult] = useState<GradeCalculation | null>(null);

  // Batch grading
  const [batchScores, setBatchScores] = useState("");
  const [batchTotal, setBatchTotal] = useState("");
  const [batchResults, setBatchResults] = useState<string>("");

  const calculateGrade = (percent: number): string => {
    if (percent >= 90) return "A";
    if (percent >= 80) return "B";
    if (percent >= 70) return "C";
    if (percent >= 60) return "D";
    return "F";
  };

  const handleCalculate = () => {
    if (calculationMode === "percentage" && percentage) {
      const percent = parseFloat(percentage);
      setResult({
        letterGrade: calculateGrade(percent),
        percentage: percent,
        points: "N/A",
      });
    } else if (calculationMode === "points" && earnedPoints && totalPoints) {
      const earned = parseFloat(earnedPoints);
      const total = parseFloat(totalPoints);
      const percent = (earned / total) * 100;
      setResult({
        letterGrade: calculateGrade(percent),
        percentage: Math.round(percent * 10) / 10,
        points: `${earned}/${total}`,
      });
    } else {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
    }
  };

  const handleBatchCalculate = () => {
    if (!batchScores || !batchTotal) {
      toast({
        title: "Missing Information",
        description: "Please enter scores and total points",
        variant: "destructive",
      });
      return;
    }

    const total = parseFloat(batchTotal);
    const scores = batchScores
      .split(/[\n,]/)
      .map((s) => s.trim())
      .filter((s) => s);

    const results = scores.map((score) => {
      const earned = parseFloat(score);
      if (isNaN(earned)) return `${score}: Invalid`;
      const percent = Math.round((earned / total) * 1000) / 10;
      const letter = calculateGrade(percent);
      return `${earned}/${total} = ${percent}% (${letter})`;
    });

    setBatchResults(results.join("\n"));

    toast({
      title: "Batch Calculated!",
      description: `Processed ${results.length} grades`,
    });
  };

  const copyBatchResults = () => {
    navigator.clipboard.writeText(batchResults);
    toast({
      title: "Copied!",
      description: "Results copied to clipboard",
    });
  };

  return (
    <div className="space-y-6">
      <div className="grid md:grid-cols-2 gap-6">
        {/* Single Grade Calculator */}
        <Card className="bg-white/60 backdrop-blur-sm border-green-300/50 text-slate-900">
          <CardHeader>
            <CardTitle className="text-slate-900">
              Quick Grade Calculator
            </CardTitle>
            <CardDescription
              className="text-slate-900"
              className="text-slate-900"
            >
              Calculate letter grades from points or percentages
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label className="text-slate-900" className="text-slate-900">
                Calculation Mode
              </Label>
              <Select
                value={calculationMode}
                onValueChange={setCalculationMode}
              >
                <SelectTrigger className="bg-white/60 border-green-300/50 text-slate-900">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="percentage">From Percentage</SelectItem>
                  <SelectItem value="points">From Points</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {calculationMode === "percentage" ? (
              <div className="space-y-2">
                <Label className="text-slate-900" className="text-slate-900">
                  Percentage
                </Label>
                <Input
                  type="number"
                  value={percentage}
                  onChange={(e) => setPercentage(e.target.value)}
                  placeholder="e.g., 87.5"
                  className="bg-white/60 border-green-300/50 text-slate-900"
                />
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-slate-900" className="text-slate-900">
                    Points Earned
                  </Label>
                  <Input
                    type="number"
                    value={earnedPoints}
                    onChange={(e) => setEarnedPoints(e.target.value)}
                    placeholder="e.g., 42"
                    className="bg-white/60 border-green-300/50 text-slate-900"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-slate-900" className="text-slate-900">
                    Total Points
                  </Label>
                  <Input
                    type="number"
                    value={totalPoints}
                    onChange={(e) => setTotalPoints(e.target.value)}
                    placeholder="e.g., 50"
                    className="bg-white/60 border-green-300/50 text-slate-900"
                  />
                </div>
              </div>
            )}

            <Button
              onClick={handleCalculate}
              className="w-full bg-gradient-to-r from-green-500 to-teal-500 hover:from-green-600 hover:to-teal-600 text-slate-900"
            >
              <Calculator className="h-4 w-4 mr-2" />
              Calculate Grade
            </Button>

            {result && (
              <Card className="bg-gradient-to-r from-green-50 to-teal-50 border-green-200">
                <CardContent className="pt-6">
                  <div className="text-center">
                    <p className="text-6xl font-bold text-green-700 mb-2">
                      {result.letterGrade}
                    </p>
                    <p className="text-2xl text-slate-900 mb-1">
                      {result.percentage}%
                    </p>
                    {result.points !== "N/A" && (
                      <p className="text-sm text-slate-900">
                        {result.points} points
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}
          </CardContent>
        </Card>

        {/* Batch Grade Entry */}
        <Card className="bg-white/60 backdrop-blur-sm border-blue-300/50 text-slate-900">
          <CardHeader>
            <CardTitle className="text-slate-900">Batch Grade Entry</CardTitle>
            <CardDescription
              className="text-slate-900"
              className="text-slate-900"
            >
              Enter multiple scores at once (comma or line separated)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label className="text-slate-900" className="text-slate-900">
                Total Points Possible
              </Label>
              <Input
                type="number"
                value={batchTotal}
                onChange={(e) => setBatchTotal(e.target.value)}
                placeholder="e.g., 50"
                className="bg-white/60 border-blue-300/50 text-slate-900"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-slate-900" className="text-slate-900">
                Student Scores
              </Label>
              <textarea
                value={batchScores}
                onChange={(e) => setBatchScores(e.target.value)}
                placeholder="Enter scores (one per line or comma-separated):&#10;45&#10;48&#10;42&#10;50&#10;38"
                rows={8}
                className="w-full px-3 py-2 border border-blue-300/50 rounded-md bg-white/60 text-slate-900 font-mono text-sm text-slate-900"
              />
            </div>

            <Button
              onClick={handleBatchCalculate}
              className="w-full bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-slate-900"
            >
              <Calculator className="h-4 w-4 mr-2" />
              Calculate All Grades
            </Button>

            {batchResults && (
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <Label className="text-slate-900" className="text-slate-900">
                    Results
                  </Label>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={copyBatchResults}
                  >
                    <Copy className="h-4 w-4 mr-1" />
                    Copy
                  </Button>
                </div>
                <textarea
                  value={batchResults}
                  readOnly
                  rows={8}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md bg-slate-50 text-slate-900 font-mono text-sm text-slate-900"
                />
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Reference */}
      <Card className="bg-white/60 backdrop-blur-sm border-slate-200 text-slate-900">
        <CardHeader>
          <CardTitle className="text-slate-900">
            Grade Scale Reference
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="text-center p-4 bg-green-50 rounded-lg border-2 border-green-200">
              <p className="text-3xl font-bold text-green-700">A</p>
              <p className="text-sm text-slate-900">90-100%</p>
            </div>
            <div className="text-center p-4 bg-blue-50 rounded-lg border-2 border-blue-200">
              <p className="text-3xl font-bold text-blue-700">B</p>
              <p className="text-sm text-slate-900">80-89%</p>
            </div>
            <div className="text-center p-4 bg-yellow-50 rounded-lg border-2 border-yellow-200">
              <p className="text-3xl font-bold text-yellow-700">C</p>
              <p className="text-sm text-slate-900">70-79%</p>
            </div>
            <div className="text-center p-4 bg-orange-50 rounded-lg border-2 border-orange-200">
              <p className="text-3xl font-bold text-orange-700">D</p>
              <p className="text-sm text-slate-900">60-69%</p>
            </div>
            <div className="text-center p-4 bg-red-50 rounded-lg border-2 border-red-200">
              <p className="text-3xl font-bold text-red-700">F</p>
              <p className="text-sm text-slate-900">0-59%</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
