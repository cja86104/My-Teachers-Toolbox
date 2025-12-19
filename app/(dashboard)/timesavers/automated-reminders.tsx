"use client";

import { useState, useEffect } from "react";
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
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import { Bell, Plus, Trash2, Edit2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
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

interface Reminder {
  id: string;
  title: string;
  description: string;
  frequency: string;
  day_of_week: string | null;
  time_of_day: string;
  is_active: boolean;
  created_at: string;
}

export function AutomatedReminders({ profile }: { profile: Profile }) {
  const { toast } = useToast();
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [frequency, setFrequency] = useState("daily");
  const [dayOfWeek, setDayOfWeek] = useState("monday");
  const [timeOfDay, setTimeOfDay] = useState("morning");

  useEffect(() => {
    loadReminders();
  }, []);

  const loadReminders = async () => {
    try {
      const response = await fetch("/api/emergency/reminders");
      const data = await response.json();
      setReminders(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Failed to load reminders:", error);
      setReminders([]);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setFrequency("daily");
    setDayOfWeek("monday");
    setTimeOfDay("morning");
  };

  const handleSubmit = async () => {
    if (!title || !description) {
      toast({
        title: "Missing Information",
        description: "Please fill in title and description",
        variant: "destructive",
      });
      return;
    }

    try {
      const response = await fetch("/api/emergency/reminders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          frequency,
          day_of_week: frequency === "weekly" ? dayOfWeek : null,
          time_of_day: timeOfDay,
        }),
      });

      if (!response.ok) throw new Error("Failed to create");

      toast({
        title: "Reminder Created!",
        description: "Your automated reminder is active",
      });

      setDialogOpen(false);
      resetForm();
      loadReminders();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create reminder",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const response = await fetch(`/api/emergency/reminders/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Failed to delete");

      toast({
        title: "Reminder Deleted",
        description: "Removed from your reminders",
      });

      loadReminders();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete reminder",
        variant: "destructive",
      });
    }
  };

  const toggleActive = async (id: string, currentStatus: boolean) => {
    try {
      const response = await fetch(`/api/emergency/reminders/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_active: !currentStatus }),
      });

      if (!response.ok) throw new Error("Failed to update");

      loadReminders();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update reminder",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-6">
      <Card className="bg-white/60 backdrop-blur-sm border-cyan-300/50 text-slate-900">
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="text-slate-900">
                Automated Reminders
              </CardTitle>
              <CardDescription
                className="text-slate-900"
                className="text-slate-900"
              >
                Set up recurring reminders for important tasks
              </CardDescription>
            </div>
            <Dialog
              open={dialogOpen}
              onOpenChange={(open) => {
                setDialogOpen(open);
                if (!open) resetForm();
              }}
            >
              <DialogTrigger asChild>
                <Button className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-slate-900">
                  <Plus className="h-4 w-4 mr-2" />
                  New Reminder
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create Reminder</DialogTitle>
                  <DialogDescription>
                    Set up an automated reminder for recurring tasks
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label
                      className="text-slate-900"
                      className="text-slate-900"
                    >
                      Reminder Title *
                    </Label>
                    <Input
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g., Send weekly newsletter"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label
                      className="text-slate-900"
                      className="text-slate-900"
                    >
                      Description *
                    </Label>
                    <Textarea
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="What do you need to remember?"
                      rows={3}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label
                        className="text-slate-900"
                        className="text-slate-900"
                      >
                        Frequency
                      </Label>
                      <Select value={frequency} onValueChange={setFrequency}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="daily">Daily</SelectItem>
                          <SelectItem value="weekly">Weekly</SelectItem>
                          <SelectItem value="monthly">Monthly</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {frequency === "weekly" && (
                      <div className="space-y-2">
                        <Label
                          className="text-slate-900"
                          className="text-slate-900"
                        >
                          Day of Week
                        </Label>
                        <Select value={dayOfWeek} onValueChange={setDayOfWeek}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="monday">Monday</SelectItem>
                            <SelectItem value="tuesday">Tuesday</SelectItem>
                            <SelectItem value="wednesday">Wednesday</SelectItem>
                            <SelectItem value="thursday">Thursday</SelectItem>
                            <SelectItem value="friday">Friday</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    )}

                    <div className="space-y-2">
                      <Label
                        className="text-slate-900"
                        className="text-slate-900"
                      >
                        Time of Day
                      </Label>
                      <Select value={timeOfDay} onValueChange={setTimeOfDay}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="morning">Morning</SelectItem>
                          <SelectItem value="afternoon">Afternoon</SelectItem>
                          <SelectItem value="endofday">End of Day</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <Button onClick={handleSubmit} className="w-full">
                    Create Reminder
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
      </Card>

      {loading ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-slate-900">Loading reminders...</p>
          </CardContent>
        </Card>
      ) : reminders.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Bell className="h-12 w-12 text-slate-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-slate-900 mb-2">
              No Reminders Yet
            </h3>
            <p className="text-slate-900 mb-4">
              Create your first automated reminder
            </p>
            <Button onClick={() => setDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Create Reminder
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {reminders.map((reminder) => (
            <Card
              key={reminder.id}
              className={`border-slate-200 ${!reminder.is_active ? "opacity-60" : ""}`}
            >
              <CardContent className="pt-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold text-slate-900">
                        {reminder.title}
                      </h3>
                      <span className="px-2 py-1 bg-cyan-100 text-cyan-800 text-xs font-semibold rounded">
                        {reminder.frequency}
                        {reminder.day_of_week && ` • ${reminder.day_of_week}`}
                      </span>
                      <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs font-semibold rounded">
                        {reminder.time_of_day}
                      </span>
                    </div>
                    <p className="text-sm text-slate-900">
                      {reminder.description}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 ml-4">
                    <button
                      onClick={() =>
                        toggleActive(reminder.id, reminder.is_active)
                      }
                      className={`px-3 py-1 rounded text-xs font-semibold ${
                        reminder.is_active
                          ? "bg-green-100 text-green-800"
                          : "bg-slate-100 text-slate-900"
                      }`}
                    >
                      {reminder.is_active ? "Active" : "Paused"}
                    </button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleDelete(reminder.id)}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Card className="bg-white/60 backdrop-blur-sm border-slate-200 text-slate-900">
        <CardHeader>
          <CardTitle className="text-slate-900">
            Popular Reminder Templates
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="p-4 bg-cyan-50 rounded-lg border border-cyan-200">
              <h4 className="font-semibold text-slate-900 mb-2">
                📧 Weekly Newsletter
              </h4>
              <p className="text-sm text-slate-900 mb-2">
                Friday afternoons - Draft and send parent newsletter
              </p>
              <p className="text-xs text-slate-900">
                Weekly • Friday • Afternoon
              </p>
            </div>
            <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
              <h4 className="font-semibold text-slate-900 mb-2">
                📚 Grade Book Update
              </h4>
              <p className="text-sm text-slate-900 mb-2">
                End of each day - Update grades and attendance
              </p>
              <p className="text-xs text-slate-900">Daily • End of Day</p>
            </div>
            <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
              <h4 className="font-semibold text-slate-900 mb-2">
                📋 Lesson Plan Check
              </h4>
              <p className="text-sm text-slate-900 mb-2">
                Thursday mornings - Review next week's plans
              </p>
              <p className="text-xs text-slate-900">
                Weekly • Thursday • Morning
              </p>
            </div>
            <div className="p-4 bg-pink-50 rounded-lg border border-pink-200">
              <h4 className="font-semibold text-slate-900 mb-2">
                🎂 Birthday Celebrations
              </h4>
              <p className="text-sm text-slate-900 mb-2">
                Start of each month - Check birthday list
              </p>
              <p className="text-xs text-slate-900">Monthly • Morning</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
