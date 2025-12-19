"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import { FileDown, Calendar } from "lucide-react";

interface DayAtGlanceFormProps {
  profile: {
    id: string;
    grade_level: string | null;
  };
}

interface ScheduleBlock {
  id: string;
  time: string;
  activity: string;
  notes: string;
}

export function DayAtGlanceForm({ profile }: DayAtGlanceFormProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [scheduleBlocks, setScheduleBlocks] = useState<ScheduleBlock[]>([
    { id: "1", time: "8:00 AM", activity: "Morning Meeting", notes: "" },
    { id: "2", time: "8:30 AM", activity: "Reading", notes: "" },
    { id: "3", time: "10:00 AM", activity: "Math", notes: "" },
    { id: "4", time: "11:30 AM", activity: "Lunch", notes: "" },
    {
      id: "5",
      time: "12:15 PM",
      activity: "Science/Social Studies",
      notes: "",
    },
    { id: "6", time: "2:00 PM", activity: "Specials", notes: "" },
    { id: "7", time: "2:45 PM", activity: "Dismissal", notes: "" },
  ]);
  const [emergencyProcedures, setEmergencyProcedures] = useState("");
  const [backupLesson, setBackupLesson] = useState("");
  const [importantContacts, setImportantContacts] = useState("");

  const updateScheduleBlock = (
    id: string,
    field: keyof ScheduleBlock,
    value: string,
  ) => {
    setScheduleBlocks(
      scheduleBlocks.map((block) =>
        block.id === id ? { ...block, [field]: value } : block,
      ),
    );
  };

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/emergency/day-at-glance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date,
          grade_level: profile.grade_level,
          schedule_blocks: scheduleBlocks,
          emergency_procedures: emergencyProcedures,
          backup_lesson: backupLesson,
          important_contacts: importantContacts,
        }),
      });

      if (!response.ok) throw new Error("Failed to generate");

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `day-at-glance-${date}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast({
        title: "Success!",
        description: "Day at a Glance generated and downloaded",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate day at a glance",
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
          <CardTitle className="text-slate-900 flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Date & Schedule
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label className="text-slate-900" className="text-slate-900">
              Date
            </Label>
            <Input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="bg-white/60 border-orange-300/50 text-slate-900"
            />
          </div>

          <div className="space-y-3">
            <Label
              className="text-slate-900"
              className="text-slate-900 font-semibold"
            >
              Daily Schedule
            </Label>
            {scheduleBlocks.map((block) => (
              <div
                key={block.id}
                className="grid grid-cols-3 gap-3 items-start"
              >
                <div className="space-y-2">
                  <Label
                    className="text-slate-900"
                    className="text-sm text-slate-900"
                  >
                    Time
                  </Label>
                  <Input
                    value={block.time}
                    onChange={(e) =>
                      updateScheduleBlock(block.id, "time", e.target.value)
                    }
                    placeholder="8:00 AM"
                    className="bg-white/60 border-orange-300/50 text-slate-900"
                  />
                </div>
                <div className="space-y-2">
                  <Label
                    className="text-slate-900"
                    className="text-sm text-slate-900"
                  >
                    Activity
                  </Label>
                  <Input
                    value={block.activity}
                    onChange={(e) =>
                      updateScheduleBlock(block.id, "activity", e.target.value)
                    }
                    placeholder="Subject/Activity"
                    className="bg-white/60 border-orange-300/50 text-slate-900"
                  />
                </div>
                <div className="space-y-2">
                  <Label
                    className="text-slate-900"
                    className="text-sm text-slate-900"
                  >
                    Notes
                  </Label>
                  <Input
                    value={block.notes}
                    onChange={(e) =>
                      updateScheduleBlock(block.id, "notes", e.target.value)
                    }
                    placeholder="Room number, helpers, etc."
                    className="bg-white/60 border-orange-300/50 text-slate-900"
                  />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="bg-white/60 backdrop-blur-sm border-rose-300/50 text-slate-900">
        <CardHeader>
          <CardTitle className="text-slate-900">Emergency Procedures</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label className="text-slate-900" className="text-slate-900">
              Quick Reference (Fire, Lockdown, Medical)
            </Label>
            <Textarea
              value={emergencyProcedures}
              onChange={(e) => setEmergencyProcedures(e.target.value)}
              placeholder="Fire: Line up at door, walk to field. Lockdown: Lock door, lights off, quiet corner. Medical: Call office (ext 100), send runner if needed."
              rows={5}
              className="bg-white/60 border-rose-300/50 text-slate-900"
            />
          </div>
        </CardContent>
      </Card>

      <Card className="bg-white/60 backdrop-blur-sm border-pink-300/50 text-slate-900">
        <CardHeader>
          <CardTitle className="text-slate-900">Backup Lesson Plan</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label className="text-slate-900" className="text-slate-900">
              Generic Backup Activity
            </Label>
            <Textarea
              value={backupLesson}
              onChange={(e) => setBackupLesson(e.target.value)}
              placeholder="If plans run short: Silent reading for 20 min, then partner share favorite part. Math: Fact practice on whiteboards. Writing: Journal prompt on board."
              rows={5}
              className="bg-white/60 border-pink-300/50 text-slate-900"
            />
          </div>
        </CardContent>
      </Card>

      <Card className="bg-white/60 backdrop-blur-sm border-purple-300/50 text-slate-900">
        <CardHeader>
          <CardTitle className="text-slate-900">Important Contacts</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label className="text-slate-900" className="text-slate-900">
              Who to Call for Help
            </Label>
            <Textarea
              value={importantContacts}
              onChange={(e) => setImportantContacts(e.target.value)}
              placeholder="Office: ext 100. Nurse: ext 105. Principal: Mrs. Smith, ext 110. Neighboring teacher: Mr. Jones, Room 203."
              rows={4}
              className="bg-white/60 border-purple-300/50 text-slate-900"
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-3">
        <Button
          onClick={handleGenerate}
          disabled={loading}
          className="bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-slate-900"
        >
          {loading ? (
            <>Generating...</>
          ) : (
            <>
              <FileDown className="h-4 w-4 mr-2" />
              Generate Day at a Glance PDF
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
