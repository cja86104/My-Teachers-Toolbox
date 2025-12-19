import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MessageSquare, Mail, FileText, Users, Calendar } from "lucide-react";
import Link from "next/link";

export default async function CommunicationPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const sections = [
    {
      icon: Mail,
      title: "Email Templates",
      description: "Pre-written emails for common situations",
      href: "/communication/templates",
      color: "text-blue-500",
    },
    {
      icon: FileText,
      title: "Newsletter Generator",
      description: "Create weekly parent newsletters",
      href: "/communication/newsletters",
      color: "text-green-500",
    },
    {
      icon: Users,
      title: "Conference Prep",
      description: "Prepare for parent-teacher conferences",
      href: "/communication/conferences",
      color: "text-purple-500",
    },
    {
      icon: Calendar,
      title: "Communication Log",
      description: "Track all parent communications",
      href: "/communication/log",
      color: "text-orange-500",
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        icon={MessageSquare}
        title="Parent Communication"
        description="Tools to communicate effectively with families"
      />

      <div className="grid md:grid-cols-2 gap-6">
        {sections.map((section) => (
          <Card
            key={section.title}
            className="hover:shadow-lg transition-shadow"
          >
            <CardHeader>
              <div
                className={`w-12 h-12 rounded-lg bg-muted flex items-center justify-center ${section.color} mb-4`}
              >
                <section.icon className="h-6 w-6" />
              </div>
              <CardTitle>{section.title}</CardTitle>
              <CardDescription
                className="text-slate-900"
                className="text-slate-900"
              >
                {section.description}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild className="w-full">
                <Link href={section.href}>Open</Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Parent Communication Best Practices</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <div>
              <h4 className="font-medium">Be Proactive</h4>
              <p className="text-sm text-muted-foreground">
                Reach out with positive updates regularly, not just when there's
                a problem
              </p>
            </div>
            <div>
              <h4 className="font-medium">Be Specific</h4>
              <p className="text-sm text-muted-foreground">
                Use concrete examples instead of general statements
              </p>
            </div>
            <div>
              <h4 className="font-medium">Be Solution-Focused</h4>
              <p className="text-sm text-muted-foreground">
                Always include next steps or ways parents can help
              </p>
            </div>
            <div>
              <h4 className="font-medium">Document Everything</h4>
              <p className="text-sm text-muted-foreground">
                Keep a log of all communications for your records
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
