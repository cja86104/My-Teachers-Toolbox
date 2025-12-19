"use client";

import { useRouter } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  FileText,
  Users,
  Calendar,
  Heart,
  ClipboardCheck,
  MessageSquare,
  Smile,
  Package,
  UserCheck,
  Clock,
  AlertTriangle,
  Briefcase,
  CalendarClock,
  Activity,
  CheckSquare,
  Mail,
  BrainCircuit,
  Boxes,
  UserPlus,
  Zap,
} from "lucide-react";

interface Profile {
  id: string;
  grade_level: string | null;
  school_name: string | null;
}

interface EmergencyToolsClientProps {
  profile: Profile;
}

const toolCategories = [
  {
    title: "Sub Readiness",
    icon: UserCheck,
    color: "from-orange-500 to-rose-500",
    description: "Everything a substitute needs at a glance",
    href: "/emergency-tools/sub-readiness",
    urgent: true,
    tools: ["Class Snapshot", "Day at a Glance", "Sub Feedback Form"],
  },
  {
    title: "Student Safety & Medical",
    icon: AlertTriangle,
    color: "from-red-500 to-orange-500",
    description: "Incident logs, emergency procedures, allergy cards",
    href: "/emergency-tools/safety",
    urgent: true,
    tools: ["Incident Log", "Emergency Procedures", "Allergy/Medical Cards"],
  },
  {
    title: "Coverage & Schedule",
    icon: CalendarClock,
    color: "from-blue-500 to-cyan-500",
    description: "Last-minute coverage, indoor recess, schedule changes",
    href: "/emergency-tools/coverage",
    tools: ["Coverage Organizer", "Indoor Recess Bank", "Schedule Board"],
  },
  {
    title: "Planning Triage",
    icon: Briefcase,
    color: "from-purple-500 to-pink-500",
    description: "Pacing guide help, sub bundles, standards mapping",
    href: "/emergency-tools/planning",
    tools: ["Pacing Triage", "Sub Bundle Generator", "Standards Filler"],
  },
  {
    title: "Classroom Management",
    icon: Activity,
    color: "from-green-500 to-emerald-500",
    description: "Reset toolkit, behavior plans, positive contact tracking",
    href: "/emergency-tools/management",
    tools: ["Reset Toolkit", "Behavior Plans", "Contact Tracker"],
  },
  {
    title: "Assessment Crunch",
    icon: CheckSquare,
    color: "from-indigo-500 to-purple-500",
    description: "Quick rubrics, grade entry, data meeting packs",
    href: "/emergency-tools/assessment",
    tools: ["Rubric Builder", "Grade Helper", "Data Pack Generator"],
  },
  {
    title: "Parent Communication",
    icon: Mail,
    color: "from-pink-500 to-rose-500",
    description: "Email templates, conference kits, translation-ready notes",
    href: "/emergency-tools/parent-comm",
    tools: ["Email Response Bank", "Conference Kit", "Translation Templates"],
  },
  {
    title: "SEL & Student Support",
    icon: Heart,
    color: "from-rose-500 to-pink-500",
    description: "Calming corner, energy checks, check-in/check-out forms",
    href: "/emergency-tools/sel",
    tools: ["Calming Corner Menu", "Energy Check", "Check-In Forms"],
  },
  {
    title: "Logistics & Materials",
    icon: Package,
    color: "from-amber-500 to-orange-500",
    description: "Supply tracker, tech troubleshooting, early finisher boards",
    href: "/emergency-tools/logistics",
    tools: ["Supply Tracker", "Tech Flowcharts", "Choice Boards"],
  },
  {
    title: "Time Savers",
    icon: Zap,
    color: "from-yellow-500 to-amber-500",
    description: "10-minute activities, task prioritizer, batch printing",
    href: "/emergency-tools/time-savers",
    tools: ["Micro-Activities", "Task Prioritizer", "Batch Print"],
  },
];

export function EmergencyToolsClient({ profile }: EmergencyToolsClientProps) {
  const router = useRouter();

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-slate-900">Emergency Tools</h1>
          <p className="text-slate-900 mt-2 text-lg">
            Quick solutions for classroom emergencies and last-minute needs
          </p>
        </div>
      </div>

      <div className="bg-gradient-to-r from-red-50 to-orange-50 border-l-4 border-red-500 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 text-red-600 mt-0.5" />
          <div>
            <h3 className="font-semibold text-red-900">Most Urgent Tools</h3>
            <p className="text-sm text-red-800 mt-1">
              Sub Readiness and Student Safety tools are marked for quick access
              during emergencies
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {toolCategories.map((category) => {
          const IconComponent = category.icon;
          return (
            <Card
              key={category.title}
              className={`cursor-pointer hover:shadow-xl transition-all duration-200 bg-white/80 backdrop-blur-sm border-2 ${
                category.urgent
                  ? "border-red-300 ring-2 ring-red-100"
                  : "border-slate-200"
              }`}
              onClick={() => router.push(category.href)}
            >
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div
                    className={`p-3 rounded-lg bg-gradient-to-br ${category.color}`}
                  >
                    <IconComponent className="h-6 w-6 text-slate-900" />
                  </div>
                  {category.urgent && (
                    <span className="px-2 py-1 bg-red-100 text-red-700 text-xs font-semibold rounded-full">
                      URGENT
                    </span>
                  )}
                </div>
                <CardTitle className="text-xl text-slate-900 mt-4">
                  {category.title}
                </CardTitle>
                <CardDescription
                  className="text-slate-900"
                  className="text-slate-900"
                >
                  {category.description}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <p className="text-sm font-medium text-slate-900">
                    Includes:
                  </p>
                  <ul className="space-y-1">
                    {category.tools.map((tool) => (
                      <li
                        key={tool}
                        className="text-sm text-slate-900 flex items-center gap-2"
                      >
                        <div className="h-1.5 w-1.5 rounded-full bg-slate-400 text-slate-900" />
                        {tool}
                      </li>
                    ))}
                  </ul>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card className="bg-gradient-to-br from-slate-50 to-slate-100 border-slate-300">
        <CardHeader>
          <CardTitle className="text-slate-900">
            💡 How to Use Emergency Tools
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-slate-900">
          <p>
            <strong>When calling in sick:</strong> Use Sub Readiness to generate
            everything a substitute needs in under 5 minutes.
          </p>
          <p>
            <strong>When a student is hurt:</strong> Log it immediately in
            Student Safety with timestamps and photos.
          </p>
          <p>
            <strong>When your schedule changes:</strong> Use Coverage & Schedule
            to track last-minute changes.
          </p>
          <p>
            <strong>When you need parent communication fast:</strong> Use
            pre-written templates you can customize in seconds.
          </p>
          <p>
            <strong>When you have 10 minutes left:</strong> Pull from Time
            Savers for quick, meaningful activities.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
