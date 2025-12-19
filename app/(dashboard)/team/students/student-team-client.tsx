"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import { Plus, UserCheck, ArrowLeft, Users } from "lucide-react";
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
  id: string;
  grade_level: string | null;
  school_name: string | null;
  full_name: string | null;
}

interface Student {
  id: string;
  first_name: string;
  last_name: string;
  student_id: string | null;
  grade_level: string | null;
  photo_url: string | null;
  team_member_count: number;
  notes_count: number;
  goals_count: number;
}

export function StudentTeamClient({
  profile,
  userId,
}: {
  profile: Profile;
  userId: string;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [studentId, setStudentId] = useState("");
  const [gradeLevel, setGradeLevel] = useState(profile.grade_level || "");

  useEffect(() => {
    loadStudents();
  }, []);

  const loadStudents = async () => {
    try {
      const response = await fetch("/api/teams/students");
      const data = await response.json();
      setStudents(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Failed to load students:", error);
      setStudents([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateStudent = async () => {
    if (!firstName || !lastName) {
      toast({
        title: "Missing Information",
        description: "Please provide first and last name",
        variant: "destructive",
      });
      return;
    }

    try {
      const response = await fetch("/api/teams/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          first_name: firstName,
          last_name: lastName,
          student_id: studentId,
          grade_level: gradeLevel,
        }),
      });

      if (!response.ok) throw new Error("Failed to create student");

      toast({
        title: "Student Added!",
        description: "Student profile created successfully",
      });

      setCreateDialogOpen(false);
      setFirstName("");
      setLastName("");
      setStudentId("");
      loadStudents();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create student",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <Button
            onClick={() => router.push("/team")}
            variant="ghost"
            className="mb-2 -ml-2"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Teams
          </Button>
          <h1 className="text-4xl font-bold text-slate-900">Student Team</h1>
          <p className="text-slate-900 mt-2 text-lg">
            Collaborate with co-teachers and specialists on shared students
          </p>
        </div>
        <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-slate-900">
              <Plus className="h-4 w-4 mr-2" />
              Add Student
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Student</DialogTitle>
              <DialogDescription>
                Create a student profile to collaborate with your team
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-slate-900" className="text-slate-900">
                    First Name *
                  </Label>
                  <Input
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="First name"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-slate-900" className="text-slate-900">
                    Last Name *
                  </Label>
                  <Input
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Last name"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-slate-900" className="text-slate-900">
                  Student ID (Optional)
                </Label>
                <Input
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  placeholder="12345"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-slate-900" className="text-slate-900">
                  Grade Level
                </Label>
                <Select value={gradeLevel} onValueChange={setGradeLevel}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select grade" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="K">Kindergarten</SelectItem>
                    <SelectItem value="1">1st Grade</SelectItem>
                    <SelectItem value="2">2nd Grade</SelectItem>
                    <SelectItem value="3">3rd Grade</SelectItem>
                    <SelectItem value="4">4th Grade</SelectItem>
                    <SelectItem value="5">5th Grade</SelectItem>
                    <SelectItem value="6">6th Grade</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={handleCreateStudent} className="w-full">
                Add Student
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <p className="text-slate-900">Loading students...</p>
        </div>
      ) : students.length === 0 ? (
        <Card className="bg-white/60 backdrop-blur-sm border-slate-200 text-slate-900">
          <CardContent className="py-12 text-center">
            <UserCheck className="h-12 w-12 text-slate-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-slate-900 mb-2">
              No Students Yet
            </h3>
            <p className="text-slate-900 mb-4">
              Add students to start collaborating with your team
            </p>
            <Button
              onClick={() => setCreateDialogOpen(true)}
              className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-slate-900"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Your First Student
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {students.map((student) => (
            <Card
              key={student.id}
              className="bg-white/60 backdrop-blur-sm border-purple-200 hover:shadow-lg transition-all cursor-pointer text-slate-900"
              onClick={() => router.push(`/team/students/${student.id}`)}
            >
              <CardHeader>
                <div className="flex items-start gap-3">
                  <div className="h-12 w-12 rounded-full bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center text-slate-900 font-bold text-lg">
                    {student.first_name.charAt(0)}
                    {student.last_name.charAt(0)}
                  </div>
                  <div className="flex-1">
                    <CardTitle className="text-xl text-slate-900">
                      {student.first_name} {student.last_name}
                    </CardTitle>
                    <p className="text-sm text-slate-900 mt-1">
                      Grade {student.grade_level}
                      {student.student_id && ` • ID: ${student.student_id}`}
                    </p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex items-center gap-4 text-sm">
                  <div className="flex items-center gap-1 text-slate-900">
                    <Users className="h-4 w-4" />
                    <span>{student.team_member_count} team members</span>
                  </div>
                </div>
                <div className="flex gap-2 text-xs">
                  <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded font-semibold">
                    {student.notes_count} notes
                  </span>
                  <span className="px-2 py-1 bg-pink-100 text-pink-800 rounded font-semibold">
                    {student.goals_count} goals
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
