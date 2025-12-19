"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import { Plus, Trash2, Save, Eye } from "lucide-react";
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

interface CoverageAssignment {
  id: string;
  date: string;
  time: string;
  covering_teacher: string;
  absent_teacher: string;
  room: string;
  period: string;
  notes: string;
  created_at: string;
}

export function CoverageOrganizer({ profile }: { profile: Profile }) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(true);
  const [assignments, setAssignments] = useState<CoverageAssignment[]>([]);

  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [time, setTime] = useState("");
  const [coveringTeacher, setCoveringTeacher] = useState("");
  const [absentTeacher, setAbsentTeacher] = useState("");
  const [room, setRoom] = useState("");
  const [period, setPeriod] = useState("");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    loadAssignments();
  }, []);

  const loadAssignments = async () => {
    try {
      const response = await fetch("/api/emergency/coverage");
      const data = await response.json();
      setAssignments(data);
    } catch (error) {
      console.error("Failed to load assignments:", error);
    }
  };

  const handleSubmit = async () => {
    if (!coveringTeacher.trim() || !absentTeacher.trim()) {
      toast({
        title: "Missing Information",
        description: "Please fill in covering teacher and absent teacher",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/emergency/coverage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date,
          time,
          covering_teacher: coveringTeacher,
          absent_teacher: absentTeacher,
          room,
          period,
          notes,
        }),
      });

      if (!response.ok) throw new Error("Failed to submit");

      toast({
        title: "Coverage Logged",
        description: "Coverage assignment has been recorded",
      });

      // Reset form
      setTime("");
      setCoveringTeacher("");
      setAbsentTeacher("");
      setRoom("");
      setPeriod("");
      setNotes("");

      loadAssignments();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to log coverage",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            Coverage Organizer
          </h2>
          <p className="text-slate-900 mt-1">
            Track last-minute coverage assignments
          </p>
        </div>
        <Button
          onClick={() => setShowForm(!showForm)}
          className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-slate-900"
        >
          {showForm ? (
            <>
              <Eye className="h-4 w-4 mr-2" />
              View Assignments
            </>
          ) : (
            <>
              <Plus className="h-4 w-4 mr-2" />
              New Assignment
            </>
          )}
        </Button>
      </div>

      {showForm ? (
        <Card className="bg-white/60 backdrop-blur-sm border-blue-300/50 text-slate-900">
          <CardHeader>
            <CardTitle className="text-slate-900">
              Coverage Assignment
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label className="text-slate-900" className="text-slate-900">
                  Date *
                </Label>
                <Input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="bg-white/60 border-blue-300/50 text-slate-900"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-slate-900" className="text-slate-900">
                  Time/Period
                </Label>
                <Input
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  placeholder="8:00 AM or Period 3"
                  className="bg-white/60 border-blue-300/50 text-slate-900"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-slate-900" className="text-slate-900">
                  Period/Block
                </Label>
                <Input
                  value={period}
                  onChange={(e) => setPeriod(e.target.value)}
                  placeholder="Planning, Lunch duty, etc."
                  className="bg-white/60 border-blue-300/50 text-slate-900"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-slate-900" className="text-slate-900">
                  Covering Teacher *
                </Label>
                <Input
                  value={coveringTeacher}
                  onChange={(e) => setCoveringTeacher(e.target.value)}
                  placeholder="Who is providing coverage"
                  className="bg-white/60 border-blue-300/50 text-slate-900"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-slate-900" className="text-slate-900">
                  Absent Teacher *
                </Label>
                <Input
                  value={absentTeacher}
                  onChange={(e) => setAbsentTeacher(e.target.value)}
                  placeholder="Who is being covered for"
                  className="bg-white/60 border-blue-300/50 text-slate-900"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-slate-900" className="text-slate-900">
                Room/Location
              </Label>
              <Input
                value={room}
                onChange={(e) => setRoom(e.target.value)}
                placeholder="Room 205, Cafeteria, etc."
                className="bg-white/60 border-blue-300/50 text-slate-900"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-slate-900" className="text-slate-900">
                Notes
              </Label>
              <Textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Special instructions, materials needed, student concerns"
                rows={3}
                className="bg-white/60 border-blue-300/50 text-slate-900"
              />
            </div>

            <div className="flex justify-end">
              <Button
                onClick={handleSubmit}
                disabled={loading}
                className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-slate-900"
              >
                {loading ? (
                  <>Saving...</>
                ) : (
                  <>
                    <Save className="h-4 w-4 mr-2" />
                    Log Coverage
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {assignments.length === 0 ? (
            <Card className="bg-white/60 backdrop-blur-sm border-slate-200 text-slate-900">
              <CardContent className="py-12 text-center">
                <Users className="h-12 w-12 text-slate-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-slate-900 mb-2">
                  No Coverage Assignments
                </h3>
                <p className="text-slate-900 mb-4">
                  Coverage assignments will appear here once logged
                </p>
                <Button
                  onClick={() => setShowForm(true)}
                  className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-slate-900"
                >
                  Log First Assignment
                </Button>
              </CardContent>
            </Card>
          ) : (
            assignments.map((assignment) => (
              <Card
                key={assignment.id}
                className="bg-white/60 backdrop-blur-sm border-blue-300/50 text-slate-900"
              >
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-slate-900">
                        {assignment.covering_teacher} →{" "}
                        {assignment.absent_teacher}
                      </CardTitle>
                      <p className="text-sm text-slate-900 mt-1">
                        {new Date(assignment.date).toLocaleDateString()}
                        {assignment.time && ` at ${assignment.time}`}
                        {assignment.period && ` • ${assignment.period}`}
                      </p>
                    </div>
                    {assignment.room && (
                      <span className="px-3 py-1 bg-blue-100 text-blue-800 text-xs font-semibold rounded-full">
                        {assignment.room}
                      </span>
                    )}
                  </div>
                </CardHeader>
                {assignment.notes && (
                  <CardContent>
                    <p className="text-sm text-slate-900 whitespace-pre-line">
                      {assignment.notes}
                    </p>
                  </CardContent>
                )}
              </Card>
            ))
          )}
        </div>
      )}
    </div>
  );
}
