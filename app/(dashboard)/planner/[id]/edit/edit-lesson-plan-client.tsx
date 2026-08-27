"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Calendar, Save, X, RefreshCw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import type { Tables, Json } from "@/lib/types/database";

type LessonPlan = Tables<"lesson_plans">;
type SubjectLesson = Tables<"subject_lessons">;
type DailyLessonRow = Tables<"daily_lessons">;

// Helper types for Json fields
interface LessonFlowSection {
  section: string;
  duration_minutes: number;
  description?: string;
  teacher_actions?: string;
  student_actions?: string;
}

// Helper function to safely cast Json to LessonFlowSection[]
function asLessonFlow(value: Json | null | undefined): LessonFlowSection[] {
  if (!value || !Array.isArray(value)) return [];
  return value as unknown as LessonFlowSection[];
}

// Extended type for daily lessons with nested subjects
interface DailyLesson extends DailyLessonRow {
  subjects: SubjectLesson[];
}

interface EditLessonPlanClientProps {
  lessonPlan: LessonPlan;
  dailyLessons: DailyLesson[];
}

const DAY_ORDER: Record<string, number> = {
  Monday: 1,
  Tuesday: 2,
  Wednesday: 3,
  Thursday: 4,
  Friday: 5,
};

export function EditLessonPlanClient({
  lessonPlan,
  dailyLessons,
}: EditLessonPlanClientProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [regenerateDialogOpen, setRegenerateDialogOpen] = useState(false);
  const [regenerateTarget, setRegenerateTarget] = useState<{
    type: "day" | "subject";
    id: string;
  } | null>(null);

  const sortedDailyLessons = [...dailyLessons].sort(
    (a, b) => DAY_ORDER[a.day_of_week] - DAY_ORDER[b.day_of_week],
  );

  const [editedLessons, setEditedLessons] = useState(sortedDailyLessons);

  const updateMorningRoutine = (dayId: string, value: string) => {
    setEditedLessons(
      editedLessons.map((day) =>
        day.id === dayId ? { ...day, morning_routine: value } : day,
      ),
    );
  };

  const updateClosingRoutine = (dayId: string, value: string) => {
    setEditedLessons(
      editedLessons.map((day) =>
        day.id === dayId ? { ...day, closing_routine: value } : day,
      ),
    );
  };

  const updateSubjectField = (
    dayId: string,
    subjectId: string,
    field: keyof SubjectLesson,
    value: SubjectLesson[keyof SubjectLesson],
  ) => {
    setEditedLessons(
      editedLessons.map((day) =>
        day.id === dayId
          ? {
              ...day,
              subjects: day.subjects.map((subject) =>
                subject.id === subjectId
                  ? { ...subject, [field]: value }
                  : subject,
              ),
            }
          : day,
      ),
    );
  };

  const updateLessonFlowSection = (
    dayId: string,
    subjectId: string,
    sectionIndex: number,
    field: string,
    value: string,
  ) => {
    setEditedLessons(
      editedLessons.map((day) =>
        day.id === dayId
          ? {
              ...day,
              subjects: day.subjects.map((subject) =>
                subject.id === subjectId
                  ? {
                      ...subject,
                      lesson_flow:
                        asLessonFlow(subject.lesson_flow).map((section, idx) =>
                          idx === sectionIndex
                            ? { ...section, [field]: value }
                            : section,
                        ) as unknown as Json,
                    }
                  : subject,
              ),
            }
          : day,
      ),
    );
  };

  /**
   * Saves every day and every subject in the plan.
   *
   * Each fetch is checked. Both calls used to be awaited without looking at
   * `response.ok`, and then an unconditional "Saved!" toast fired — so a 400
   * from update-subject (which is what a regenerated lesson used to produce)
   * told the teacher her week was saved when nothing had been written. A save
   * that fails has to say so; that is the whole point of the button.
   */
  const handleSave = async () => {
    setLoading(true);

    const failed: string[] = [];

    const save = async (url: string, body: unknown, label: string) => {
      try {
        const response = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        if (!response.ok) failed.push(label);
      } catch {
        failed.push(label);
      }
    };

    try {
      for (const day of editedLessons) {
        await save(
          `/api/planner/update-day`,
          {
            id: day.id,
            morning_routine: day.morning_routine,
            closing_routine: day.closing_routine,
          },
          day.day_of_week,
        );

        for (const subject of day.subjects) {
          await save(
            `/api/planner/update-subject`,
            {
              id: subject.id,
              subject: subject.subject,
              duration_minutes: subject.duration_minutes,
              standards: subject.standards,
              objectives: subject.objectives,
              materials: subject.materials,
              lesson_flow: subject.lesson_flow,
              differentiation: subject.differentiation,
              assessment: subject.assessment,
              homework: subject.homework,
              notes: subject.notes,
            },
            `${day.day_of_week} — ${subject.subject}`,
          );
        }
      }

      if (failed.length > 0) {
        // Stay on the page. Navigating away from unsaved edits would lose them.
        toast({
          title: "Some changes did not save",
          description: `${failed.join(", ")}. Your edits are still here — please try again.`,
          variant: "destructive",
        });
        return;
      }

      toast({
        title: "Saved!",
        description: "Your changes have been saved",
      });

      router.push(`/planner/${lessonPlan.id}`);
    } finally {
      setLoading(false);
    }
  };

  const handleRegenerateDay = async (dayId: string) => {
    setLoading(true);
    try {
      const day = editedLessons.find((d) => d.id === dayId);
      if (!day) return;

      const response = await fetch("/api/planner/regenerate-day", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lesson_plan_id: lessonPlan.id,
          day_id: dayId,
          day_of_week: day.day_of_week,
          date: day.date,
          grade_level: lessonPlan.grade_level,
        }),
      });

      if (!response.ok) throw new Error("Failed to regenerate");

      toast({
        title: "Regenerated!",
        description: `${day.day_of_week} has been regenerated`,
      });

      router.refresh();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to regenerate day",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
      setRegenerateDialogOpen(false);
    }
  };

  const handleRegenerateSubject = async (dayId: string, subjectId: string) => {
    setLoading(true);
    try {
      const day = editedLessons.find((d) => d.id === dayId);
      const subject = day?.subjects.find((s) => s.id === subjectId);
      if (!day || !subject) return;

      const response = await fetch("/api/planner/regenerate-subject", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject_id: subjectId,
          day_of_week: day.day_of_week,
          subject_name: subject.subject,
          duration_minutes: subject.duration_minutes,
          grade_level: lessonPlan.grade_level,
        }),
      });

      if (!response.ok) throw new Error("Failed to regenerate");

      toast({
        title: "Regenerated!",
        description: `${subject.subject} has been regenerated`,
      });

      router.refresh();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to regenerate subject",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
      setRegenerateDialogOpen(false);
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-br from-blue-400 to-sky-400 rounded-lg shadow-md">
            <Calendar className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-slate-900">
              Edit Week Plan
            </h1>
            <p className="text-slate-700">
              Week of{" "}
              {new Date(lessonPlan.week_start_date).toLocaleDateString()} •
              Grade {lessonPlan.grade_level}
            </p>
          </div>
        </div>

        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => router.push(`/planner/${lessonPlan.id}`)}
            disabled={loading}
            className="border-slate-300 bg-white text-slate-900"
          >
            <X className="h-4 w-4 mr-2" />
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            disabled={loading}
            className="bg-gradient-to-r from-blue-500 to-sky-500 hover:from-blue-600 hover:to-sky-600 text-white"
          >
            <Save className="h-4 w-4 mr-2" />
            Save Changes
          </Button>
        </div>
      </div>

      <div className="space-y-4">
        {editedLessons.map((day) => (
          <Card
            key={day.id}
            className="bg-white/60 backdrop-blur-sm"
          >
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-slate-900">
                  {day.day_of_week}
                </CardTitle>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setRegenerateTarget({ type: "day", id: day.id });
                    setRegenerateDialogOpen(true);
                  }}
                  disabled={loading}
                  className="border-blue-300 text-blue-700 hover:bg-blue-50"
                >
                  <RefreshCw className="h-4 w-4 mr-1" />
                  Regenerate Day
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label className="text-slate-900">Morning Routine</Label>
                <Textarea
                  value={day.morning_routine || ""}
                  onChange={(e) => updateMorningRoutine(day.id, e.target.value)}
                  rows={3}
                  className="bg-white/60 border-blue-300/50 text-slate-900"
                />
              </div>

              {day.subjects.map((subject) => (
                <Card key={subject.id} className="bg-white">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg text-slate-900">
                        {subject.subject}
                      </CardTitle>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setRegenerateTarget({
                            type: "subject",
                            id: subject.id,
                          });
                          setRegenerateDialogOpen(true);
                        }}
                        disabled={loading}
                        className="border-blue-300 text-blue-700 hover:bg-blue-50"
                      >
                        <RefreshCw className="h-4 w-4 mr-1" />
                        Regenerate
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label className="text-slate-900">Subject Name</Label>
                        <Input
                          value={subject.subject}
                          onChange={(e) =>
                            updateSubjectField(
                              day.id,
                              subject.id,
                              "subject",
                              e.target.value,
                            )
                          }
                          className="bg-white/60 border-blue-300/50 text-slate-900"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-slate-900">
                          Duration (minutes)
                        </Label>
                        <Input
                          type="number"
                          value={subject.duration_minutes}
                          onChange={(e) =>
                            updateSubjectField(
                              day.id,
                              subject.id,
                              "duration_minutes",
                              parseInt(e.target.value),
                            )
                          }
                          className="bg-white/60 border-blue-300/50 text-slate-900"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-slate-900">Assessment</Label>
                      <Textarea
                        value={subject.assessment || ""}
                        onChange={(e) =>
                          updateSubjectField(
                            day.id,
                            subject.id,
                            "assessment",
                            e.target.value,
                          )
                        }
                        rows={2}
                        className="bg-white/60 border-blue-300/50 text-slate-900"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label className="text-slate-900">Homework</Label>
                      <Textarea
                        value={subject.homework || ""}
                        onChange={(e) =>
                          updateSubjectField(
                            day.id,
                            subject.id,
                            "homework",
                            e.target.value,
                          )
                        }
                        rows={2}
                        className="bg-white/60 border-blue-300/50 text-slate-900"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label className="text-slate-900">Teacher Notes</Label>
                      <Textarea
                        value={subject.notes || ""}
                        onChange={(e) =>
                          updateSubjectField(
                            day.id,
                            subject.id,
                            "notes",
                            e.target.value,
                          )
                        }
                        rows={2}
                        className="bg-white/60 border-blue-300/50 text-slate-900"
                      />
                    </div>

                    {asLessonFlow(subject.lesson_flow).length > 0 && (
                      <div className="space-y-3">
                        <Label className="text-slate-900 font-semibold">
                          Lesson Flow
                        </Label>
                        {asLessonFlow(subject.lesson_flow).map(
                          (section, idx) => (
                            <Card key={idx} className="bg-slate-50">
                              <CardContent className="pt-4 space-y-2">
                                <div className="space-y-2">
                                  <Label className="text-sm text-slate-900">
                                    {section.section}
                                  </Label>
                                  <Textarea
                                    value={section.description || ""}
                                    onChange={(e) =>
                                      updateLessonFlowSection(
                                        day.id,
                                        subject.id,
                                        idx,
                                        "description",
                                        e.target.value,
                                      )
                                    }
                                    rows={2}
                                    className="bg-white text-slate-900 text-sm"
                                  />
                                </div>
                              </CardContent>
                            </Card>
                          ),
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}

              <div className="space-y-2">
                <Label className="text-slate-900">Closing Routine</Label>
                <Textarea
                  value={day.closing_routine || ""}
                  onChange={(e) => updateClosingRoutine(day.id, e.target.value)}
                  rows={3}
                  className="bg-white/60 border-blue-300/50 text-slate-900"
                />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <AlertDialog
        open={regenerateDialogOpen}
        onOpenChange={setRegenerateDialogOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Regenerate with AI?</AlertDialogTitle>
            <AlertDialogDescription>
              This will use AI to regenerate this{" "}
              {regenerateTarget?.type === "day" ? "entire day" : "subject"}.
              Your current edits will be replaced. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (regenerateTarget?.type === "day") {
                  handleRegenerateDay(regenerateTarget.id);
                } else if (regenerateTarget?.type === "subject") {
                  const day = editedLessons.find((d) =>
                    d.subjects.some((s) => s.id === regenerateTarget.id),
                  );
                  if (day) handleRegenerateSubject(day.id, regenerateTarget.id);
                }
              }}
              className="bg-blue-500 hover:bg-blue-600"
            >
              Regenerate
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
