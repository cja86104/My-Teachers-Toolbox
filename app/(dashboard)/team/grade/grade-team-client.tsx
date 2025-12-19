"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import { Plus, Users, ArrowLeft, Share2, MessageSquare } from "lucide-react";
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

interface GradeTeam {
  id: string;
  name: string;
  grade_level: string;
  school_name: string | null;
  description: string | null;
  member_count: number;
  resource_count: number;
}

export function GradeTeamClient({
  profile,
  userId,
}: {
  profile: Profile;
  userId: string;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [teams, setTeams] = useState<GradeTeam[]>([]);
  const [loading, setLoading] = useState(true);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);

  const [teamName, setTeamName] = useState("");
  const [gradeLevel, setGradeLevel] = useState(profile.grade_level || "");
  const [schoolName, setSchoolName] = useState(profile.school_name || "");
  const [description, setDescription] = useState("");

  useEffect(() => {
    loadTeams();
  }, []);

  const loadTeams = async () => {
    try {
      const response = await fetch("/api/teams/grade");
      const data = await response.json();
      setTeams(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Failed to load teams:", error);
      setTeams([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTeam = async () => {
    if (!teamName || !gradeLevel) {
      toast({
        title: "Missing Information",
        description: "Please provide team name and grade level",
        variant: "destructive",
      });
      return;
    }

    try {
      const response = await fetch("/api/teams/grade", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: teamName,
          grade_level: gradeLevel,
          school_name: schoolName,
          description,
        }),
      });

      if (!response.ok) throw new Error("Failed to create team");

      toast({
        title: "Team Created!",
        description: "Your grade team is ready",
      });

      setCreateDialogOpen(false);
      setTeamName("");
      setDescription("");
      loadTeams();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create team",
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
          <h1 className="text-4xl font-bold text-slate-900">Grade Team</h1>
          <p className="text-slate-900 mt-2 text-lg">
            Share resources and collaborate with your grade-level colleagues
          </p>
        </div>
        <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-slate-900">
              <Plus className="h-4 w-4 mr-2" />
              Create Team
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Grade Team</DialogTitle>
              <DialogDescription>
                Set up a team to share resources with your grade-level
                colleagues
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-slate-900" className="text-slate-900">
                  Team Name *
                </Label>
                <Input
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                  placeholder="e.g., 3rd Grade Team 2024-25"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-slate-900" className="text-slate-900">
                  Grade Level *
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
              <div className="space-y-2">
                <Label className="text-slate-900" className="text-slate-900">
                  School Name
                </Label>
                <Input
                  value={schoolName}
                  onChange={(e) => setSchoolName(e.target.value)}
                  placeholder="Optional"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-slate-900" className="text-slate-900">
                  Description
                </Label>
                <Textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="What's this team for?"
                  rows={3}
                />
              </div>
              <Button onClick={handleCreateTeam} className="w-full">
                Create Team
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <p className="text-slate-900">Loading teams...</p>
        </div>
      ) : teams.length === 0 ? (
        <Card className="bg-white/60 backdrop-blur-sm border-slate-200 text-slate-900">
          <CardContent className="py-12 text-center">
            <Users className="h-12 w-12 text-slate-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-slate-900 mb-2">
              No Grade Teams Yet
            </h3>
            <p className="text-slate-900 mb-4">
              Create a team to start sharing resources with your colleagues
            </p>
            <Button
              onClick={() => setCreateDialogOpen(true)}
              className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-slate-900"
            >
              <Plus className="h-4 w-4 mr-2" />
              Create Your First Team
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {teams.map((team) => (
            <Card
              key={team.id}
              className="bg-white/60 backdrop-blur-sm border-blue-200 hover:shadow-lg transition-all cursor-pointer text-slate-900"
              onClick={() => router.push(`/team/grade/${team.id}`)}
            >
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-xl text-slate-900">
                      {team.name}
                    </CardTitle>
                    <p className="text-sm text-slate-900 mt-1">
                      Grade {team.grade_level}
                      {team.school_name && ` • ${team.school_name}`}
                    </p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {team.description && (
                  <p className="text-sm text-slate-900">{team.description}</p>
                )}
                <div className="flex items-center gap-4 text-sm">
                  <div className="flex items-center gap-1 text-slate-900">
                    <Users className="h-4 w-4" />
                    <span>{team.member_count} members</span>
                  </div>
                  <div className="flex items-center gap-1 text-slate-900">
                    <Share2 className="h-4 w-4" />
                    <span>{team.resource_count} resources</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
