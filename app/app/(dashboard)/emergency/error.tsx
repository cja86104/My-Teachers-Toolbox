"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertTriangle, RefreshCw, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function EmergencyError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Emergency tools error:", error);
  }, [error]);

  return (
    <div className="max-w-2xl mx-auto p-6">
      <Card>
        <CardHeader className="text-center">
          <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
            <AlertTriangle className="h-8 w-8 text-red-600" />
          </div>
          <CardTitle className="text-slate-900 text-xl">
            Emergency Tools Error
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <p className="text-slate-900 text-center">
            We couldn't load this emergency tool. Please try again.
          </p>

          <div className="bg-slate-100 p-4 rounded-lg">
            <p className="text-sm text-slate-900 font-mono break-all">
              {error.message || "Failed to load emergency tool"}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <Button
              onClick={reset}
              className="flex-1 bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Try Again
            </Button>
            <Button variant="outline" className="flex-1" asChild>
              <Link href="/emergency">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Emergency Tools
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
