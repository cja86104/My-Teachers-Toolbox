"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Trash2 } from "lucide-react";

interface Subject {
  id: string;
  name: string;
  duration: number;
  days: number;
  standards: string;
  objectives: string;
  notes: string;
}

interface SubjectInputProps {
  subject: Subject;
  index: number;
  onUpdate: (id: string, field: keyof Subject, value: string | number) => void;
  onRemove: (id: string) => void;
  disabled: boolean;
}

export function SubjectInput({
  subject,
  index,
  onUpdate,
  onRemove,
  disabled,
}: SubjectInputProps) {
  const handleDurationChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (value === "") {
      onUpdate(subject.id, "duration", 0);
    } else {
      const num = parseInt(value);
      if (!isNaN(num)) {
        onUpdate(subject.id, "duration", num);
      }
    }
  };

  return (
    <Card className="bg-white/40 border-slate-300/50 text-slate-900">
      <CardContent className="pt-6 space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label
                className="text-slate-900"
                htmlFor={`subject-${subject.id}-name`}
                className="text-slate-900"
              >
                Subject Name *
              </Label>
              <Input
                id={`subject-${subject.id}-name`}
                type="text"
                placeholder="e.g., Reading, Math, Science"
                value={subject.name}
                onChange={(e) => onUpdate(subject.id, "name", e.target.value)}
                disabled={disabled}
                className="bg-white/60 border-slate-300/50 text-slate-900 text-slate-900"
              />
            </div>
            <div className="space-y-2">
              <Label
                className="text-slate-900"
                htmlFor={`subject-${subject.id}-duration`}
                className="text-slate-900"
              >
                Duration (minutes) *
              </Label>
              <Input
                id={`subject-${subject.id}-duration`}
                type="number"
                min="15"
                max="180"
                step="15"
                value={subject.duration || ""}
                onChange={handleDurationChange}
                disabled={disabled}
                className="bg-white/60 border-slate-300/50 text-slate-900 text-slate-900"
              />
            </div>
            <div className="space-y-2">
              <Label
                className="text-slate-900"
                htmlFor={`subject-${subject.id}-days`}
                className="text-slate-900"
              >
                Days Per Week *
              </Label>
              <Select
                value={(subject.days || 5).toString()}
                onValueChange={(value) =>
                  onUpdate(subject.id, "days", parseInt(value))
                }
                disabled={disabled}
              >
                <SelectTrigger className="bg-white/60 border-slate-300/50 text-slate-900 text-slate-900">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1 day</SelectItem>
                  <SelectItem value="2">2 days</SelectItem>
                  <SelectItem value="3">3 days</SelectItem>
                  <SelectItem value="4">4 days</SelectItem>
                  <SelectItem value="5">5 days (full week)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => onRemove(subject.id)}
            disabled={disabled}
            className="text-red-600 hover:text-red-700 hover:bg-red-100 mt-8"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>

        <div className="space-y-2">
          <Label
            className="text-slate-900"
            htmlFor={`subject-${subject.id}-standards`}
            className="text-slate-900"
          >
            Standards (optional)
          </Label>
          <Input
            id={`subject-${subject.id}-standards`}
            type="text"
            placeholder="e.g., CCSS.ELA-LITERACY.RL.3.1, 3.OA.A.1"
            value={subject.standards}
            onChange={(e) => onUpdate(subject.id, "standards", e.target.value)}
            disabled={disabled}
            className="bg-white/60 border-slate-300/50 text-slate-900 text-slate-900"
          />
        </div>

        <div className="space-y-2">
          <Label
            className="text-slate-900"
            htmlFor={`subject-${subject.id}-objectives`}
            className="text-slate-900"
          >
            Learning Objectives (optional)
          </Label>
          <Textarea
            id={`subject-${subject.id}-objectives`}
            placeholder="What should students learn this week?"
            value={subject.objectives}
            onChange={(e) => onUpdate(subject.id, "objectives", e.target.value)}
            disabled={disabled}
            rows={2}
            className="bg-white/60 border-slate-300/50 text-slate-900 text-slate-900"
          />
        </div>

        <div className="space-y-2">
          <Label
            className="text-slate-900"
            htmlFor={`subject-${subject.id}-notes`}
            className="text-slate-900"
          >
            Notes / Focus Areas (optional)
          </Label>
          <Textarea
            id={`subject-${subject.id}-notes`}
            placeholder="Any special considerations, accommodations, or topics to focus on?"
            value={subject.notes}
            onChange={(e) => onUpdate(subject.id, "notes", e.target.value)}
            disabled={disabled}
            rows={2}
            className="bg-white/60 border-slate-300/50 text-slate-900 text-slate-900"
          />
        </div>
      </CardContent>
    </Card>
  );
}
