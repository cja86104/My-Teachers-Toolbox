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
import { Wind, Loader2, Sparkles } from "lucide-react";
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

interface Strategy {
  title: string;
  duration: string;
  description: string;
}

export function CalmingStrategies({ profile }: { profile: Profile }) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [situation, setSituation] = useState("anxiety");
  const [timeAvailable, setTimeAvailable] = useState("5");
  const [strategies, setStrategies] = useState<Strategy[]>([]);

  const handleGenerate = async () => {
    setLoading(true);
    setStrategies([]);

    try {
      const response = await fetch("/api/emergency/calming-strategies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          grade_level: profile.grade_level || "Elementary",
          situation,
          time_available: timeAvailable,
        }),
      });

      if (!response.ok) throw new Error("Failed to generate");

      const data = await response.json();
      setStrategies(data.strategies);

      toast({
        title: "Strategies Generated!",
        description: "Calming techniques ready to use",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate strategies. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="bg-white/60 backdrop-blur-sm border-teal-300/50">
        <CardHeader>
          <CardTitle className="text-slate-900">
            Calming Strategy Generator
          </CardTitle>
          <CardDescription className="text-slate-900">
            Get quick, age-appropriate calming techniques for any situation
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-slate-900">Situation *</Label>
              <Select value={situation} onValueChange={setSituation}>
                <SelectTrigger aria-label="Strategy Type" className="bg-white/60 border-teal-300/50 text-slate-900">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="anxiety">Anxiety/Worry</SelectItem>
                  <SelectItem value="anger">Anger/Frustration</SelectItem>
                  <SelectItem value="overwhelm">Overwhelmed</SelectItem>
                  <SelectItem value="sadness">Sadness</SelectItem>
                  <SelectItem value="hyperactive">
                    High Energy/Hyperactive
                  </SelectItem>
                  <SelectItem value="shutdown">Shutdown/Withdrawn</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-slate-900">Time Available *</Label>
              <Select value={timeAvailable} onValueChange={setTimeAvailable}>
                <SelectTrigger aria-label="Strategy Type" className="bg-white/60 border-teal-300/50 text-slate-900">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1 minute</SelectItem>
                  <SelectItem value="2">2 minutes</SelectItem>
                  <SelectItem value="5">5 minutes</SelectItem>
                  <SelectItem value="10">10 minutes</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button
            onClick={handleGenerate}
            disabled={loading}
            className="w-full bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600 text-white"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Generating Strategies...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4 mr-2" />
                Get Calming Strategies
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {strategies.length > 0 && (
        <div className="grid md:grid-cols-3 gap-6">
          {strategies.map((strategy, index) => (
            <Card
              key={index}
              className="bg-white/60 backdrop-blur-sm border-teal-200"
            >
              <CardHeader>
                <CardTitle className="text-slate-900 text-lg flex items-center gap-2">
                  <Wind className="h-5 w-5 text-teal-600" />
                  {strategy.title}
                </CardTitle>
                <p className="text-xs text-teal-700 font-semibold">
                  {strategy.duration}
                </p>
              </CardHeader>
              <CardContent>
                <p className="text-slate-900 text-sm whitespace-pre-line">
                  {strategy.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
