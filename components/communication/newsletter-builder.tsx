"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { LoadingSpinner } from "@/components/shared/loading-spinner";
import { Sparkles, Copy, Download } from "lucide-react";

export function NewsletterBuilder({ gradeLevel }: { gradeLevel?: string }) {
  const [weekStartDate, setWeekStartDate] = useState("");
  const [whatWeLearned, setWhatWeLearned] = useState("");
  const [upcomingEvents, setUpcomingEvents] = useState("");
  const [reminders, setReminders] = useState("");
  const [newsletter, setNewsletter] = useState("");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleGenerate = async () => {
    if (!weekStartDate) {
      toast({
        title: "Error",
        description: "Please select a week start date",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/generate-newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          week_start_date: weekStartDate,
          grade_level: gradeLevel || "2",
          what_we_learned: whatWeLearned.split("\n").filter(Boolean),
          upcoming_events: upcomingEvents.split("\n").filter(Boolean),
          reminders: reminders.split("\n").filter(Boolean),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to generate newsletter");
      }

      setNewsletter(data.newsletter);
      toast({
        title: "Success!",
        description: "Newsletter generated",
      });
    } catch (error) {
      console.error("Error generating newsletter:", error);
      toast({
        title: "Error",
        description:
          error instanceof Error
            ? error.message
            : "Failed to generate newsletter",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(newsletter);
    toast({
      title: "Copied!",
      description: "Newsletter copied to clipboard",
    });
  };

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Newsletter Details</CardTitle>
            <CardDescription
              className="text-slate-900"
              className="text-slate-900"
            >
              Fill in the information for this week's newsletter
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label className="text-slate-900" htmlFor="weekStartDate">
                Week Starting (Monday)
              </Label>
              <Input
                id="weekStartDate"
                type="date"
                value={weekStartDate}
                onChange={(e) => setWeekStartDate(e.target.value)}
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <Label className="text-slate-900" htmlFor="whatWeLearned">
                What We Learned (one per line)
              </Label>
              <Textarea
                id="whatWeLearned"
                value={whatWeLearned}
                onChange={(e) => setWhatWeLearned(e.target.value)}
                placeholder="Main idea and supporting details&#10;Addition with regrouping&#10;Weather patterns"
                rows={4}
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <Label className="text-slate-900" htmlFor="upcomingEvents">
                Upcoming Events (one per line)
              </Label>
              <Textarea
                id="upcomingEvents"
                value={upcomingEvents}
                onChange={(e) => setUpcomingEvents(e.target.value)}
                placeholder="Field trip to science museum - Friday&#10;Book fair next week&#10;Parent conferences - Nov 15-17"
                rows={4}
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <Label className="text-slate-900" htmlFor="reminders">
                Reminders (one per line)
              </Label>
              <Textarea
                id="reminders"
                value={reminders}
                onChange={(e) => setReminders(e.target.value)}
                placeholder="Book orders due Friday&#10;Warm coat needed for recess&#10;Library books every Monday"
                rows={4}
                disabled={loading}
              />
            </div>

            <Button
              onClick={handleGenerate}
              disabled={loading}
              className="w-full"
            >
              {loading ? (
                <>
                  <LoadingSpinner size="sm" className="mr-2" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" />
                  Generate Newsletter
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Preview</CardTitle>
            <CardDescription
              className="text-slate-900"
              className="text-slate-900"
            >
              Your generated newsletter will appear here
            </CardDescription>
          </CardHeader>
          <CardContent>
            {newsletter ? (
              <div className="space-y-4">
                <div className="p-4 bg-muted rounded-lg">
                  <pre className="whitespace-pre-wrap text-sm font-mono">
                    {newsletter}
                  </pre>
                </div>
                <div className="flex gap-2">
                  <Button
                    onClick={handleCopy}
                    variant="outline"
                    className="flex-1"
                  >
                    <Copy className="mr-2 h-4 w-4" />
                    Copy
                  </Button>
                  <Button variant="outline" className="flex-1">
                    <Download className="mr-2 h-4 w-4" />
                    Download
                  </Button>
                </div>
              </div>
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                Fill in the details and click Generate Newsletter
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
