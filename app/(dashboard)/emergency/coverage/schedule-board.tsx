"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import { Calendar, Plus, Trash2, Save, Eye } from "lucide-react";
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

interface ScheduleChange {
  id: string;
  date: string;
  change_type: string;
  original_activity: string;
  new_activity: string;
  time: string;
  location: string;
  notes: string;
  created_at: string;
}

export function ScheduleBoard({ profile }: { profile: Profile }) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(true);
  const [changes, setChanges] = useState<ScheduleChange[]>([]);

  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [changeType, setChangeType] = useState("special_cancelled");
  const [originalActivity, setOriginalActivity] = useState("");
  const [newActivity, setNewActivity] = useState("");
  const [time, setTime] = useState("");
  const [location, setLocation] = useState("");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    loadChanges();
  }, []);

  const loadChanges = async () => {
    try {
      const response = await fetch("/api/emergency/schedule-changes");
      const data = await response.json();
      setChanges(data);
    } catch (error) {
      console.error("Failed to load schedule changes:", error);
    }
  };

  const handleSubmit = async () => {
    if (!originalActivity.trim()) {
      toast({
        title: "Missing Information",
        description: "Please fill in the original activity",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/emergency/schedule-changes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date,
          change_type: changeType,
          original_activity: originalActivity,
          new_activity: newActivity,
          time,
          location,
          notes,
        }),
      });

      if (!response.ok) throw new Error("Failed to submit");

      toast({
        title: "Schedule Change Logged",
        description: "Change has been recorded",
      });

      // Reset form
      setOriginalActivity("");
      setNewActivity("");
      setTime("");
      setLocation("");
      setNotes("");

      loadChanges();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to log schedule change",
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
          <h2 className="text-2xl font-bold text-slate-900">Schedule Board</h2>
          <p className="text-slate-900 mt-1">
            Track specials, assemblies, and testing changes
          </p>
        </div>
        <Button
          onClick={() => setShowForm(!showForm)}
          className="bg-gradient-to-r from-teal-500 to-green-500 hover:from-teal-600 hover:to-green-600 text-slate-900"
        >
          {showForm ? (
            <>
              <Eye className="h-4 w-4 mr-2" />
              View Changes
            </>
          ) : (
            <>
              <Plus className="h-4 w-4 mr-2" />
              Log Change
            </>
          )}
        </Button>
      </div>

      {showForm ? (
        <Card className="bg-white/60 backdrop-blur-sm border-teal-300/50 text-slate-900">
          <CardHeader>
            <CardTitle className="text-slate-900">Schedule Change</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-slate-900" className="text-slate-900">
                  Date *
                </Label>
                <Input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="bg-white/60 border-teal-300/50 text-slate-900"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-slate-900" className="text-slate-900">
                  Change Type
                </Label>
                <Select value={changeType} onValueChange={setChangeType}>
                  <SelectTrigger className="bg-white/60 border-teal-300/50 text-slate-900">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="special_cancelled">
                      Special Cancelled
                    </SelectItem>
                    <SelectItem value="special_rescheduled">
                      Special Rescheduled
                    </SelectItem>
                    <SelectItem value="assembly">Assembly</SelectItem>
                    <SelectItem value="testing">Testing</SelectItem>
                    <SelectItem value="field_trip">Field Trip</SelectItem>
                    <SelectItem value="early_dismissal">
                      Early Dismissal
                    </SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-slate-900" className="text-slate-900">
                  Original Activity *
                </Label>
                <Input
                  value={originalActivity}
                  onChange={(e) => setOriginalActivity(e.target.value)}
                  placeholder="PE, Music, Library, etc."
                  className="bg-white/60 border-teal-300/50 text-slate-900"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-slate-900" className="text-slate-900">
                  New Activity
                </Label>
                <Input
                  value={newActivity}
                  onChange={(e) => setNewActivity(e.target.value)}
                  placeholder="What's happening instead"
                  className="bg-white/60 border-teal-300/50 text-slate-900"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-slate-900" className="text-slate-900">
                  Time
                </Label>
                <Input
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  placeholder="9:00 AM or Period 3"
                  className="bg-white/60 border-teal-300/50 text-slate-900"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-slate-900" className="text-slate-900">
                  Location
                </Label>
                <Input
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Gym, Auditorium, etc."
                  className="bg-white/60 border-teal-300/50 text-slate-900"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-slate-900" className="text-slate-900">
                Notes
              </Label>
              <Input
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Additional details"
                className="bg-white/60 border-teal-300/50 text-slate-900"
              />
            </div>

            <div className="flex justify-end">
              <Button
                onClick={handleSubmit}
                disabled={loading}
                className="bg-gradient-to-r from-teal-500 to-green-500 hover:from-teal-600 hover:to-green-600 text-slate-900"
              >
                {loading ? (
                  <>Saving...</>
                ) : (
                  <>
                    <Save className="h-4 w-4 mr-2" />
                    Log Change
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {changes.length === 0 ? (
            <Card className="bg-white/60 backdrop-blur-sm border-slate-200 text-slate-900">
              <CardContent className="py-12 text-center">
                <Calendar className="h-12 w-12 text-slate-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-slate-900 mb-2">
                  No Schedule Changes
                </h3>
                <p className="text-slate-900 mb-4">
                  Schedule changes will appear here once logged
                </p>
                <Button
                  onClick={() => setShowForm(true)}
                  className="bg-gradient-to-r from-teal-500 to-green-500 hover:from-teal-600 hover:to-green-600 text-slate-900"
                >
                  Log First Change
                </Button>
              </CardContent>
            </Card>
          ) : (
            changes.map((change) => (
              <Card
                key={change.id}
                className="bg-white/60 backdrop-blur-sm border-teal-300/50 text-slate-900"
              >
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-slate-900">
                        {change.original_activity}
                        {change.new_activity && ` → ${change.new_activity}`}
                      </CardTitle>
                      <p className="text-sm text-slate-900 mt-1">
                        {new Date(change.date).toLocaleDateString()}
                        {change.time && ` at ${change.time}`}
                        {change.location && ` • ${change.location}`}
                      </p>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        change.change_type === "special_cancelled"
                          ? "bg-red-100 text-red-800"
                          : change.change_type === "assembly"
                            ? "bg-blue-100 text-blue-800"
                            : change.change_type === "testing"
                              ? "bg-purple-100 text-purple-800"
                              : "bg-teal-100 text-teal-800"
                      }`}
                    >
                      {change.change_type.replace("_", " ").toUpperCase()}
                    </span>
                  </div>
                </CardHeader>
                {change.notes && (
                  <CardContent>
                    <p className="text-sm text-slate-900">{change.notes}</p>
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
