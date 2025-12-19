"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import { Plus, Save, Eye, FileText } from "lucide-react";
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

interface Incident {
  id: string;
  student_name: string;
  incident_type: string;
  date: string;
  time: string;
  location: string;
  description: string;
  action_taken: string;
  witnesses: string;
  parent_contacted: boolean;
  follow_up_needed: boolean;
  created_at: string;
}

export function IncidentLogForm({ profile }: { profile: Profile }) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(true);
  const [incidents, setIncidents] = useState<Incident[]>([]);

  const [studentName, setStudentName] = useState("");
  const [incidentType, setIncidentType] = useState("injury");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [time, setTime] = useState(new Date().toTimeString().slice(0, 5));
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [actionTaken, setActionTaken] = useState("");
  const [witnesses, setWitnesses] = useState("");
  const [parentContacted, setParentContacted] = useState(false);
  const [followUpNeeded, setFollowUpNeeded] = useState(false);

  useEffect(() => {
    loadIncidents();
  }, []);

  const loadIncidents = async () => {
    try {
      const response = await fetch("/api/emergency/incidents");
      const data = await response.json();
      setIncidents(data);
    } catch (error) {
      console.error("Failed to load incidents:", error);
    }
  };

  const handleSubmit = async () => {
    if (!studentName.trim() || !description.trim()) {
      toast({
        title: "Missing Information",
        description: "Please fill in student name and description",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/emergency/incidents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          student_name: studentName,
          incident_type: incidentType,
          date,
          time,
          location,
          description,
          action_taken: actionTaken,
          witnesses,
          parent_contacted: parentContacted,
          follow_up_needed: followUpNeeded,
        }),
      });

      if (!response.ok) throw new Error("Failed to submit");

      toast({
        title: "Incident Logged",
        description: "Incident has been recorded with timestamp",
      });

      // Reset form
      setStudentName("");
      setIncidentType("injury");
      setDate(new Date().toISOString().split("T")[0]);
      setTime(new Date().toTimeString().slice(0, 5));
      setLocation("");
      setDescription("");
      setActionTaken("");
      setWitnesses("");
      setParentContacted(false);
      setFollowUpNeeded(false);

      loadIncidents();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to log incident",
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
          <h2 className="text-2xl font-bold text-slate-900">Incident Log</h2>
          <p className="text-slate-900 mt-1">
            Document all student incidents with timestamps
          </p>
        </div>
        <Button
          onClick={() => setShowForm(!showForm)}
          className="bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 text-slate-900"
        >
          {showForm ? (
            <>
              <Eye className="h-4 w-4 mr-2" />
              View Past Incidents
            </>
          ) : (
            <>
              <Plus className="h-4 w-4 mr-2" />
              Log New Incident
            </>
          )}
        </Button>
      </div>

      {showForm ? (
        <div className="space-y-6">
          <Card className="bg-white/60 backdrop-blur-sm border-red-300/50 text-slate-900">
            <CardHeader>
              <CardTitle className="text-slate-900">Incident Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-slate-900" className="text-slate-900">
                    Student Name *
                  </Label>
                  <Input
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    placeholder="Full name"
                    className="bg-white/60 border-red-300/50 text-slate-900"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-slate-900" className="text-slate-900">
                    Incident Type *
                  </Label>
                  <Select value={incidentType} onValueChange={setIncidentType}>
                    <SelectTrigger className="bg-white/60 border-red-300/50 text-slate-900">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="injury">Injury</SelectItem>
                      <SelectItem value="illness">Illness</SelectItem>
                      <SelectItem value="behavior">Behavior</SelectItem>
                      <SelectItem value="nurse_visit">Nurse Visit</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label className="text-slate-900" className="text-slate-900">
                    Date *
                  </Label>
                  <Input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="bg-white/60 border-red-300/50 text-slate-900"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-slate-900" className="text-slate-900">
                    Time *
                  </Label>
                  <Input
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="bg-white/60 border-red-300/50 text-slate-900"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-slate-900" className="text-slate-900">
                    Location
                  </Label>
                  <Input
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Classroom, playground, etc."
                    className="bg-white/60 border-red-300/50 text-slate-900"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-slate-900" className="text-slate-900">
                  Description *
                </Label>
                <Textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="What happened? Be specific and factual."
                  rows={4}
                  className="bg-white/60 border-red-300/50 text-slate-900"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-slate-900" className="text-slate-900">
                  Action Taken
                </Label>
                <Textarea
                  value={actionTaken}
                  onChange={(e) => setActionTaken(e.target.value)}
                  placeholder="Ice pack applied, sent to nurse, called parent, etc."
                  rows={3}
                  className="bg-white/60 border-red-300/50 text-slate-900"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-slate-900" className="text-slate-900">
                  Witnesses
                </Label>
                <Input
                  value={witnesses}
                  onChange={(e) => setWitnesses(e.target.value)}
                  placeholder="Names of adults or students who saw the incident"
                  className="bg-white/60 border-red-300/50 text-slate-900"
                />
              </div>

              <div className="flex gap-6">
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="parent"
                    checked={parentContacted}
                    onChange={(e) => setParentContacted(e.target.checked)}
                    className="h-4 w-4 rounded border-red-300"
                  />
                  <Label
                    className="text-slate-900"
                    htmlFor="parent"
                    className="text-slate-900 cursor-pointer"
                  >
                    Parent Contacted
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="followup"
                    checked={followUpNeeded}
                    onChange={(e) => setFollowUpNeeded(e.target.checked)}
                    className="h-4 w-4 rounded border-red-300"
                  />
                  <Label
                    className="text-slate-900"
                    htmlFor="followup"
                    className="text-slate-900 cursor-pointer"
                  >
                    Follow-up Needed
                  </Label>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end">
            <Button
              onClick={handleSubmit}
              disabled={loading}
              className="bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 text-slate-900"
            >
              {loading ? (
                <>Saving...</>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  Log Incident
                </>
              )}
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {incidents.length === 0 ? (
            <Card className="bg-white/60 backdrop-blur-sm border-slate-200 text-slate-900">
              <CardContent className="py-12 text-center">
                <FileText className="h-12 w-12 text-slate-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-slate-900 mb-2">
                  No Incidents Logged
                </h3>
                <p className="text-slate-900 mb-4">
                  Incident reports will appear here once logged
                </p>
                <Button
                  onClick={() => setShowForm(true)}
                  className="bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 text-slate-900"
                >
                  Log First Incident
                </Button>
              </CardContent>
            </Card>
          ) : (
            incidents.map((incident) => (
              <Card
                key={incident.id}
                className="bg-white/60 backdrop-blur-sm border-red-300/50 text-slate-900"
              >
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-slate-900">
                        {incident.student_name}
                      </CardTitle>
                      <p className="text-sm text-slate-900 mt-1">
                        {new Date(incident.date).toLocaleDateString()} at{" "}
                        {incident.time}
                        {incident.location && ` • ${incident.location}`}
                      </p>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        incident.incident_type === "injury"
                          ? "bg-red-100 text-red-800"
                          : incident.incident_type === "illness"
                            ? "bg-orange-100 text-orange-800"
                            : incident.incident_type === "behavior"
                              ? "bg-yellow-100 text-yellow-800"
                              : "bg-blue-100 text-blue-800"
                      }`}
                    >
                      {incident.incident_type.replace("_", " ").toUpperCase()}
                    </span>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      Description:
                    </p>
                    <p className="text-sm text-slate-900 whitespace-pre-line">
                      {incident.description}
                    </p>
                  </div>
                  {incident.action_taken && (
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        Action Taken:
                      </p>
                      <p className="text-sm text-slate-900 whitespace-pre-line">
                        {incident.action_taken}
                      </p>
                    </div>
                  )}
                  {incident.witnesses && (
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        Witnesses:
                      </p>
                      <p className="text-sm text-slate-900">
                        {incident.witnesses}
                      </p>
                    </div>
                  )}
                  <div className="flex gap-4 text-sm">
                    {incident.parent_contacted && (
                      <span className="text-green-700">✓ Parent Contacted</span>
                    )}
                    {incident.follow_up_needed && (
                      <span className="text-amber-700">⚠ Follow-up Needed</span>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      )}
    </div>
  );
}
