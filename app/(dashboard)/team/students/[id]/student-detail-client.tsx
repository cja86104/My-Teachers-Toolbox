"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import {
  ArrowLeft,
  Plus,
  Users,
  FileText,
  Target,
  MessageSquare,
  Calendar,
  CheckSquare,
  UserPlus,
} from "lucide-react";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Json } from "@/lib/types/database";

interface Profile {
  id: string;
  full_name: string | null;
}

interface Student {
  id: string;
  first_name: string;
  last_name: string;
  student_id: string | null;
  grade_level: string | null;
  photo_url: string | null;
}

interface TeamMember {
  id: string;
  user_id: string;
  role: string;
  specialty: string | null;
  added_at: string;
  profiles: {
    full_name: string | null;
    email: string | null;
  };
}

interface Note {
  id: string;
  note_type: string;
  content: string;
  visibility: string;
  created_at: string;
  user_id: string;
  profiles: {
    full_name: string | null;
  };
}

interface Goal {
  id: string;
  goal_type: string;
  title: string;
  description: string | null;
  target_date: string | null;
  status: string;
  progress_notes: Json | null;
  created_at: string;
}

interface Communication {
  id: string;
  communication_type: string;
  subject: string | null;
  content: string;
  participants: string[];
  date: string;
  created_at: string;
}

interface ActionItem {
  id: string;
  title: string;
  description: string | null;
  due_date: string | null;
  status: string;
  assigned_to: string | null;
  created_at: string;
  profiles: {
    full_name: string | null;
  };
}

export function StudentDetailClient({
  studentId,
  profile,
  userId,
}: {
  studentId: string;
  profile: Profile;
  userId: string;
}) {
  const router = useRouter();
  const { toast } = useToast();

  const [student, setStudent] = useState<Student | null>(null);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [communications, setCommunications] = useState<Communication[]>([]);
  const [actionItems, setActionItems] = useState<ActionItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Dialog states
  const [addMemberOpen, setAddMemberOpen] = useState(false);
  const [addNoteOpen, setAddNoteOpen] = useState(false);
  const [addGoalOpen, setAddGoalOpen] = useState(false);
  const [addCommOpen, setAddCommOpen] = useState(false);
  const [addActionOpen, setAddActionOpen] = useState(false);

  // Form states - Members
  const [memberEmail, setMemberEmail] = useState("");
  const [memberRole, setMemberRole] = useState("co_teacher");
  const [memberSpecialty, setMemberSpecialty] = useState("");

  // Form states - Notes
  const [noteType, setNoteType] = useState("observation");
  const [noteContent, setNoteContent] = useState("");
  const [noteVisibility, setNoteVisibility] = useState("team");

  // Form states - Goals
  const [goalType, setGoalType] = useState("academic");
  const [goalTitle, setGoalTitle] = useState("");
  const [goalDescription, setGoalDescription] = useState("");
  const [goalTargetDate, setGoalTargetDate] = useState("");

  // Form states - Communications
  const [commType, setCommType] = useState("email");
  const [commSubject, setCommSubject] = useState("");
  const [commContent, setCommContent] = useState("");
  const [commParticipants, setCommParticipants] = useState("");
  const [commDate, setCommDate] = useState(
    new Date().toISOString().split("T")[0],
  );

  // Form states - Action Items
  const [actionTitle, setActionTitle] = useState("");
  const [actionDescription, setActionDescription] = useState("");
  const [actionDueDate, setActionDueDate] = useState("");
  const [actionAssignedTo, setActionAssignedTo] = useState("");

  const loadStudentData = useCallback(async () => {
    try {
      const [studentRes, membersRes, notesRes, goalsRes, commsRes, actionsRes] =
        await Promise.all([
          fetch(`/api/teams/students/${studentId}`),
          fetch(`/api/teams/students/${studentId}/members`),
          fetch(`/api/teams/students/${studentId}/notes`),
          fetch(`/api/teams/students/${studentId}/goals`),
          fetch(`/api/teams/students/${studentId}/communications`),
          fetch(`/api/teams/students/${studentId}/actions`),
        ]);

      const studentData = await studentRes.json();
      const membersData = await membersRes.json();
      const notesData = await notesRes.json();
      const goalsData = await goalsRes.json();
      const commsData = await commsRes.json();
      const actionsData = await actionsRes.json();

      setStudent(studentData);
      setTeamMembers(Array.isArray(membersData) ? membersData : []);
      setNotes(Array.isArray(notesData) ? notesData : []);
      setGoals(Array.isArray(goalsData) ? goalsData : []);
      setCommunications(Array.isArray(commsData) ? commsData : []);
      setActionItems(Array.isArray(actionsData) ? actionsData : []);
    } catch (error) {
      console.error("Failed to load student data:", error);
      toast({
        title: "Error",
        description: "Failed to load student data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [studentId, toast]);

  useEffect(() => {
    loadStudentData();
  }, [loadStudentData]);

  const handleAddMember = async () => {
    if (!memberEmail) {
      toast({
        title: "Missing Email",
        description: "Please enter an email address",
        variant: "destructive",
      });
      return;
    }

    try {
      const response = await fetch(`/api/teams/students/${studentId}/members`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: memberEmail,
          role: memberRole,
          specialty: memberSpecialty,
        }),
      });

      if (!response.ok) throw new Error("Failed to add member");

      toast({
        title: "Team Member Added!",
        description: "Successfully added to student team",
      });

      setAddMemberOpen(false);
      setMemberEmail("");
      setMemberSpecialty("");
      loadStudentData();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to add team member",
        variant: "destructive",
      });
    }
  };

  const handleAddNote = async () => {
    if (!noteContent) {
      toast({
        title: "Missing Content",
        description: "Please enter note content",
        variant: "destructive",
      });
      return;
    }

    try {
      const response = await fetch(`/api/teams/students/${studentId}/notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          note_type: noteType,
          content: noteContent,
          visibility: noteVisibility,
        }),
      });

      if (!response.ok) throw new Error("Failed to add note");

      toast({
        title: "Note Added!",
        description: "Note saved successfully",
      });

      setAddNoteOpen(false);
      setNoteContent("");
      loadStudentData();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to add note",
        variant: "destructive",
      });
    }
  };

  const handleAddGoal = async () => {
    if (!goalTitle) {
      toast({
        title: "Missing Title",
        description: "Please enter goal title",
        variant: "destructive",
      });
      return;
    }

    try {
      const response = await fetch(`/api/teams/students/${studentId}/goals`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          goal_type: goalType,
          title: goalTitle,
          description: goalDescription,
          target_date: goalTargetDate,
        }),
      });

      if (!response.ok) throw new Error("Failed to add goal");

      toast({
        title: "Goal Created!",
        description: "Goal added successfully",
      });

      setAddGoalOpen(false);
      setGoalTitle("");
      setGoalDescription("");
      setGoalTargetDate("");
      loadStudentData();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create goal",
        variant: "destructive",
      });
    }
  };

  const handleAddCommunication = async () => {
    if (!commContent) {
      toast({
        title: "Missing Content",
        description: "Please enter communication details",
        variant: "destructive",
      });
      return;
    }

    try {
      const response = await fetch(
        `/api/teams/students/${studentId}/communications`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            communication_type: commType,
            subject: commSubject,
            content: commContent,
            participants: commParticipants.split(",").map((p) => p.trim()),
            date: commDate,
          }),
        },
      );

      if (!response.ok) throw new Error("Failed to log communication");

      toast({
        title: "Communication Logged!",
        description: "Communication saved successfully",
      });

      setAddCommOpen(false);
      setCommSubject("");
      setCommContent("");
      setCommParticipants("");
      loadStudentData();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to log communication",
        variant: "destructive",
      });
    }
  };

  const handleAddAction = async () => {
    if (!actionTitle) {
      toast({
        title: "Missing Title",
        description: "Please enter action item title",
        variant: "destructive",
      });
      return;
    }

    try {
      const response = await fetch(`/api/teams/students/${studentId}/actions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: actionTitle,
          description: actionDescription,
          due_date: actionDueDate,
          assigned_to: actionAssignedTo || null,
        }),
      });

      if (!response.ok) throw new Error("Failed to create action item");

      toast({
        title: "Action Item Created!",
        description: "Task added successfully",
      });

      setAddActionOpen(false);
      setActionTitle("");
      setActionDescription("");
      setActionDueDate("");
      setActionAssignedTo("");
      loadStudentData();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create action item",
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-slate-600">Loading student...</p>
      </div>
    );
  }

  if (!student) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <p className="text-slate-600 mb-4">Student not found</p>
        <Button onClick={() => router.push("/team/students")}>
          Back to Students
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div>
        <Button
          onClick={() => router.push("/team/students")}
          variant="ghost"
          className="mb-2 -ml-2"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Student Team
        </Button>

        <div className="flex items-start gap-4">
          <div className="h-20 w-20 rounded-full bg-gradient-to-br from-blue-400 to-sky-400 flex items-center justify-center text-white font-bold text-3xl">
            {student.first_name.charAt(0)}
            {student.last_name.charAt(0)}
          </div>
          <div className="flex-1">
            <h1 className="text-4xl font-bold text-slate-900">
              {student.first_name} {student.last_name}
            </h1>
            <p className="text-slate-600 mt-2 text-lg">
              Grade {student.grade_level}
              {student.student_id && ` • ID: ${student.student_id}`}
            </p>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-white/60 backdrop-blur-sm">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-blue-700" />
              <div>
                <p className="text-2xl font-bold text-slate-900">
                  {teamMembers.length}
                </p>
                <p className="text-sm text-slate-600">Team Members</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/60 backdrop-blur-sm">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <Target className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-2xl font-bold text-slate-900">
                  {goals.length}
                </p>
                <p className="text-sm text-slate-600">Active Goals</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/60 backdrop-blur-sm border-green-200">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-2xl font-bold text-slate-900">
                  {notes.length}
                </p>
                <p className="text-sm text-slate-600">Notes</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/60 backdrop-blur-sm">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <CheckSquare className="h-5 w-5 text-blue-700" />
              <div>
                <p className="text-2xl font-bold text-slate-900">
                  {actionItems.filter((a) => a.status === "pending").length}
                </p>
                <p className="text-sm text-slate-600">Pending Actions</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="goals">Goals</TabsTrigger>
          <TabsTrigger value="notes">Notes</TabsTrigger>
          <TabsTrigger value="communications">Communications</TabsTrigger>
          <TabsTrigger value="actions">Action Items</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            {/* Team Members */}
            <Card className="bg-white/60 backdrop-blur-sm">
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle className="text-slate-900">Team Members</CardTitle>
                  <Dialog open={addMemberOpen} onOpenChange={setAddMemberOpen}>
                    <DialogTrigger asChild>
                      <Button
                        size="sm"
                        className="bg-gradient-to-r from-blue-500 to-sky-500 hover:from-blue-600 hover:to-sky-600 text-white"
                      >
                        <UserPlus className="h-4 w-4 mr-1" />
                        Add
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Add Team Member</DialogTitle>
                        <DialogDescription>
                          Invite a teacher or specialist to this student's team
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label>Email Address *</Label>
                          <Input
                            type="email"
                            value={memberEmail}
                            onChange={(e) => setMemberEmail(e.target.value)}
                            placeholder="colleague@school.edu"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Role *</Label>
                          <Select
                            value={memberRole}
                            onValueChange={setMemberRole}
                          >
                            <SelectTrigger aria-label="Selection">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="co_teacher">
                                Co-Teacher
                              </SelectItem>
                              <SelectItem value="specialist">
                                Specialist
                              </SelectItem>
                              <SelectItem value="interventionist">
                                Interventionist
                              </SelectItem>
                              <SelectItem value="therapist">
                                Therapist
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label>Specialty (Optional)</Label>
                          <Input
                            value={memberSpecialty}
                            onChange={(e) => setMemberSpecialty(e.target.value)}
                            placeholder="e.g., Speech, Special Ed, OT"
                          />
                        </div>
                        <Button onClick={handleAddMember} className="w-full">
                          Add Team Member
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {teamMembers.length === 0 ? (
                  <p className="text-sm text-slate-600 text-center py-4">
                    No team members yet
                  </p>
                ) : (
                  teamMembers.map((member) => (
                    <div
                      key={member.id}
                      className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg"
                    >
                      <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-semibold">
                        {member.profiles?.full_name?.charAt(0) || "?"}
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-slate-900">
                          {member.profiles?.full_name || "Unknown"}
                        </p>
                        <p className="text-sm text-slate-600">
                          {member.role.replace("_", " ")}
                          {member.specialty && ` • ${member.specialty}`}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            {/* Recent Notes */}
            <Card className="bg-white/60 backdrop-blur-sm">
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle className="text-slate-900">Recent Notes</CardTitle>
                  <Dialog open={addNoteOpen} onOpenChange={setAddNoteOpen}>
                    <DialogTrigger asChild>
                      <Button
                        size="sm"
                        className="bg-gradient-to-r from-blue-500 to-sky-500 hover:from-blue-600 hover:to-sky-600 text-white"
                      >
                        <Plus className="h-4 w-4 mr-1" />
                        Add
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Add Note</DialogTitle>
                        <DialogDescription>
                          Record an observation or note about this student
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label>Note Type</Label>
                          <Select value={noteType} onValueChange={setNoteType}>
                            <SelectTrigger aria-label="Selection">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="observation">
                                Observation
                              </SelectItem>
                              <SelectItem value="behavior">Behavior</SelectItem>
                              <SelectItem value="academic">Academic</SelectItem>
                              <SelectItem value="social">Social</SelectItem>
                              <SelectItem value="medical">Medical</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label>Content *</Label>
                          <Textarea
                            value={noteContent}
                            onChange={(e) => setNoteContent(e.target.value)}
                            placeholder="Note details..."
                            rows={5}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Visibility</Label>
                          <Select
                            value={noteVisibility}
                            onValueChange={setNoteVisibility}
                          >
                            <SelectTrigger aria-label="Selection">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="team">
                                Team (all members can see)
                              </SelectItem>
                              <SelectItem value="private">
                                Private (only you)
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <Button onClick={handleAddNote} className="w-full">
                          Save Note
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {notes.length === 0 ? (
                  <p className="text-sm text-slate-600 text-center py-4">
                    No notes yet
                  </p>
                ) : (
                  notes.slice(0, 3).map((note) => (
                    <div key={note.id} className="p-3 bg-slate-50 rounded-lg">
                      <div className="flex items-start justify-between mb-2">
                        <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-semibold rounded">
                          {note.note_type}
                        </span>
                        <span className="text-xs text-slate-500">
                          {new Date(note.created_at).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-sm text-slate-700 line-clamp-2">
                        {note.content}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        by {note.profiles?.full_name || "Unknown"}
                      </p>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>

          {/* Continue with remaining sections in next response due to token limits */}
        </TabsContent>

        {/* Goals Tab - Building next */}
        <TabsContent value="goals">
          <Card className="bg-white/60 backdrop-blur-sm">
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle className="text-slate-900">
                  Goals & Progress
                </CardTitle>
                <Dialog open={addGoalOpen} onOpenChange={setAddGoalOpen}>
                  <DialogTrigger asChild>
                    <Button className="bg-gradient-to-r from-blue-500 to-sky-500 hover:from-blue-600 hover:to-sky-600 text-white">
                      <Plus className="h-4 w-4 mr-2" />
                      Add Goal
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Create Goal</DialogTitle>
                      <DialogDescription>
                        Set a goal for this student to track progress
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label>Goal Type</Label>
                        <Select value={goalType} onValueChange={setGoalType}>
                          <SelectTrigger aria-label="Selection">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="iep">IEP Goal</SelectItem>
                            <SelectItem value="intervention">
                              Intervention
                            </SelectItem>
                            <SelectItem value="behavior">Behavior</SelectItem>
                            <SelectItem value="academic">Academic</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Title *</Label>
                        <Input
                          value={goalTitle}
                          onChange={(e) => setGoalTitle(e.target.value)}
                          placeholder="e.g., Read 100 words per minute"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Description</Label>
                        <Textarea
                          value={goalDescription}
                          onChange={(e) => setGoalDescription(e.target.value)}
                          placeholder="Additional details..."
                          rows={3}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Target Date</Label>
                        <Input
                          type="date"
                          value={goalTargetDate}
                          onChange={(e) => setGoalTargetDate(e.target.value)}
                        />
                      </div>
                      <Button onClick={handleAddGoal} className="w-full">
                        Create Goal
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              {goals.length === 0 ? (
                <div className="text-center py-12">
                  <Target className="h-12 w-12 text-slate-400 mx-auto mb-4" />
                  <p className="text-slate-600 mb-4">No goals yet</p>
                  <Button onClick={() => setAddGoalOpen(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Create First Goal
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {goals.map((goal) => (
                    <Card key={goal.id} className="">
                      <CardContent className="pt-6">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <span
                                className={`px-2 py-1 text-xs font-semibold rounded ${
                                  goal.goal_type === "iep"
                                    ? "bg-blue-100 text-blue-800"
                                    : goal.goal_type === "intervention"
                                      ? "bg-blue-100 text-blue-800"
                                      : goal.goal_type === "behavior"
                                        ? "bg-amber-100 text-amber-800"
                                        : "bg-green-100 text-green-800"
                                }`}
                              >
                                {goal.goal_type}
                              </span>
                              <span
                                className={`px-2 py-1 text-xs font-semibold rounded ${
                                  goal.status === "active"
                                    ? "bg-green-100 text-green-800"
                                    : goal.status === "completed"
                                      ? "bg-blue-100 text-blue-800"
                                      : "bg-slate-100 text-slate-800"
                                }`}
                              >
                                {goal.status}
                              </span>
                            </div>
                            <h3 className="font-semibold text-slate-900 mb-2">
                              {goal.title}
                            </h3>
                            {goal.description && (
                              <p className="text-sm text-slate-600 mb-2">
                                {goal.description}
                              </p>
                            )}
                            {goal.target_date && (
                              <p className="text-xs text-slate-500">
                                Target:{" "}
                                {new Date(
                                  goal.target_date,
                                ).toLocaleDateString()}
                              </p>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notes Tab */}
        <TabsContent value="notes">
          <Card className="bg-white/60 backdrop-blur-sm">
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle className="text-slate-900">All Notes</CardTitle>
                <Button
                  onClick={() => setAddNoteOpen(true)}
                  className="bg-gradient-to-r from-blue-500 to-sky-500 hover:from-blue-600 hover:to-sky-600 text-white"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Note
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {notes.length === 0 ? (
                <div className="text-center py-12">
                  <FileText className="h-12 w-12 text-slate-400 mx-auto mb-4" />
                  <p className="text-slate-600 mb-4">No notes yet</p>
                  <Button onClick={() => setAddNoteOpen(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add First Note
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  {notes.map((note) => (
                    <Card key={note.id} className="">
                      <CardContent className="pt-6">
                        <div className="flex items-start justify-between mb-2">
                          <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-semibold rounded">
                            {note.note_type}
                          </span>
                          <span className="text-xs text-slate-500">
                            {new Date(note.created_at).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-slate-700 mb-2 whitespace-pre-line">
                          {note.content}
                        </p>
                        <p className="text-xs text-slate-500">
                          by {note.profiles?.full_name || "Unknown"} •{" "}
                          {note.visibility}
                        </p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Communications Tab */}
        <TabsContent value="communications">
          <Card className="bg-white/60 backdrop-blur-sm">
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle className="text-slate-900">
                  Communication Log
                </CardTitle>
                <Dialog open={addCommOpen} onOpenChange={setAddCommOpen}>
                  <DialogTrigger asChild>
                    <Button className="bg-gradient-to-r from-blue-500 to-sky-500 hover:from-blue-600 hover:to-sky-600 text-white">
                      <Plus className="h-4 w-4 mr-2" />
                      Log Communication
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Log Communication</DialogTitle>
                      <DialogDescription>
                        Record a parent meeting, email, or team discussion
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label>Type</Label>
                        <Select value={commType} onValueChange={setCommType}>
                          <SelectTrigger aria-label="Selection">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="parent_meeting">
                              Parent Meeting
                            </SelectItem>
                            <SelectItem value="team_meeting">
                              Team Meeting
                            </SelectItem>
                            <SelectItem value="email">Email</SelectItem>
                            <SelectItem value="phone">Phone Call</SelectItem>
                            <SelectItem value="note">Note Home</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Subject</Label>
                        <Input
                          value={commSubject}
                          onChange={(e) => setCommSubject(e.target.value)}
                          placeholder="Brief subject line"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Details *</Label>
                        <Textarea
                          value={commContent}
                          onChange={(e) => setCommContent(e.target.value)}
                          placeholder="What was discussed..."
                          rows={4}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Participants (comma-separated)</Label>
                        <Input
                          value={commParticipants}
                          onChange={(e) => setCommParticipants(e.target.value)}
                          placeholder="Mom, Dad, Principal"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Date</Label>
                        <Input
                          type="date"
                          value={commDate}
                          onChange={(e) => setCommDate(e.target.value)}
                        />
                      </div>
                      <Button
                        onClick={handleAddCommunication}
                        className="w-full"
                      >
                        Log Communication
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              {communications.length === 0 ? (
                <div className="text-center py-12">
                  <MessageSquare className="h-12 w-12 text-slate-400 mx-auto mb-4" />
                  <p className="text-slate-600 mb-4">
                    No communications logged yet
                  </p>
                  <Button onClick={() => setAddCommOpen(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Log First Communication
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  {communications.map((comm) => (
                    <Card key={comm.id} className="">
                      <CardContent className="pt-6">
                        <div className="flex items-start justify-between mb-2">
                          <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs font-semibold rounded">
                            {comm.communication_type.replace("_", " ")}
                          </span>
                          <span className="text-xs text-slate-500">
                            {new Date(comm.date).toLocaleDateString()}
                          </span>
                        </div>
                        {comm.subject && (
                          <h4 className="font-semibold text-slate-900 mb-2">
                            {comm.subject}
                          </h4>
                        )}
                        <p className="text-sm text-slate-700 mb-2 whitespace-pre-line">
                          {comm.content}
                        </p>
                        {comm.participants && comm.participants.length > 0 && (
                          <p className="text-xs text-slate-500">
                            Participants: {comm.participants.join(", ")}
                          </p>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Action Items Tab */}
        <TabsContent value="actions">
          <Card className="bg-white/60 backdrop-blur-sm">
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle className="text-slate-900">Action Items</CardTitle>
                <Dialog open={addActionOpen} onOpenChange={setAddActionOpen}>
                  <DialogTrigger asChild>
                    <Button className="bg-gradient-to-r from-blue-500 to-sky-500 hover:from-blue-600 hover:to-sky-600 text-white">
                      <Plus className="h-4 w-4 mr-2" />
                      Create Action
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Create Action Item</DialogTitle>
                      <DialogDescription>
                        Assign a task related to this student
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label>Title *</Label>
                        <Input
                          value={actionTitle}
                          onChange={(e) => setActionTitle(e.target.value)}
                          placeholder="e.g., Update IEP progress report"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Description</Label>
                        <Textarea
                          value={actionDescription}
                          onChange={(e) => setActionDescription(e.target.value)}
                          placeholder="Additional details..."
                          rows={3}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Assign To (email)</Label>
                        <Input
                          type="email"
                          value={actionAssignedTo}
                          onChange={(e) => setActionAssignedTo(e.target.value)}
                          placeholder="colleague@school.edu (optional)"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Due Date</Label>
                        <Input
                          type="date"
                          value={actionDueDate}
                          onChange={(e) => setActionDueDate(e.target.value)}
                        />
                      </div>
                      <Button onClick={handleAddAction} className="w-full">
                        Create Action Item
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              {actionItems.length === 0 ? (
                <div className="text-center py-12">
                  <CheckSquare className="h-12 w-12 text-slate-400 mx-auto mb-4" />
                  <p className="text-slate-600 mb-4">No action items yet</p>
                  <Button onClick={() => setAddActionOpen(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Create First Action
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  {actionItems.map((action) => (
                    <Card key={action.id} className="">
                      <CardContent className="pt-6">
                        <div className="flex items-start justify-between mb-2">
                          <span
                            className={`px-2 py-1 text-xs font-semibold rounded ${
                              action.status === "pending"
                                ? "bg-amber-100 text-amber-800"
                                : action.status === "in_progress"
                                  ? "bg-blue-100 text-blue-800"
                                  : "bg-green-100 text-green-800"
                            }`}
                          >
                            {action.status.replace("_", " ")}
                          </span>
                          {action.due_date && (
                            <span className="text-xs text-slate-500">
                              Due:{" "}
                              {new Date(action.due_date).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                        <h4 className="font-semibold text-slate-900 mb-2">
                          {action.title}
                        </h4>
                        {action.description && (
                          <p className="text-sm text-slate-700 mb-2">
                            {action.description}
                          </p>
                        )}
                        {action.profiles?.full_name && (
                          <p className="text-xs text-slate-500">
                            Assigned to: {action.profiles.full_name}
                          </p>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
