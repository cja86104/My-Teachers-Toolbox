"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import { MessageSquare, Send, Eye } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Feedback {
  id: string;
  date: string;
  sub_name: string;
  overall_behavior: string;
  completed_work: string;
  issues: string;
  positive_notes: string;
  created_at: string;
}

export function SubFeedbackView() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [feedbackList, setFeedbackList] = useState<Feedback[]>([]);
  const [showForm, setShowForm] = useState(false);

  const [subName, setSubName] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [overallBehavior, setOverallBehavior] = useState("good");
  const [completedWork, setCompletedWork] = useState("");
  const [issues, setIssues] = useState("");
  const [positiveNotes, setPositiveNotes] = useState("");

  useEffect(() => {
    loadFeedback();
  }, []);

  const loadFeedback = async () => {
    try {
      const response = await fetch("/api/emergency/sub-feedback");
      const data = await response.json();
      setFeedbackList(data);
    } catch (error) {
      console.error("Failed to load feedback:", error);
    }
  };

  const handleSubmit = async () => {
    if (!subName.trim()) {
      toast({
        title: "Missing Information",
        description: "Please enter the substitute teacher's name",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/emergency/sub-feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date,
          sub_name: subName,
          overall_behavior: overallBehavior,
          completed_work: completedWork,
          issues,
          positive_notes: positiveNotes,
        }),
      });

      if (!response.ok) throw new Error("Failed to submit");

      toast({
        title: "Success!",
        description: "Sub feedback submitted",
      });

      setSubName("");
      setDate(new Date().toISOString().split("T")[0]);
      setOverallBehavior("good");
      setCompletedWork("");
      setIssues("");
      setPositiveNotes("");
      setShowForm(false);

      loadFeedback();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to submit feedback",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            Sub Feedback Forms
          </h2>
          <p className="text-slate-900 mt-1">
            Quick reports from substitute teachers
          </p>
        </div>
        <Button
          onClick={() => setShowForm(!showForm)}
          className="bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-slate-900"
        >
          {showForm ? (
            <>
              <Eye className="h-4 w-4 mr-2" />
              View Past Feedback
            </>
          ) : (
            <>
              <MessageSquare className="h-4 w-4 mr-2" />
              New Feedback Form
            </>
          )}
        </Button>
      </div>

      {showForm ? (
        <Card className="bg-white/60 backdrop-blur-sm border-pink-300/50 text-slate-900">
          <CardHeader>
            <CardTitle className="text-slate-900">
              Submit Sub Feedback
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-slate-900" className="text-slate-900">
                  Substitute Name *
                </Label>
                <Input
                  value={subName}
                  onChange={(e) => setSubName(e.target.value)}
                  placeholder="Full name"
                  className="bg-white/60 border-pink-300/50 text-slate-900"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-slate-900" className="text-slate-900">
                  Date
                </Label>
                <Input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="bg-white/60 border-pink-300/50 text-slate-900"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-slate-900" className="text-slate-900">
                Overall Class Behavior
              </Label>
              <Select
                value={overallBehavior}
                onValueChange={setOverallBehavior}
              >
                <SelectTrigger className="bg-white/60 border-pink-300/50 text-slate-900">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="excellent">Excellent</SelectItem>
                  <SelectItem value="good">Good</SelectItem>
                  <SelectItem value="fair">Fair</SelectItem>
                  <SelectItem value="challenging">Challenging</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-slate-900" className="text-slate-900">
                Work Completed
              </Label>
              <Textarea
                value={completedWork}
                onChange={(e) => setCompletedWork(e.target.value)}
                placeholder="Which lessons/activities were completed? What wasn't finished?"
                rows={3}
                className="bg-white/60 border-pink-300/50 text-slate-900"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-slate-900" className="text-slate-900">
                Issues or Concerns
              </Label>
              <Textarea
                value={issues}
                onChange={(e) => setIssues(e.target.value)}
                placeholder="Any behavior issues, student concerns, or problems that arose?"
                rows={3}
                className="bg-white/60 border-pink-300/50 text-slate-900"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-slate-900" className="text-slate-900">
                Positive Notes
              </Label>
              <Textarea
                value={positiveNotes}
                onChange={(e) => setPositiveNotes(e.target.value)}
                placeholder="Students who were especially helpful, positive moments, etc."
                rows={3}
                className="bg-white/60 border-pink-300/50 text-slate-900"
              />
            </div>

            <div className="flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setShowForm(false)}
                className="border-slate-300"
              >
                Cancel
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={loading}
                className="bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-slate-900"
              >
                {loading ? (
                  <>Submitting...</>
                ) : (
                  <>
                    <Send className="h-4 w-4 mr-2" />
                    Submit Feedback
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {feedbackList.length === 0 ? (
            <Card className="bg-white/60 backdrop-blur-sm border-slate-200 text-slate-900">
              <CardContent className="py-12 text-center">
                <MessageSquare className="h-12 w-12 text-slate-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-slate-900 mb-2">
                  No Feedback Yet
                </h3>
                <p className="text-slate-900 mb-4">
                  Substitute feedback will appear here once submitted
                </p>
                <Button
                  onClick={() => setShowForm(true)}
                  className="bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-slate-900"
                >
                  Create First Feedback Form
                </Button>
              </CardContent>
            </Card>
          ) : (
            feedbackList.map((feedback) => (
              <Card
                key={feedback.id}
                className="bg-white/60 backdrop-blur-sm border-pink-300/50 text-slate-900"
              >
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-slate-900">
                        {feedback.sub_name}
                      </CardTitle>
                      <p className="text-sm text-slate-900 mt-1">
                        {new Date(feedback.date).toLocaleDateString("en-US", {
                          weekday: "long",
                          month: "long",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        feedback.overall_behavior === "excellent"
                          ? "bg-green-100 text-green-800"
                          : feedback.overall_behavior === "good"
                            ? "bg-blue-100 text-blue-800"
                            : feedback.overall_behavior === "fair"
                              ? "bg-yellow-100 text-yellow-800"
                              : "bg-red-100 text-red-800"
                      }`}
                    >
                      {feedback.overall_behavior.toUpperCase()}
                    </span>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  {feedback.completed_work && (
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        Work Completed:
                      </p>
                      <p className="text-sm text-slate-900 whitespace-pre-line">
                        {feedback.completed_work}
                      </p>
                    </div>
                  )}
                  {feedback.issues && (
                    <div>
                      <p className="text-sm font-semibold text-red-900">
                        Issues:
                      </p>
                      <p className="text-sm text-slate-900 whitespace-pre-line">
                        {feedback.issues}
                      </p>
                    </div>
                  )}
                  {feedback.positive_notes && (
                    <div>
                      <p className="text-sm font-semibold text-green-900">
                        Positive Notes:
                      </p>
                      <p className="text-sm text-slate-900 whitespace-pre-line">
                        {feedback.positive_notes}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </div>
      )}
    </div>
  );
}
