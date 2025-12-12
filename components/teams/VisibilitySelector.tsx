"use client";

export default function VisibilitySelector({ value, onChange }) {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium">Share with</label>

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
