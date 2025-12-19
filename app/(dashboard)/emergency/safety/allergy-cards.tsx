"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import { Plus, Trash2, FileDown, AlertTriangle } from "lucide-react";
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

interface Student {
  id: string;
  name: string;
  photo_url?: string;
  allergies: string;
  severity: string;
  emergency_contact: string;
  emergency_phone: string;
  medications: string;
  special_instructions: string;
}

export function AllergyCards({ profile }: { profile: Profile }) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [students, setStudents] = useState<Student[]>([
    {
      id: "1",
      name: "",
      allergies: "",
      severity: "severe",
      emergency_contact: "",
      emergency_phone: "",
      medications: "",
      special_instructions: "",
    },
  ]);

  const addStudent = () => {
    setStudents([
      ...students,
      {
        id: Date.now().toString(),
        name: "",
        allergies: "",
        severity: "severe",
        emergency_contact: "",
        emergency_phone: "",
        medications: "",
        special_instructions: "",
      },
    ]);
  };

  const removeStudent = (id: string) => {
    setStudents(students.filter((s) => s.id !== id));
  };

  const updateStudent = (id: string, field: keyof Student, value: string) => {
    setStudents(
      students.map((s) => (s.id === id ? { ...s, [field]: value } : s)),
    );
  };

  const handleGenerate = async () => {
    const validStudents = students.filter(
      (s) => s.name.trim() && s.allergies.trim(),
    );

    if (validStudents.length === 0) {
      toast({
        title: "Missing Information",
        description: "Please add at least one student with name and allergies",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/emergency/allergy-cards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          grade_level: profile.grade_level,
          students: validStudents,
        }),
      });

      if (!response.ok) throw new Error("Failed to generate");

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `allergy-cards-${new Date().toISOString().split("T")[0]}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast({
        title: "Success!",
        description: "Allergy cards generated and downloaded",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate allergy cards",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">
          Allergy & Medical Cards
        </h2>
        <p className="text-slate-900 mt-1">
          Critical student medical information at a glance
        </p>
      </div>

      <div className="bg-gradient-to-r from-amber-50 to-yellow-50 border-l-4 border-amber-500 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 text-amber-600 mt-0.5" />
          <div>
            <h3 className="font-semibold text-amber-900">Keep Accessible</h3>
            <p className="text-sm text-amber-800 mt-1">
              Post these cards where any adult can find them quickly - by your
              desk, in sub folder, and near emergency supplies. Include photos
              if possible.
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {students.map((student, index) => (
          <Card
            key={student.id}
            className="bg-white/60 backdrop-blur-sm border-amber-300/50 text-slate-900"
          >
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle className="text-slate-900">
                  Student {index + 1}
                </CardTitle>
                {students.length > 1 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeStudent(student.id)}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-slate-900" className="text-slate-900">
                    Student Name *
                  </Label>
                  <Input
                    value={student.name}
                    onChange={(e) =>
                      updateStudent(student.id, "name", e.target.value)
                    }
                    placeholder="Full name"
                    className="bg-white/60 border-amber-300/50 text-slate-900"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-slate-900" className="text-slate-900">
                    Severity Level *
                  </Label>
                  <Select
                    value={student.severity}
                    onValueChange={(value) =>
                      updateStudent(student.id, "severity", value)
                    }
                  >
                    <SelectTrigger className="bg-white/60 border-amber-300/50 text-slate-900">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="severe">
                        Severe (Life-threatening)
                      </SelectItem>
                      <SelectItem value="moderate">Moderate</SelectItem>
                      <SelectItem value="mild">Mild</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-slate-900" className="text-slate-900">
                  Allergies *
                </Label>
                <Input
                  value={student.allergies}
                  onChange={(e) =>
                    updateStudent(student.id, "allergies", e.target.value)
                  }
                  placeholder="Peanuts, tree nuts, eggs, dairy, etc."
                  className="bg-white/60 border-amber-300/50 text-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-slate-900" className="text-slate-900">
                    Emergency Contact
                  </Label>
                  <Input
                    value={student.emergency_contact}
                    onChange={(e) =>
                      updateStudent(
                        student.id,
                        "emergency_contact",
                        e.target.value,
                      )
                    }
                    placeholder="Parent/Guardian name"
                    className="bg-white/60 border-amber-300/50 text-slate-900"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-slate-900" className="text-slate-900">
                    Emergency Phone
                  </Label>
                  <Input
                    value={student.emergency_phone}
                    onChange={(e) =>
                      updateStudent(
                        student.id,
                        "emergency_phone",
                        e.target.value,
                      )
                    }
                    placeholder="(555) 123-4567"
                    className="bg-white/60 border-amber-300/50 text-slate-900"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-slate-900" className="text-slate-900">
                  Medications/EpiPen Location
                </Label>
                <Input
                  value={student.medications}
                  onChange={(e) =>
                    updateStudent(student.id, "medications", e.target.value)
                  }
                  placeholder="EpiPen in nurse's office, Benadryl as needed"
                  className="bg-white/60 border-amber-300/50 text-slate-900"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-slate-900" className="text-slate-900">
                  Special Instructions
                </Label>
                <Textarea
                  value={student.special_instructions}
                  onChange={(e) =>
                    updateStudent(
                      student.id,
                      "special_instructions",
                      e.target.value,
                    )
                  }
                  placeholder="Cannot be near peanut products, check all food labels, keep EpiPen within reach during lunch"
                  rows={3}
                  className="bg-white/60 border-amber-300/50 text-slate-900"
                />
              </div>
            </CardContent>
          </Card>
        ))}

        <Button
          type="button"
          variant="outline"
          onClick={addStudent}
          className="w-full border-amber-300 text-amber-700 hover:bg-amber-50"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Another Student
        </Button>
      </div>

      <div className="flex justify-end">
        <Button
          onClick={handleGenerate}
          disabled={loading}
          className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-900"
        >
          {loading ? (
            <>Generating...</>
          ) : (
            <>
              <FileDown className="h-4 w-4 mr-2" />
              Generate Allergy Cards
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
