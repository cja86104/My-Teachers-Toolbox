"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import { Plus, Sparkles, Trash2, ChevronDown, ChevronUp } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface WeekPlannerFormProps {
  profile: {
    id: string;
    grade_level: string | null;
    school_name: string | null;
  };
}

interface DaySubject {
  id: string;
  name: string;
  duration: number;
  standards: string;
  objectives: string;
  notes: string;
}

interface DayPlan {
  day: string;
  date: string;
  subjects: DaySubject[];
  expanded: boolean;
}

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

export function WeekPlannerForm({ profile }: WeekPlannerFormProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [subjectIdCounter, setSubjectIdCounter] = useState(0);

  const getNextMonday = () => {
    const today = new Date();
    const dayOfWeek = today.getDay();
    const daysUntilMonday =
      dayOfWeek === 0 ? 1 : dayOfWeek === 1 ? 0 : 8 - dayOfWeek;
    const nextMonday = new Date(today);
    nextMonday.setDate(today.getDate() + daysUntilMonday);
    return nextMonday.toISOString().split("T")[0];
  };

  const getDatesForWeek = (startDate: string): string[] => {
    const dates: string[] = [];
    const start = new Date(startDate);
    for (let i = 0; i < 5; i++) {
      const date = new Date(start);
      date.setDate(start.getDate() + i);
      dates.push(date.toISOString().split("T")[0]);
    }
    return dates;
  };

  const [weekStartDate, setWeekStartDate] = useState(getNextMonday());
  const weekDates = getDatesForWeek(weekStartDate);

  const [dayPlans, setDayPlans] = useState<DayPlan[]>(
    DAYS.map((day, idx) => ({
      day,
      date: weekDates[idx],
      subjects: [],
      expanded: idx === 0, // Monday expanded by default
    })),
  );

  const handleWeekStartChange = (newDate: string) => {
    setWeekStartDate(newDate);
    const newDates = getDatesForWeek(newDate);
    setDayPlans(
      dayPlans.map((plan, idx) => ({
        ...plan,
        date: newDates[idx],
      })),
    );
  };

  const toggleDay = (dayIndex: number) => {
    setDayPlans(
      dayPlans.map((plan, idx) =>
        idx === dayIndex ? { ...plan, expanded: !plan.expanded } : plan,
      ),
    );
  };

  const addSubject = (dayIndex: number) => {
    const newSubject: DaySubject = {
      id: `subject-${subjectIdCounter}`,
      name: "",
      duration: 45,
      standards: "",
      objectives: "",
      notes: "",
    };
    setSubjectIdCounter(subjectIdCounter + 1);

    setDayPlans(
      dayPlans.map((plan, idx) =>
        idx === dayIndex
          ? { ...plan, subjects: [...plan.subjects, newSubject] }
          : plan,
      ),
    );
  };

  const removeSubject = (dayIndex: number, subjectId: string) => {
    setDayPlans(
      dayPlans.map((plan, idx) =>
        idx === dayIndex
          ? {
              ...plan,
              subjects: plan.subjects.filter((s) => s.id !== subjectId),
            }
          : plan,
      ),
    );
  };

  const updateSubject = (
    dayIndex: number,
    subjectId: string,
    field: keyof DaySubject,
    value: string | number,
  ) => {
    setDayPlans(
      dayPlans.map((plan, idx) =>
        idx === dayIndex
          ? {
              ...plan,
              subjects: plan.subjects.map((s) =>
                s.id === subjectId ? { ...s, [field]: value } : s,
              ),
            }
          : plan,
      ),
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    const missingFields: string[] = [];
    if (!weekStartDate) missingFields.push("Week Start Date");

    let hasAnySubjects = false;
    dayPlans.forEach((day, dayIdx) => {
      if (day.subjects.length > 0) {
        hasAnySubjects = true;
        day.subjects.forEach((subject, subIdx) => {
          if (!subject.name.trim()) {
            missingFields.push(`${day.day} - Subject ${subIdx + 1} Name`);
          }
          if (!subject.duration || subject.duration <= 0) {
            missingFields.push(`${day.day} - Subject ${subIdx + 1} Duration`);
          }
        });
      }
    });

    if (!hasAnySubjects) {
      toast({
        title: "No Subjects Added",
        description: "Please add at least one subject to at least one day",
        variant: "destructive",
      });
      return;
    }

    if (missingFields.length > 0) {
      toast({
        title: "Missing Required Fields",
        description: `Please fill out: ${missingFields.slice(0, 3).join(", ")}${missingFields.length > 3 ? "..." : ""}`,
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    try {
      // Format data for API
      const formattedDays = dayPlans.map((day) => ({
        day_of_week: day.day,
        date: day.date,
        subjects: day.subjects.map((s) => ({
          name: s.name,
          duration: s.duration,
          standards: s.standards,
          objectives: s.objectives,
          notes: s.notes,
        })),
      }));

      const response = await fetch("/api/planner/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          week_start_date: weekStartDate,
          grade_level: profile.grade_level,
          days: formattedDays,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to generate lesson plan");
      }

      toast({
        title: "Success!",
        description: "Your lesson plan has been generated",
      });

      router.push(`/planner/${data.lesson_plan_id}`);
    } catch (error) {
      console.error("Generation error:", error);
      toast({
        title: "Error",
        description:
          error instanceof Error
            ? error.message
            : "Failed to generate lesson plan",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 pb-24">
      {/* Basic Info */}
      <Card className="bg-white/60 backdrop-blur-sm border-orange-300/50 shadow-lg text-slate-900">
        <CardHeader>
          <CardTitle className="text-slate-900">Basic Information</CardTitle>
          <CardDescription
            className="text-slate-900"
            className="text-slate-900"
          >
            Set up your week and grade level
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label
                className="text-slate-900"
                htmlFor="weekStart"
                className="text-slate-900"
              >
                Week Start Date (Monday) *
              </Label>
              <Input
                id="weekStart"
                type="date"
                value={weekStartDate}
                onChange={(e) => handleWeekStartChange(e.target.value)}
                disabled={loading}
                className="bg-white/60 border-orange-300/50 text-slate-900 text-slate-900"
              />
            </div>
            <div className="space-y-2">
              <Label
                className="text-slate-900"
                htmlFor="gradeLevel"
                className="text-slate-900"
              >
                Grade Level
              </Label>
              <Input
                id="gradeLevel"
                type="text"
                value={`Grade ${profile.grade_level}`}
                disabled
                className="bg-white/40 border-orange-300/50 text-slate-900 text-slate-900"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Day-by-Day Planning */}
      <div className="space-y-4">
        {dayPlans.map((dayPlan, dayIndex) => (
          <Card
            key={dayPlan.day}
            className="bg-white/60 backdrop-blur-sm border-rose-300/50 shadow-lg text-slate-900"
          >
            <CardHeader
              className="cursor-pointer hover:bg-rose-50/30 transition-colors"
              onClick={() => toggleDay(dayIndex)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div>
                    <CardTitle className="text-slate-900">
                      {dayPlan.day}
                    </CardTitle>
                    <CardDescription
                      className="text-slate-900"
                      className="text-slate-900"
                    >
                      {new Date(dayPlan.date).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })}{" "}
                      • {dayPlan.subjects.length} subject
                      {dayPlan.subjects.length !== 1 ? "s" : ""}
                    </CardDescription>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {!dayPlan.expanded && dayPlan.subjects.length === 0 && (
                    <Button
                      type="button"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        addSubject(dayIndex);
                        if (!dayPlan.expanded) {
                          toggleDay(dayIndex);
                        }
                      }}
                      disabled={loading}
                      className="bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 text-slate-900"
                    >
                      <Plus className="h-4 w-4 mr-1" />
                      Add Subject
                    </Button>
                  )}
                  {dayPlan.expanded ? (
                    <ChevronUp className="h-5 w-5 text-slate-900" />
                  ) : (
                    <ChevronDown className="h-5 w-5 text-slate-900" />
                  )}
                </div>
              </div>
            </CardHeader>

            {dayPlan.expanded && (
              <CardContent className="space-y-4">
                {dayPlan.subjects.length === 0 && (
                  <div className="text-center py-6 text-slate-900">
                    <p className="mb-3">
                      No subjects added for {dayPlan.day} yet
                    </p>
                    <Button
                      type="button"
                      onClick={() => addSubject(dayIndex)}
                      disabled={loading}
                      className="bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 text-slate-900"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Add Subject to {dayPlan.day}
                    </Button>
                  </div>
                )}

                {dayPlan.subjects.map((subject, subjectIndex) => (
                  <Card
                    key={subject.id}
                    className="bg-white border-pink-300/50 text-slate-900"
                  >
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-lg text-slate-900">
                          Subject {subjectIndex + 1}
                        </CardTitle>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeSubject(dayIndex, subject.id)}
                          disabled={loading}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label
                            className="text-slate-900"
                            className="text-slate-900"
                          >
                            Subject Name *
                          </Label>
                          <Input
                            value={subject.name}
                            onChange={(e) =>
                              updateSubject(
                                dayIndex,
                                subject.id,
                                "name",
                                e.target.value,
                              )
                            }
                            placeholder="e.g., Math, Reading, Science"
                            disabled={loading}
                            className="bg-white/60 border-pink-300/50 text-slate-900 text-slate-900"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label
                            className="text-slate-900"
                            className="text-slate-900"
                          >
                            Duration (minutes) *
                          </Label>
                          <Input
                            type="number"
                            min={15}
                            max={180}
                            step={15}
                            value={subject.duration || ""}
                            onChange={(e) => {
                              const val = e.target.value;
                              updateSubject(
                                dayIndex,
                                subject.id,
                                "duration",
                                val === "" ? 0 : parseInt(val),
                              );
                            }}
                            disabled={loading}
                            className="bg-white/60 border-pink-300/50 text-slate-900 text-slate-900"
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label
                          className="text-slate-900"
                          className="text-slate-900"
                        >
                          Standards (optional)
                        </Label>
                        <Input
                          value={subject.standards}
                          onChange={(e) =>
                            updateSubject(
                              dayIndex,
                              subject.id,
                              "standards",
                              e.target.value,
                            )
                          }
                          placeholder="e.g., CCSS.MATH.3.NBT.A.2"
                          disabled={loading}
                          className="bg-white/60 border-pink-300/50 text-slate-900 text-slate-900"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label
                          className="text-slate-900"
                          className="text-slate-900"
                        >
                          Learning Objectives for {dayPlan.day} (optional)
                        </Label>
                        <Textarea
                          value={subject.objectives}
                          onChange={(e) =>
                            updateSubject(
                              dayIndex,
                              subject.id,
                              "objectives",
                              e.target.value,
                            )
                          }
                          placeholder="What specific skills or concepts should students learn on this day?"
                          rows={3}
                          disabled={loading}
                          className="bg-white/60 border-pink-300/50 text-slate-900 resize-none text-slate-900"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label
                          className="text-slate-900"
                          className="text-slate-900"
                        >
                          Notes / Focus Areas (optional)
                        </Label>
                        <Textarea
                          value={subject.notes}
                          onChange={(e) =>
                            updateSubject(
                              dayIndex,
                              subject.id,
                              "notes",
                              e.target.value,
                            )
                          }
                          placeholder="Any special considerations, accommodations, or areas to emphasize?"
                          rows={2}
                          disabled={loading}
                          className="bg-white/60 border-pink-300/50 text-slate-900 resize-none text-slate-900"
                        />
                      </div>
                    </CardContent>
                  </Card>
                ))}

                {dayPlan.subjects.length > 0 && (
                  <Button
                    type="button"
                    onClick={() => addSubject(dayIndex)}
                    disabled={loading}
                    className="w-full bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-slate-900 shadow-md"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add Another Subject to {dayPlan.day}
                  </Button>
                )}
              </CardContent>
            )}
          </Card>
        ))}
      </div>

      {/* Submit Buttons */}
      <div className="flex justify-end gap-4">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push("/dashboard")}
          disabled={loading}
          className="bg-white/80 hover:bg-white text-slate-900 border border-slate-300 shadow-md text-slate-900"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={loading}
          className="bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-slate-900 px-8 shadow-md"
        >
          {loading ? (
            <>Generating with AI...</>
          ) : (
            <>
              <Sparkles className="h-4 w-4 mr-2" />
              Generate Week Plan
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
