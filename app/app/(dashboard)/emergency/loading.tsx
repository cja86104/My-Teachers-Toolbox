import { Card, CardContent } from "@/components/ui/card";
import { Loader2 } from "lucide-react";

export default function EmergencyLoading() {
  return (
    <div className="max-w-7xl mx-auto p-6">
      <Card>
        <CardContent className="py-16">
          <div className="flex flex-col items-center justify-center">
            <Loader2 className="h-12 w-12 animate-spin text-orange-500 mb-4" />
            <p className="text-slate-900 text-lg">Loading emergency tools...</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
