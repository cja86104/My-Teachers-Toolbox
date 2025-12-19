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
import { EmptyState } from "@/components/shared/empty-state";
import { FileText, Upload, Trash2 } from "lucide-react";
import Link from "next/link";

export default async function DocumentsPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: documents } = await supabase
    .from("curriculum_documents")
    .select("*")
    .eq("user_id", user.id)
    .order("uploaded_at", { ascending: false });

  return (
    <div className="space-y-6">
      <PageHeader
        icon={FileText}
        title="Curriculum Documents"
        description="Upload and manage district curriculum documents"
        action={{
          label: "Upload Document",
          onClick: () => {},
          icon: Upload,
        }}
      />

      {!documents || documents.length === 0 ? (
        <Card>
          <CardContent className="py-12">
            <EmptyState
              icon={FileText}
              title="No documents yet"
              description="Upload your district's pacing guides and curriculum documents"
              actionLabel="Upload Document"
              onAction={() => {}}
            />
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {documents.map((doc) => (
            <Card key={doc.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg">{doc.file_name}</CardTitle>
                    <CardDescription
                      className="text-slate-900"
                      className="text-slate-900"
                    >
                      {doc.file_type} • Grade {doc.grade_level} • {doc.subject}
                    </CardDescription>
                  </div>
                  <Button variant="ghost" size="icon">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Uploaded {new Date(doc.uploaded_at).toLocaleDateString()}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>How Curriculum Documents Work</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <h4 className="font-medium">1. Upload your district materials</h4>
            <p className="text-sm text-muted-foreground">
              PDFs of pacing guides, scope & sequence, or curriculum documents
            </p>
          </div>
          <div className="space-y-2">
            <h4 className="font-medium">2. AI reads and understands</h4>
            <p className="text-sm text-muted-foreground">
              Text is extracted and analyzed for key information
            </p>
          </div>
          <div className="space-y-2">
            <h4 className="font-medium">3. Lesson plans align automatically</h4>
            <p className="text-sm text-muted-foreground">
              Generated plans follow your district's pacing and requirements
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
