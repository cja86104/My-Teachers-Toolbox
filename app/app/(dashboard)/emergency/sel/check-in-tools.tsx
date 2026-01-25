"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Heart,
  Smile,
  Meh,
  Frown,
  ThumbsUp,
  ThumbsDown,
  Copy,
} from "lucide-react";
import { useToast } from "@/components/ui/use-toast";

interface Profile {
  grade_level: string | null;
}

export function CheckInTools({ profile }: { profile: Profile }) {
  const { toast } = useToast();
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [selectedFeeling, setSelectedFeeling] = useState<string | null>(null);

  const moods = [
    {
      id: "great",
      label: "Great",
      emoji: "😄",
      color: "bg-green-100 border-green-300 hover:bg-green-200",
    },
    {
      id: "good",
      label: "Good",
      emoji: "🙂",
      color: "bg-blue-100 border-blue-300 hover:bg-blue-200",
    },
    {
      id: "okay",
      label: "Okay",
      emoji: "😐",
      color: "bg-yellow-100 border-yellow-300 hover:bg-yellow-200",
    },
    {
      id: "notgreat",
      label: "Not Great",
      emoji: "😕",
      color: "bg-orange-100 border-orange-300 hover:bg-orange-200",
    },
    {
      id: "struggling",
      label: "Struggling",
      emoji: "😢",
      color: "bg-red-100 border-red-300 hover:bg-red-200",
    },
  ];

  const feelingsWheel = {
    happy: ["Excited", "Proud", "Grateful", "Hopeful", "Calm", "Content"],
    sad: ["Lonely", "Disappointed", "Hurt", "Tired", "Left Out", "Homesick"],
    mad: [
      "Frustrated",
      "Annoyed",
      "Jealous",
      "Embarrassed",
      "Overwhelmed",
      "Impatient",
    ],
    scared: ["Worried", "Nervous", "Confused", "Unsure", "Shy", "Anxious"],
  };

  const checkInQuestions = {
    morning: [
      "How are you feeling about today?",
      "What's one thing you're looking forward to?",
      "Is there anything on your mind this morning?",
      "How did you sleep last night?",
      "What's one word to describe how you're feeling?",
    ],
    midday: [
      "How is your day going so far?",
      "What's been the best part of your day?",
      "Is there anything you need help with?",
      "How are you feeling about your work today?",
      "What's one thing that made you smile?",
    ],
    endofday: [
      "What did you learn today?",
      "What are you proud of from today?",
      "Is there anything you wish went differently?",
      "How are you feeling as we end the day?",
      "What's one good thing that happened today?",
    ],
  };

  const sentenceStarters = [
    "I feel _____ because _____.",
    "Today I noticed that _____.",
    "I need _____ right now.",
    "Something that helped me today was _____.",
    "I'm proud of myself for _____.",
    "I wish _____ would happen.",
    "When I feel _____, I can _____.",
    "A goal I have is _____.",
  ];

  const copyQuestions = (questions: string[], timeOfDay: string) => {
    const text = `${timeOfDay.toUpperCase()} CHECK-IN QUESTIONS:\n\n${questions.map((q, i) => `${i + 1}. ${q}`).join("\n")}`;
    navigator.clipboard.writeText(text);
    toast({ title: "Copied!", description: "Questions copied to clipboard" });
  };

  const copySentenceStarters = () => {
    const text = `SEL SENTENCE STARTERS:\n\n${sentenceStarters.map((s, i) => `${i + 1}. ${s}`).join("\n")}`;
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied!",
      description: "Sentence starters copied to clipboard",
    });
  };

  return (
    <div className="space-y-6">
      {/* Mood Check-In */}
      <Card className="bg-white/60 backdrop-blur-sm border-pink-300/50">
        <CardHeader>
          <CardTitle className="text-slate-900 flex items-center gap-2">
            <Heart className="h-5 w-5 text-pink-500" />
            Quick Mood Check-In
          </CardTitle>
          <CardDescription className="text-slate-900">
            Use with students for a quick emotional temperature check
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-5 gap-3">
            {moods.map((mood) => (
              <button
                key={mood.id}
                onClick={() => setSelectedMood(mood.id)}
                className={`p-4 rounded-lg border-2 text-center transition-all ${mood.color} ${
                  selectedMood === mood.id
                    ? "ring-2 ring-offset-2 ring-pink-500"
                    : ""
                }`}
              >
                <span className="text-3xl block mb-2">{mood.emoji}</span>
                <span className="text-sm font-medium text-slate-900">
                  {mood.label}
                </span>
              </button>
            ))}
          </div>
          {selectedMood && (
            <div className="mt-4 p-4 bg-pink-50 rounded-lg border border-pink-200">
              <p className="text-slate-900 text-center">
                Student selected:{" "}
                <strong>
                  {moods.find((m) => m.id === selectedMood)?.label}
                </strong>
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Feelings Wheel */}
      <Card className="bg-white/60 backdrop-blur-sm border-purple-300/50">
        <CardHeader>
          <CardTitle className="text-slate-900">Feelings Wheel</CardTitle>
          <CardDescription className="text-slate-900">
            Help students identify specific emotions
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-4 gap-4">
            <div className="p-4 bg-green-50 rounded-lg border border-green-200">
              <h4 className="font-semibold text-green-800 mb-3 text-center">
                😊 Happy
              </h4>
              <div className="flex flex-wrap gap-2">
                {feelingsWheel.happy.map((feeling) => (
                  <button
                    key={feeling}
                    onClick={() => setSelectedFeeling(feeling)}
                    className={`px-3 py-1 text-sm rounded-full border ${
                      selectedFeeling === feeling
                        ? "bg-green-500 text-white border-green-500"
                        : "bg-white text-slate-900 border-green-300 hover:bg-green-100"
                    }`}
                  >
                    {feeling}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
              <h4 className="font-semibold text-blue-800 mb-3 text-center">
                😢 Sad
              </h4>
              <div className="flex flex-wrap gap-2">
                {feelingsWheel.sad.map((feeling) => (
                  <button
                    key={feeling}
                    onClick={() => setSelectedFeeling(feeling)}
                    className={`px-3 py-1 text-sm rounded-full border ${
                      selectedFeeling === feeling
                        ? "bg-blue-500 text-white border-blue-500"
                        : "bg-white text-slate-900 border-blue-300 hover:bg-blue-100"
                    }`}
                  >
                    {feeling}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-4 bg-red-50 rounded-lg border border-red-200">
              <h4 className="font-semibold text-red-800 mb-3 text-center">
                😠 Mad
              </h4>
              <div className="flex flex-wrap gap-2">
                {feelingsWheel.mad.map((feeling) => (
                  <button
                    key={feeling}
                    onClick={() => setSelectedFeeling(feeling)}
                    className={`px-3 py-1 text-sm rounded-full border ${
                      selectedFeeling === feeling
                        ? "bg-red-500 text-white border-red-500"
                        : "bg-white text-slate-900 border-red-300 hover:bg-red-100"
                    }`}
                  >
                    {feeling}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
              <h4 className="font-semibold text-yellow-800 mb-3 text-center">
                😰 Scared
              </h4>
              <div className="flex flex-wrap gap-2">
                {feelingsWheel.scared.map((feeling) => (
                  <button
                    key={feeling}
                    onClick={() => setSelectedFeeling(feeling)}
                    className={`px-3 py-1 text-sm rounded-full border ${
                      selectedFeeling === feeling
                        ? "bg-yellow-500 text-white border-yellow-500"
                        : "bg-white text-slate-900 border-yellow-300 hover:bg-yellow-100"
                    }`}
                  >
                    {feeling}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {selectedFeeling && (
            <div className="mt-4 p-4 bg-purple-50 rounded-lg border border-purple-200">
              <p className="text-slate-900 text-center">
                Student is feeling: <strong>{selectedFeeling}</strong>
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Check-In Questions */}
      <div className="grid md:grid-cols-3 gap-4">
        <Card className="bg-gradient-to-br from-orange-50 to-yellow-50 border-orange-200">
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle className="text-slate-900 text-lg">
                🌅 Morning Check-In
              </CardTitle>
              <Button
                size="sm"
                variant="ghost"
                onClick={() =>
                  copyQuestions(checkInQuestions.morning, "Morning")
                }
              >
                <Copy className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {checkInQuestions.morning.map((question, index) => (
                <li
                  key={index}
                  className="text-sm text-slate-900 flex items-start gap-2"
                >
                  <span className="text-orange-500 font-bold">
                    {index + 1}.
                  </span>
                  {question}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-200">
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle className="text-slate-900 text-lg">
                ☀️ Mid-Day Check-In
              </CardTitle>
              <Button
                size="sm"
                variant="ghost"
                onClick={() =>
                  copyQuestions(checkInQuestions.midday, "Mid-Day")
                }
              >
                <Copy className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {checkInQuestions.midday.map((question, index) => (
                <li
                  key={index}
                  className="text-sm text-slate-900 flex items-start gap-2"
                >
                  <span className="text-blue-500 font-bold">{index + 1}.</span>
                  {question}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200">
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle className="text-slate-900 text-lg">
                🌙 End of Day Check-In
              </CardTitle>
              <Button
                size="sm"
                variant="ghost"
                onClick={() =>
                  copyQuestions(checkInQuestions.endofday, "End of Day")
                }
              >
                <Copy className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {checkInQuestions.endofday.map((question, index) => (
                <li
                  key={index}
                  className="text-sm text-slate-900 flex items-start gap-2"
                >
                  <span className="text-purple-500 font-bold">
                    {index + 1}.
                  </span>
                  {question}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      {/* Sentence Starters */}
      <Card className="bg-white/60 backdrop-blur-sm border-teal-300/50">
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="text-slate-900">
                SEL Sentence Starters
              </CardTitle>
              <CardDescription className="text-slate-900">
                Help students express their feelings and needs
              </CardDescription>
            </div>
            <Button variant="outline" size="sm" onClick={copySentenceStarters}>
              <Copy className="h-4 w-4 mr-2" />
              Copy All
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-3">
            {sentenceStarters.map((starter, index) => (
              <div
                key={index}
                className="p-3 bg-teal-50 rounded-lg border border-teal-200"
              >
                <p className="text-slate-900 font-medium">{starter}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
