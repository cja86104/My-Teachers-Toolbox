"use client";

import { Label } from "@/components/ui/label";

interface VisibilitySelectorProps {
  value: string;
  onChange: (value: string) => void;
}

export default function VisibilitySelector({
  value,
  onChange,
}: VisibilitySelectorProps) {
  return (
    <div className="space-y-2">
      <Label className="block text-sm font-medium text-slate-900">
        Share with
      </Label>

      <select
        className="border rounded p-2 w-full"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="PRIVATE">Me only</option>
        <option value="STUDENT_TEAM">My student team</option>
        <option value="GRADE_TEAM">My grade team</option>
      </select>
    </div>
  );
}
