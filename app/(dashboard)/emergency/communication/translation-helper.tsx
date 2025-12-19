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
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import { Languages, Loader2, Copy } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Profile {
  grade_level: string | null;
}

export function TranslationHelper({ profile }: { profile: Profile }) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [text, setText] = useState("");
  const [targetLanguage, setTargetLanguage] = useState("spanish");
  const [translation, setTranslation] = useState<string | null>(null);

  const handleTranslate = async () => {
    if (!text) {
      toast({
        title: "Missing Text",
        description: "Please enter text to translate",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    setTranslation(null);

    try {
      const response = await fetch("/api/emergency/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text,
          target_language: targetLanguage,
        }),
      });

      if (!response.ok) throw new Error("Failed to translate");

      const data = await response.json();
      setTranslation(data.translation);

      toast({
        title: "Translation Complete!",
        description: "Your text has been translated",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to translate. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (!translation) return;
    navigator.clipboard.writeText(translation);
    toast({ title: "Copied!", description: "Translation copied to clipboard" });
  };

  const quickPhrases = [
    {
      label: "Please sign and return",
      text: "Please sign and return this form by tomorrow.",
    },
    {
      label: "Conference reminder",
      text: "This is a reminder about our scheduled conference.",
    },
    {
      label: "Missing assignment",
      text: "Your child has a missing assignment that needs to be completed.",
    },
    {
      label: "Great job today",
      text: "Your child did a great job in class today!",
    },
    {
      label: "Sick child",
      text: "Your child is not feeling well. Please come pick them up.",
    },
    {
      label: "Field trip permission",
      text: "Please sign and return the field trip permission form.",
    },
  ];

  return (
    <div className="space-y-6">
      <Card className="bg-white/60 backdrop-blur-sm border-purple-300/50">
        <CardHeader>
          <CardTitle className="text-slate-900">Translation Helper</CardTitle>
          <CardDescription className="text-slate-900">
            Translate parent communications into multiple languages
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label className="text-slate-900">Target Language *</Label>
            <Select value={targetLanguage} onValueChange={setTargetLanguage}>
              <SelectTrigger className="bg-white/60 border-purple-300/50 text-slate-900">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="spanish">Spanish</SelectItem>
                <SelectItem value="chinese">Chinese (Simplified)</SelectItem>
                <SelectItem value="vietnamese">Vietnamese</SelectItem>
                <SelectItem value="arabic">Arabic</SelectItem>
                <SelectItem value="french">French</SelectItem>
                <SelectItem value="korean">Korean</SelectItem>
                <SelectItem value="tagalog">Tagalog</SelectItem>
                <SelectItem value="russian">Russian</SelectItem>
                <SelectItem value="portuguese">Portuguese</SelectItem>
                <SelectItem value="german">German</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label className="text-slate-900">Text to Translate *</Label>
            <Textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Enter the text you want to translate..."
              rows={5}
              className="bg-white/60 border-purple-300/50 text-slate-900"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-slate-900">Quick Phrases</Label>
            <div className="flex flex-wrap gap-2">
              {quickPhrases.map((phrase, index) => (
                <Button
                  key={index}
                  variant="outline"
                  size="sm"
                  onClick={() => setText(phrase.text)}
                  className="text-slate-900"
                >
                  {phrase.label}
                </Button>
              ))}
            </div>
          </div>

          <Button
            onClick={handleTranslate}
            disabled={loading}
            className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Translating...
              </>
            ) : (
              <>
                <Languages className="h-4 w-4 mr-2" />
                Translate
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {translation && (
        <Card className="bg-white/60 backdrop-blur-sm border-slate-200">
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle className="text-slate-900">Translation</CardTitle>
              <Button variant="outline" onClick={copyToClipboard}>
                <Copy className="h-4 w-4 mr-2" />
                Copy
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="bg-purple-50 p-6 rounded-lg border border-purple-200">
              <p className="text-slate-900 text-lg leading-relaxed whitespace-pre-wrap">
                {translation}
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
