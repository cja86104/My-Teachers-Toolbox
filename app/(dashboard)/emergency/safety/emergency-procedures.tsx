"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import {
  FileDown,
  Flame,
  Lock,
  Heart as HeartPulse,
  AlertCircle,
  Save,
  Plus,
  Trash2,
  Edit2,
  Check,
  X,
  Loader2,
} from "lucide-react";

interface Profile {
  id: string;
  grade_level: string | null;
}

interface ProcedureCategory {
  title: string;
  steps: string[];
}

const DEFAULT_PROCEDURES = {
  fire: {
    title: "Fire Drill / Fire Emergency",
    steps: [
      "Stop, drop, and roll if on fire",
      "Line up at door quietly",
      "Walk to designated meeting spot on field",
      "Stay with class, take attendance",
      "Wait for all-clear from administration",
    ],
  },
  lockdown: {
    title: "Lockdown Procedure",
    steps: [
      "Lock classroom door immediately",
      "Turn off lights",
      "Move students away from doors/windows",
      "Silence all phones and devices",
      "Remain quiet until all-clear announcement",
    ],
  },
  medical: {
    title: "Medical Emergency",
    steps: [
      "Call office immediately (ext 100)",
      "Do NOT move injured student",
      "Send reliable student for help if phone unavailable",
      "Keep other students calm and away from scene",
      "Follow nurse/admin instructions",
    ],
  },
  allergy: {
    title: "Severe Allergic Reaction",
    steps: [
      "Call 911 and office immediately",
      "Use student's EpiPen if available (outer thigh)",
      "Have student lie down, elevate feet",
      "Monitor breathing and consciousness",
      "Second dose may be given after 5-10 minutes",
    ],
  },
};

export function EmergencyProcedures({ profile }: { profile: Profile }) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);

  const [procedures, setProcedures] = useState<Record<string, ProcedureCategory>>(DEFAULT_PROCEDURES);
  const [editingStep, setEditingStep] = useState<{ category: string; index: number } | null>(null);
  const [editValue, setEditValue] = useState("");

  // Load saved procedures on mount
  useEffect(() => {
    loadProcedures();
  }, []);

  const loadProcedures = async () => {
    try {
      const response = await fetch("/api/emergency/saved-procedures");
      if (response.ok) {
        const data = await response.json();
        if (data.procedures && Object.keys(data.procedures).length > 0) {
          setProcedures(data.procedures);
        }
      }
    } catch (error) {
      console.error("Failed to load procedures:", error);
    } finally {
      setLoading(false);
    }
  };

  const saveProcedures = async () => {
    setSaving(true);
    try {
      const response = await fetch("/api/emergency/saved-procedures", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ procedures }),
      });

      if (!response.ok) throw new Error("Failed to save");

      toast({
        title: "Saved!",
        description: "Emergency procedures have been saved",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save procedures",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (category: string, index: number, value: string) => {
    setEditingStep({ category, index });
    setEditValue(value);
  };

  const saveEdit = () => {
    if (!editingStep) return;
    const { category, index } = editingStep;
    setProcedures((prev) => ({
      ...prev,
      [category]: {
        ...prev[category],
        steps: prev[category].steps.map((step, i) => (i === index ? editValue : step)),
      },
    }));
    setEditingStep(null);
    setEditValue("");
  };

  const cancelEdit = () => {
    setEditingStep(null);
    setEditValue("");
  };

  const addStep = (category: string) => {
    setProcedures((prev) => ({
      ...prev,
      [category]: {
        ...prev[category],
        steps: [...prev[category].steps, "New step - click to edit"],
      },
    }));
  };

  const deleteStep = (category: string, index: number) => {
    setProcedures((prev) => ({
      ...prev,
      [category]: {
        ...prev[category],
        steps: prev[category].steps.filter((_, i) => i !== index),
      },
    }));
  };

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const response = await fetch("/api/emergency/procedures", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          grade_level: profile.grade_level,
          fire: procedures.fire.steps.join("\n"),
          lockdown: procedures.lockdown.steps.join("\n"),
          medical: procedures.medical.steps.join("\n"),
          allergy: procedures.allergy.steps.join("\n"),
        }),
      });

      if (!response.ok) throw new Error("Failed to generate");

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `emergency-procedures-${new Date().toISOString().split("T")[0]}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast({
        title: "Success!",
        description: "Emergency procedures cards generated and downloaded",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate procedures",
        variant: "destructive",
      });
    } finally {
      setGenerating(false);
    }
  };

  const renderProcedureCard = (
    category: string,
    icon: React.ReactNode,
    colorClasses: { border: string; badge: string; iconColor: string }
  ) => {
    const proc = procedures[category];
    if (!proc) return null;

    return (
      <Card className={`bg-white/60 backdrop-blur-sm ${colorClasses.border}`}>
        <CardHeader>
          <CardTitle className="text-slate-900 flex items-center gap-2">
            {icon}
            {proc.title}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <Label className="text-slate-700 text-sm">Click any step to edit</Label>
          <ol className="space-y-2 mt-2">
            {proc.steps.map((step, index) => (
              <li key={index} className="flex items-start gap-2 group">
                <span
                  className={`${colorClasses.badge} text-white rounded-full w-6 h-6 flex items-center justify-center text-xs flex-shrink-0 mt-0.5`}
                >
                  {index + 1}
                </span>
                {editingStep?.category === category && editingStep?.index === index ? (
                  <div className="flex-1 flex gap-1">
                    <Input
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      className="flex-1 h-8 text-sm bg-white border-slate-300"
                      autoFocus
                      onKeyDown={(e) => {
                        if (e.key === "Enter") saveEdit();
                        if (e.key === "Escape") cancelEdit();
                      }}
                    />
                    <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-green-600" onClick={saveEdit}>
                      <Check className="h-4 w-4" />
                    </Button>
                    <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-red-600" onClick={cancelEdit}>
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ) : (
                  <div className="flex-1 flex items-center justify-between">
                    <span
                      className="text-slate-800 text-sm cursor-pointer hover:text-orange-600 flex-1"
                      onClick={() => startEdit(category, index, step)}
                    >
                      {step}
                    </span>
                    <div className="opacity-0 group-hover:opacity-100 flex gap-1 ml-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-6 w-6 p-0 text-slate-500 hover:text-orange-600"
                        onClick={() => startEdit(category, index, step)}
                      >
                        <Edit2 className="h-3 w-3" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-6 w-6 p-0 text-slate-500 hover:text-red-600"
                        onClick={() => deleteStep(category, index)}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ol>
          <Button
            size="sm"
            variant="ghost"
            className="mt-3 text-slate-600 hover:text-orange-600"
            onClick={() => addStep(category)}
          >
            <Plus className="h-4 w-4 mr-1" />
            Add Step
          </Button>
        </CardContent>
      </Card>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-orange-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Emergency Procedures</h2>
          <p className="text-slate-600 mt-1">Quick-reference cards for critical situations</p>
        </div>
        <Button
          onClick={saveProcedures}
          disabled={saving}
          className="bg-orange-500 hover:bg-orange-600 text-white"
        >
          {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
          Save Changes
        </Button>
      </div>

      <div className="bg-gradient-to-r from-red-50 to-orange-50 border-l-4 border-red-500 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-red-600 mt-0.5" />
          <div>
            <h3 className="font-semibold text-red-900">Print and Post</h3>
            <p className="text-sm text-red-800 mt-1">
              Print these cards and keep copies by your desk, near the door, and in your sub folder. Make sure
              substitutes and support staff can find them quickly.
            </p>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {renderProcedureCard("fire", <Flame className="h-5 w-5 text-red-600" />, {
          border: "border-red-200",
          badge: "bg-red-500",
          iconColor: "text-red-600",
        })}

        {renderProcedureCard("lockdown", <Lock className="h-5 w-5 text-orange-600" />, {
          border: "border-orange-200",
          badge: "bg-orange-500",
          iconColor: "text-orange-600",
        })}

        {renderProcedureCard("medical", <HeartPulse className="h-5 w-5 text-pink-600" />, {
          border: "border-pink-200",
          badge: "bg-pink-500",
          iconColor: "text-pink-600",
        })}

        {renderProcedureCard("allergy", <AlertCircle className="h-5 w-5 text-purple-600" />, {
          border: "border-purple-200",
          badge: "bg-purple-500",
          iconColor: "text-purple-600",
        })}
      </div>

      <div className="flex justify-end">
        <Button
          onClick={handleGenerate}
          disabled={generating}
          className="bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 text-white"
        >
          {generating ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <FileDown className="h-4 w-4 mr-2" />
              Generate Printable Cards
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
