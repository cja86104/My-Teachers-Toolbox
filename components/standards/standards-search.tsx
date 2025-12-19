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
import { StandardCard } from "@/components/standards/standard-card";
import { useStandards } from "@/hooks/use-standards";
import { LoadingSpinner } from "@/components/shared/loading-spinner";
import { EmptyState } from "@/components/shared/empty-state";
import { Search, BookMarked } from "lucide-react";
import type { StandardFilters } from "@/types/standard";

const GRADE_LEVELS = ["K", "1", "2", "3", "4", "5"];

const SUBJECTS = [
  { value: "reading", label: "Reading/ELA" },
  { value: "writing", label: "Writing" },
  { value: "math", label: "Math" },
  { value: "science", label: "Science" },
  { value: "social_studies", label: "Social Studies" },
];

const STATES = [
  { value: "common_core", label: "Common Core" },
  { value: "virginia_sol", label: "Virginia SOL" },
  { value: "texas_teks", label: "Texas TEKS" },
  { value: "california", label: "California" },
  { value: "florida", label: "Florida" },
  { value: "new_york", label: "New York" },
];

interface StandardsSearchProps {
  defaultGradeLevel?: string;
  defaultState?: string;
}

export function StandardsSearch({
  defaultGradeLevel,
  defaultState,
}: StandardsSearchProps) {
  const [search, setSearch] = useState("");
  const [selectedGrade, setSelectedGrade] = useState(defaultGradeLevel || "");
  const [selectedSubject, setSelectedSubject] = useState("");
  const [selectedState, setSelectedState] = useState(
    defaultState || "common_core",
  );

  const filters: StandardFilters = {
    search: search || undefined,
    grade_level: selectedGrade || undefined,
    subject: (selectedSubject as any) || undefined,
    state: (selectedState as any) || undefined,
  };

  const { standards, loading } = useStandards(filters);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Search Standards</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by code or keyword..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label className="text-slate-900" className="text-slate-900">
                State
              </Label>
              <Select value={selectedState} onValueChange={setSelectedState}>
                <SelectTrigger>
                  <SelectValue placeholder="Select state" />
                </SelectTrigger>
                <SelectContent>
                  {STATES.map((state) => (
                    <SelectItem key={state.value} value={state.value}>
                      {state.label}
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

            <div className="space-y-2">
              <Label className="text-slate-900" className="text-slate-900">
                Subject
              </Label>
              <Select
                value={selectedSubject}
                onValueChange={setSelectedSubject}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All subjects" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All subjects</SelectItem>
                  {SUBJECTS.map((subject) => (
                    <SelectItem key={subject.value} value={subject.value}>
                      {subject.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {loading ? (
        <div className="flex justify-center py-12">
          <LoadingSpinner size="lg" />
        </div>
      ) : standards.length === 0 ? (
        <Card>
          <CardContent className="py-12">
            <EmptyState
              icon={BookMarked}
              title="No standards found"
              description="Try adjusting your filters or search terms"
            />
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {standards.map((standard) => (
            <StandardCard key={standard.id} standard={standard} />
          ))}
        </div>
      )}
    </div>
  );
}
