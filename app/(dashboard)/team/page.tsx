import Link from "next/link";

export default function TeamsDashboard() {
  return (
    <div className="p-6 space-y-6">
      <h1 className="text-3xl font-bold">Teams</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        <Link
          href="/teams/grade"
          className="p-6 rounded-xl border bg-white hover:bg-gray-50 shadow"
        >
          <h2 className="text-xl font-semibold">Grade Team</h2>
          <p className="text-sm text-gray-600">
            Share lesson plans, activities, templates, and pacing guides with your grade-level team.
          </p>
        </Link>

        <Link
          href="/teams/students"
          className="p-6 rounded-xl border bg-white hover:bg-gray-50 shadow"
        >
          <h2 className="text-xl font-semibold">Student Team</h2>
          <p className="text-sm text-gray-600">
            Collaborate with co-teachers and specialists on shared students.
          </p>
        </Link>
      </div>
    </div>
  );
}
