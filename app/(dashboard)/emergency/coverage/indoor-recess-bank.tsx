"use client";

import { useState } from "react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import { Button } from "@/components/ui/button";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { Badge } from "@/components/ui/badge";

import { CloudRain, Volume2, VolumeX, Clock, Package } from "lucide-react";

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

interface Activity {
  id: string;

  name: string;

  noise_level: "quiet" | "moderate" | "active";

  duration: string;

  materials: string[];

  description: string;

  grade_range: string;
}

const activities: Activity[] = [
  {
    id: "1",

    name: "Silent Reading",

    noise_level: "quiet",

    duration: "15-30 min",

    materials: ["Books", "Reading corner"],

    description:
      "Students read independently at their desks or in the reading corner.",

    grade_range: "K-5",
  },

  {
    id: "2",

    name: "Drawing/Coloring",

    noise_level: "quiet",

    duration: "15-30 min",

    materials: ["Paper", "Crayons/Markers", "Coloring books"],

    description:
      "Free draw or use coloring sheets. Provide themed prompts if needed.",

    grade_range: "K-5",
  },

  {
    id: "3",

    name: "Board Games",

    noise_level: "moderate",

    duration: "20-30 min",

    materials: ["Board games", "Card games"],

    description:
      "Small groups play age-appropriate board games. Monitor for fairness.",

    grade_range: "1-5",
  },

  {
    id: "4",

    name: "Puzzles",

    noise_level: "quiet",

    duration: "15-30 min",

    materials: ["Jigsaw puzzles", "Brain teasers"],

    description: "Individual or partner puzzle work. Great for calming energy.",

    grade_range: "K-5",
  },

  {
    id: "5",

    name: "Brain Breaks Dance Party",

    noise_level: "active",

    duration: "5-10 min",

    materials: ["Music player", "GoNoodle or YouTube"],

    description:
      "Short dance videos to burn energy. Keep it structured with a timer.",

    grade_range: "K-3",
  },

  {
    id: "6",

    name: "Simon Says",

    noise_level: "moderate",

    duration: "10-15 min",

    materials: ["None"],

    description:
      "Classic game that keeps students moving but controlled. Teacher leads.",

    grade_range: "K-2",
  },

  {
    id: "7",

    name: "Heads Up 7 Up",

    noise_level: "quiet",

    duration: "10-15 min",

    materials: ["None"],

    description:
      "Students put heads down, 7 students tap others. Good for calming down.",

    grade_range: "1-5",
  },

  {
    id: "8",

    name: "LEGO Building",

    noise_level: "moderate",

    duration: "20-30 min",

    materials: ["LEGO sets", "Building blocks"],

    description:
      "Free build or give challenges. Great for creativity and problem-solving.",

    grade_range: "K-5",
  },

  {
    id: "9",

    name: "Four Corners",

    noise_level: "active",

    duration: "10-15 min",

    materials: ["None"],

    description:
      "Students pick corners, one is eliminated. Burns energy in controlled way.",

    grade_range: "K-5",
  },

  {
    id: "10",

    name: "Educational Videos",

    noise_level: "quiet",

    duration: "15-30 min",

    materials: ["Projector", "YouTube or streaming"],

    description:
      "Age-appropriate educational content. BrainPOP, National Geographic Kids.",

    grade_range: "K-5",
  },

  {
    id: "11",

    name: "Origami",

    noise_level: "quiet",

    duration: "15-30 min",

    materials: ["Origami paper", "Instructions"],

    description:
      "Follow-along paper folding. Great for fine motor skills and focus.",

    grade_range: "2-5",
  },

  {
    id: "12",

    name: "Freeze Dance",

    noise_level: "active",

    duration: "10-15 min",

    materials: ["Music player"],

    description:
      "Dance when music plays, freeze when it stops. High energy release.",

    grade_range: "K-3",
  },

  {
    id: "13",

    name: "I Spy",

    noise_level: "quiet",

    duration: "10-20 min",

    materials: ["None"],

    description:
      "Whole class or small groups. Good for observation and vocabulary.",

    grade_range: "K-2",
  },

  {
    id: "14",

    name: "Charades",

    noise_level: "moderate",

    duration: "15-20 min",

    materials: ["Word cards (optional)"],

    description:
      "Act out animals, actions, or vocabulary words. Educational and fun.",

    grade_range: "1-5",
  },

  {
    id: "15",

    name: "Yoga/Stretching",

    noise_level: "quiet",

    duration: "10-15 min",

    materials: ["Yoga video or cards"],

    description:
      "Calming stretches and breathing. Great for refocusing energy.",

    grade_range: "K-5",
  },
];

export function IndoorRecessBank({ profile }: { profile: Profile }) {
  const [searchTerm, setSearchTerm] = useState("");

  const [noiseFilter, setNoiseFilter] = useState<string>("all");

  const [durationFilter, setDurationFilter] = useState<string>("all");

  const filteredActivities = activities.filter((activity) => {
    const matchesSearch =
      activity.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      activity.description.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesNoise =
      noiseFilter === "all" || activity.noise_level === noiseFilter;

    const matchesDuration =
      durationFilter === "all" || activity.duration.includes(durationFilter);

    return matchesSearch && matchesNoise && matchesDuration;
  });

  const getNoiseIcon = (level: string) => {
    if (level === "quiet") return <VolumeX className="h-4 w-4" />;

    if (level === "active") return <Volume2 className="h-4 w-4" />;

    return <Volume2 className="h-4 w-4 opacity-50" />;
  };

  const getNoiseColor = (level: string) => {
    if (level === "quiet")
      return "bg-green-100 text-green-800 border-green-300";

    if (level === "active") return "bg-red-100 text-red-800 border-red-300";

    return "bg-yellow-100 text-yellow-800 border-yellow-300";
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <CloudRain className="h-6 w-6 text-cyan-600" />
          Indoor Recess Activity Bank
        </h2>

        <p className="text-slate-900 mt-1">
          Quick activities organized by noise level and time needed
        </p>
      </div>

      <Card className="bg-white/60 backdrop-blur-sm border-cyan-300/50 text-slate-900">
        <CardHeader>
          <CardTitle className="text-slate-900">Filter Activities</CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label className="text-sm font-medium text-slate-900">
                Search
              </Label>

              <Input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search activities..."
                className="bg-white/60 border-cyan-300/50 text-slate-900"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium text-slate-900">
                Noise Level
              </Label>

              <Select value={noiseFilter} onValueChange={setNoiseFilter}>
                <SelectTrigger aria-label="Activity Type" className="bg-white/60 border-cyan-300/50 text-slate-900">
                  <SelectValue />
                </SelectTrigger>

                <SelectContent>
                  <SelectItem value="all">All Levels</SelectItem>

                  <SelectItem value="quiet">Quiet</SelectItem>

                  <SelectItem value="moderate">Moderate</SelectItem>

                  <SelectItem value="active">Active</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium text-slate-900">
                Duration
              </Label>

              <Select value={durationFilter} onValueChange={setDurationFilter}>
                <SelectTrigger aria-label="Activity Type" className="bg-white/60 border-cyan-300/50 text-slate-900">
                  <SelectValue />
                </SelectTrigger>

                <SelectContent>
                  <SelectItem value="all">All Durations</SelectItem>

                  <SelectItem value="5">5-10 min (Quick)</SelectItem>

                  <SelectItem value="15">15-20 min (Medium)</SelectItem>

                  <SelectItem value="30">30+ min (Long)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredActivities.map((activity) => (
          <Card
            key={activity.id}
            className="bg-white/60 backdrop-blur-sm border-cyan-300/50 hover:shadow-lg transition-shadow text-slate-900"
          >
            <CardHeader>
              <div className="flex justify-between items-start">
                <CardTitle className="text-lg text-slate-900">
                  {activity.name}
                </CardTitle>

                <div className="flex gap-2">
                  <Badge
                    className={`${getNoiseColor(activity.noise_level)} flex items-center gap-1`}
                  >
                    {getNoiseIcon(activity.noise_level)}

                    {activity.noise_level}
                  </Badge>
                </div>
              </div>

              <div className="flex gap-2 mt-2">
                <Badge
                  variant="outline"
                  className="bg-blue-50 text-blue-800 border-blue-300"
                >
                  <Clock className="h-3 w-3 mr-1" />

                  {activity.duration}
                </Badge>

                <Badge
                  variant="outline"
                  className="bg-purple-50 text-purple-800 border-purple-300"
                >
                  {activity.grade_range}
                </Badge>
              </div>
            </CardHeader>

            <CardContent className="space-y-3">
              <p className="text-sm text-slate-900">{activity.description}</p>

              <div>
                <p className="text-sm font-semibold text-slate-900 flex items-center gap-1 mb-2">
                  <Package className="h-4 w-4" />
                  Materials:
                </p>

                <div className="flex flex-wrap gap-2">
                  {activity.materials.map((material, idx) => (
                    <Badge
                      key={idx}
                      variant="secondary"
                      className="bg-slate-100 text-slate-900 border-slate-300 text-slate-900"
                    >
                      {material}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredActivities.length === 0 && (
        <Card className="bg-white/60 backdrop-blur-sm border-slate-200 text-slate-900">
          <CardContent className="py-12 text-center">
            <CloudRain className="h-12 w-12 text-slate-400 mx-auto mb-4" />

            <h3 className="text-lg font-semibold text-slate-900 mb-2">
              No Activities Found
            </h3>

            <p className="text-slate-900">Try adjusting your filters</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
