"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import { Plus, Save, Eye, FileText, Trash2, Edit2, Loader2, X } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  const [loadingIncidents, setLoadingIncidents] = useState(true);

  // Form state
  const [editingId, setEditingId] = useState<string | null>(null);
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

  // Delete confirmation
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [incidentToDelete, setIncidentToDelete] = useState<string | null>(null);

  useEffect(() => {
    loadIncidents();
  }, []);

  const loadIncidents = async () => {
    setLoadingIncidents(true);
    try {
      const response = await fetch("/api/emergency/incidents-log");
      if (response.ok) {
        const data = await response.json();
        setIncidents(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      console.error("Failed to load incidents:", error);
    } finally {
      setLoadingIncidents(false);
    }
  };

  const resetForm = () => {
    setEditingId(null);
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
  };

  const startEdit = (incident: Incident) => {
    setEditingId(incident.id);
    setStudentName(incident.student_name);
    setIncidentType(incident.incident_type);
    setDate(incident.date);
    setTime(incident.time);
    setLocation(incident.location || "");
    setDescription(incident.description);
    setActionTaken(incident.action_taken || "");
    setWitnesses(incident.witnesses || "");
    setParentContacted(incident.parent_contacted);
    setFollowUpNeeded(incident.follow_up_needed);
    setShowForm(true);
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
      const url = editingId 
        ? `/api/emergency/incident/${editingId}`
        : "/api/emergency/incidents-log";
      
      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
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
        title: editingId ? "Incident Updated" : "Incident Logged",
        description: editingId 
          ? "Incident has been updated successfully"
          : "Incident has been recorded with timestamp",
      });

      resetForm();
      loadIncidents();
    } catch (error) {
      toast({
        title: "Error",
        description: `Failed to ${editingId ? "update" : "log"} incident`,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!incidentToDelete) return;

    try {
      const response = await fetch(`/api/emergency/incident/${incidentToDelete}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Failed to delete");

      toast({
        title: "Incident Deleted",
        description: "The incident has been removed",
      });

      setDeleteDialogOpen(false);
      setIncidentToDelete(null);
      loadIncidents();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete incident",
        variant: "destructive",
      });
    }
  };

  const confirmDelete = (id: string) => {
    setIncidentToDelete(id);
    setDeleteDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Incident Log</h2>
          <p className="text-slate-600 mt-1">
            Document all student incidents with timestamps
          </p>
        </div>
        <Button
          onClick={() => {
            if (showForm && editingId) {
              resetForm();
            }
            setShowForm(!showForm);
          }}
          className="bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 text-white"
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
          <Card className="bg-white/60 backdrop-blur-sm border-red-200">
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle className="text-slate-900">
                  {editingId ? "Edit Incident" : "Incident Details"}
                </CardTitle>
                {editingId && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={resetForm}
                    className="text-slate-600 hover:text-slate-900"
                  >
                    <X className="h-4 w-4 mr-1" />
                    Cancel Edit
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-slate-700">Student Name *</Label>
                  <Input
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    placeholder="Full name"
                    className="bg-white border-red-200 text-slate-900"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-slate-700">Incident Type *</Label>
                  <Select value={incidentType} onValueChange={setIncidentType}>
                    <SelectTrigger aria-label="Severity Level" className="bg-white border-red-200 text-slate-900">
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
                  <Label className="text-slate-700">Date *</Label>
                  <Input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="bg-white border-red-200 text-slate-900"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-slate-700">Time *</Label>
                  <Input
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="bg-white border-red-200 text-slate-900"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-slate-700">Location</Label>
                  <Input
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Classroom, playground, etc."
                    className="bg-white border-red-200 text-slate-900"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-slate-700">Description *</Label>
                <Textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="What happened? Be specific and factual."
                  rows={4}
                  className="bg-white border-red-200 text-slate-900"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-slate-700">Action Taken</Label>
                <Textarea
                  value={actionTaken}
                  onChange={(e) => setActionTaken(e.target.value)}
                  placeholder="Ice pack applied, sent to nurse, called parent, etc."
                  rows={3}
                  className="bg-white border-red-200 text-slate-900"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-slate-700">Witnesses</Label>
                <Input
                  value={witnesses}
                  onChange={(e) => setWitnesses(e.target.value)}
                  placeholder="Names of adults or students who saw the incident"
                  className="bg-white border-red-200 text-slate-900"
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
                  <Label htmlFor="parent" className="text-slate-700 cursor-pointer">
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
                  <Label htmlFor="followup" className="text-slate-700 cursor-pointer">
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
              className="bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 text-white"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  {editingId ? "Update Incident" : "Log Incident"}
                </>
              )}
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {loadingIncidents ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-orange-500" />
            </div>
          ) : incidents.length === 0 ? (
            <Card className="bg-white/60 backdrop-blur-sm border-slate-200">
              <CardContent className="py-12 text-center">
                <FileText className="h-12 w-12 text-slate-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-slate-900 mb-2">
                  No Incidents Logged
                </h3>
                <p className="text-slate-600 mb-4">
                  Incident reports will appear here once logged
                </p>
                <Button
                  onClick={() => setShowForm(true)}
                  className="bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 text-white"
                >
                  Log First Incident
                </Button>
              </CardContent>
            </Card>
          ) : (
            incidents.map((incident) => (
              <Card
                key={incident.id}
                className="bg-white/60 backdrop-blur-sm border-red-200 group"
              >
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-slate-900">
                        {incident.student_name}
                      </CardTitle>
                      <p className="text-sm text-slate-600 mt-1">
                        {new Date(incident.date).toLocaleDateString()} at{" "}
                        {incident.time}
                        {incident.location && ` • ${incident.location}`}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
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
                      <div className="opacity-0 group-hover:opacity-100 flex gap-1 ml-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-8 w-8 p-0 text-slate-500 hover:text-orange-600"
                          onClick={() => startEdit(incident)}
                        >
                          <Edit2 className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-8 w-8 p-0 text-slate-500 hover:text-red-600"
                          onClick={() => confirmDelete(incident.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-700">
                      Description:
                    </p>
                    <p className="text-sm text-slate-600 whitespace-pre-line">
                      {incident.description}
                    </p>
                  </div>
                  {incident.action_taken && (
                    <div>
                      <p className="text-sm font-semibold text-slate-700">
                        Action Taken:
                      </p>
                      <p className="text-sm text-slate-600 whitespace-pre-line">
                        {incident.action_taken}
                      </p>
                    </div>
                  )}
                  {incident.witnesses && (
                    <div>
                      <p className="text-sm font-semibold text-slate-700">
                        Witnesses:
                      </p>
                      <p className="text-sm text-slate-600">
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

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-slate-900">Delete Incident?</AlertDialogTitle>
            <AlertDialogDescription className="text-slate-600">
              This will permanently delete this incident record. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="text-slate-700">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
