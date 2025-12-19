"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import { Plus, Trash2, FileDown } from "lucide-react";

interface Student {
  id: string;
  name: string;
  notes: string;
}

interface ClassSnapshotFormProps {
  profile: {
    id: string;
    grade_level: string | null;
  };
}

export function ClassSnapshotForm({ profile }: ClassSnapshotFormProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [students, setStudents] = useState<Student[]>([
    { id: "1", name: "", notes: "" },
  ]);
  const [classroomHelpers, setClassroomHelpers] = useState("");
  const [seatingChart, setSeatingChart] = useState("");
  const [keyRoutines, setKeyRoutines] = useState("");
  const [emergencyContacts, setEmergencyContacts] = useState("");

  const addStudent = () => {
    setStudents([
      ...students,
      { id: Date.now().toString(), name: "", notes: "" },
    ]);
  };

  const removeStudent = (id: string) => {
    setStudents(students.filter((s) => s.id !== id));
  };

  const updateStudent = (
    id: string,
    field: "name" | "notes",
    value: string,
  ) => {
    setStudents(
      students.map((s) => (s.id === id ? { ...s, [field]: value } : s)),
    );
  };

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/emergency/class-snapshot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          grade_level: profile.grade_level,
          students: students.filter((s) => s.name.trim()),
          classroom_helpers: classroomHelpers,
          seating_chart: seatingChart,
          key_routines: keyRoutines,
          emergency_contacts: emergencyContacts,
        }),
      });

      if (!response.ok) throw new Error("Failed to generate");

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `class-snapshot-${new Date().toISOString().split("T")[0]}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast({
        title: "Success!",
        description: "Class snapshot generated and downloaded",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate class snapshot",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="bg-white/60 backdrop-blur-sm border-orange-300/50 text-slate-900">
        <CardHeader>
          <CardTitle className="text-slate-900">Student Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {students.map((student, index) => (
            <div key={student.id} className="flex gap-3 items-start">
              <div className="flex-1 grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label className="text-slate-900" className="text-slate-900">
                    Student Name
                  </Label>
                  <Input
                    value={student.name}
                    onChange={(e) =>
                      updateStudent(student.id, "name", e.target.value)
                    }
                    placeholder="Full name"
                    className="bg-white/60 border-orange-300/50 text-slate-900"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-slate-900" className="text-slate-900">
                    Quick Notes
                  </Label>
                  <Input
                    value={student.notes}
                    onChange={(e) =>
                      updateStudent(student.id, "notes", e.target.value)
                    }
                    placeholder="Allergies, needs, helper role, etc."
                    className="bg-white/60 border-orange-300/50 text-slate-900"
                  />
                </div>
              </div>
              {students.length > 1 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => removeStudent(student.id)}
                  className="mt-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              )}
            </div>
          ))}
          <Button
            type="button"
            variant="outline"
            onClick={addStudent}
            className="w-full border-orange-300 text-orange-700 hover:bg-orange-50"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Student
          </Button>
        </CardContent>
      </Card>

      <Card className="bg-white/60 backdrop-blur-sm border-rose-300/50 text-slate-900">
        <CardHeader>
          <CardTitle className="text-slate-900">Classroom Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label className="text-slate-900" className="text-slate-900">
              Classroom Helpers
            </Label>
            <Textarea
              value={classroomHelpers}
              onChange={(e) => setClassroomHelpers(e.target.value)}
              placeholder="Line leader, door holder, paper passer, etc."
              rows={3}
              className="bg-white/60 border-rose-300/50 text-slate-900"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-slate-900" className="text-slate-900">
              Seating Chart Notes
            </Label>
            <Textarea
              value={seatingChart}
              onChange={(e) => setSeatingChart(e.target.value)}
              placeholder="Table groups, special seating arrangements, behavior considerations"
              rows={3}
              className="bg-white/60 border-rose-300/50 text-slate-900"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-slate-900" className="text-slate-900">
              Key Routines
            </Label>
            <Textarea
              value={keyRoutines}
              onChange={(e) => setKeyRoutines(e.target.value)}
              placeholder="Morning routine, bathroom breaks, dismissal, attention signals"
              rows={4}
              className="bg-white/60 border-rose-300/50 text-slate-900"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-slate-900" className="text-slate-900">
              Emergency Contacts
            </Label>
            <Textarea
              value={emergencyContacts}
              onChange={(e) => setEmergencyContacts(e.target.value)}
              placeholder="Principal, nurse, neighboring teacher, office extension"
              rows={3}
              className="bg-white/60 border-rose-300/50 text-slate-900"
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-3">
        <Button
          onClick={handleGenerate}
          disabled={
            loading || students.filter((s) => s.name.trim()).length === 0
          }
          className="bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-slate-900"
        >
          {loading ? (
            <>Generating...</>
          ) : (
            <>
              <FileDown className="h-4 w-4 mr-2" />
              Generate Class Snapshot PDF
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
