"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ActivityCard } from "@/components/activities/activity-card";
import { useActivities } from "@/hooks/use-activities";
import { LoadingSpinner } from "@/components/shared/loading-spinner";
import { EmptyState } from "@/components/shared/empty-state";
import { Search, Filter, Library } from "lucide-react";
import type { ActivityFilters } from "@/types/activity";

const ACTIVITY_TYPES = [
  { value: "bell_ringer", label: "Bell Ringers" },
  { value: "brain_break", label: "Brain Breaks" },
  { value: "transition", label: "Transitions" },
  { value: "morning_circle", label: "Morning Circle" },
  { value: "closing_circle", label: "Closing Circle" },
  { value: "fast_finisher", label: "Fast Finishers" },
  { value: "filler", label: "Emergency Fillers" },
];

const ENERGY_LEVELS = [
  { value: "calm", label: "Calm" },
  { value: "moderate", label: "Moderate" },
  { value: "high", label: "High Energy" },
];

const GRADE_LEVELS = ["K", "1", "2", "3", "4", "5"];

interface ActivitySearchProps {
  userId: string;
  defaultGradeLevel?: string;
}

export function ActivitySearch({
  userId,
  defaultGradeLevel,
}: ActivitySearchProps) {
  const [search, setSearch] = useState("");
  const [selectedType, setSelectedType] = useState<string>("");
  const [selectedEnergy, setSelectedEnergy] = useState<string>("");
  const [selectedGrade, setSelectedGrade] = useState(defaultGradeLevel || "");
  const [showFilters, setShowFilters] = useState(false);

  const filters: ActivityFilters = {
    search: search || undefined,
    type: selectedType ? [selectedType as any] : undefined,
    energy_level: selectedEnergy ? [selectedEnergy as any] : undefined,
    grade_levels: selectedGrade ? [selectedGrade] : undefined,
  };

  const { activities, loading } = useActivities(filters);

  const clearFilters = () => {
    setSearch("");
    setSelectedType("");
    setSelectedEnergy("");
    setSelectedGrade(defaultGradeLevel || "");
  };

  const activeFilterCount = [
    selectedType,
    selectedEnergy,
    selectedGrade !== defaultGradeLevel,
  ].filter(Boolean).length;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Search Activities</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search activities..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <Button
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
            >
              <Filter className="mr-2 h-4 w-4" />
              Filters
              {activeFilterCount > 0 && (
                <Badge variant="secondary" className="ml-2">
                  {activeFilterCount}
                </Badge>
              )}
            </Button>
          </div>

          {showFilters && (
            <div className="grid md:grid-cols-3 gap-4 pt-4 border-t">
              <div className="space-y-2">
                <Label className="text-slate-900" className="text-slate-900">
                  Activity Type
                </Label>
                <Select value={selectedType} onValueChange={setSelectedType}>
                  <SelectTrigger>
                    <SelectValue placeholder="All types" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All types</SelectItem>
                    {ACTIVITY_TYPES.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-slate-900" className="text-slate-900">
                  Energy Level
                </Label>
                <Select
                  value={selectedEnergy}
                  onValueChange={setSelectedEnergy}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="All levels" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All levels</SelectItem>
                    {ENERGY_LEVELS.map((level) => (
                      <SelectItem key={level.value} value={level.value}>
                        {level.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-slate-900" className="text-slate-900">
                  Grade Level
                </Label>
                <Select value={selectedGrade} onValueChange={setSelectedGrade}>
                  <SelectTrigger>
                    <SelectValue placeholder="All grades" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All grades</SelectItem>
                    {GRADE_LEVELS.map((grade) => (
                      <SelectItem key={grade} value={grade}>
                        {grade === "K" ? "Kindergarten" : `Grade ${grade}`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {activeFilterCount > 0 && (
                <div className="md:col-span-3">
                  <Button variant="ghost" onClick={clearFilters}>
                    Clear all filters
                  </Button>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {loading ? (
        <div className="flex justify-center py-12">
          <LoadingSpinner size="lg" />
        </div>
      ) : activities.length === 0 ? (
        <Card>
          <CardContent className="py-12">
            <EmptyState
              icon={Library}
              title="No activities found"
              description="Try adjusting your filters or search terms"
            />
          </CardContent>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {activities.map((activity) => (
            <ActivityCard
              key={activity.id}
              activity={activity}
              userId={userId}
            />
          ))}
        </div>
      )}
    </div>
  );
}
