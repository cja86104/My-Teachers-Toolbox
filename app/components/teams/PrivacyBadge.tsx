type Scope = "PRIVATE" | "STUDENT_TEAM" | "GRADE_TEAM";

interface PrivacyBadgeProps {
  scope: Scope;
}

export default function PrivacyBadge({ scope }: PrivacyBadgeProps) {
  const styles: Record<Scope, string> = {
    PRIVATE: "bg-gray-200 text-slate-900",
    STUDENT_TEAM: "bg-yellow-200 text-yellow-900",
    GRADE_TEAM: "bg-blue-200 text-blue-900",
  };

  const label: Record<Scope, string> = {
    PRIVATE: "Private",
    STUDENT_TEAM: "Student Team",
    GRADE_TEAM: "Grade Team",
  };

  return (
    <span
      className={`px-3 py-1 rounded-full text-xs font-medium ${styles[scope]}`}
    >
      {label[scope]}
    </span>
  );
}
