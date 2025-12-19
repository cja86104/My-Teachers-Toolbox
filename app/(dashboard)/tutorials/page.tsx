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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Video, Play } from "lucide-react";

export default async function TutorialsPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: tutorials } = await supabase
    .from("tech_tutorials")
    .select("*")
    .order("category", { ascending: true })
    .limit(20);

  const categories = [...new Set(tutorials?.map((t) => t.category) || [])];

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Video}
        title="Tech Tutorials"
        description="Learn classroom technology tools"
      />

      {categories.map((category) => {
        const categoryTutorials =
          tutorials?.filter((t) => t.category === category) || [];

        return (
          <div key={category} className="space-y-4">
            <h2 className="text-2xl font-bold capitalize">
              {category.replace(/_/g, " ")}
            </h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {categoryTutorials.map((tutorial) => (
                <Card
                  key={tutorial.id}
                  className="hover:shadow-lg transition-shadow"
                >
                  <CardHeader>
                    <CardTitle className="text-base">
                      {tutorial.title}
                    </CardTitle>
                    <CardDescription
                      className="text-slate-900"
                      className="flex items-center gap-2"
                    >
                      <Badge variant="outline">{tutorial.difficulty}</Badge>
                      <span className="text-xs text-slate-900">
                        {tutorial.duration_minutes} min
                      </span>
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button variant="outline" className="w-full">
                      <Play className="mr-2 h-4 w-4" />
                      Watch Tutorial
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        );
      })}

      {(!tutorials || tutorials.length === 0) && (
        <Card>
          <CardContent className="py-12 text-center">
            <Video className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-semibold mb-2">
              No tutorials available yet
            </h3>
            <p className="text-muted-foreground">
              Tech tutorials will be added soon
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
