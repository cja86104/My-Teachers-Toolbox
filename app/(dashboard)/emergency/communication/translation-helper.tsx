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
import { Languages, Loader2, Copy, BookOpen, AlertCircle, Lightbulb } from "lucide-react";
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

interface TranslationResult {
  translation: {
    targetLanguage: string;
    translatedText: string;
    formality: string;
  };
  culturalNotes?: string[];
  alternativePhrases?: Array<{
    original: string;
    alternative: string;
    context: string;
  }>;
  keyTerms?: Array<{
    english: string;
    translated: string;
    explanation: string;
  }>;
  readabilityCheck?: {
    level: string;
    suggestion: string;
  };
}

export function TranslationHelper({ profile }: { profile: Profile }) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [text, setText] = useState("");
  const [targetLanguage, setTargetLanguage] = useState("spanish");
  const [translationResult, setTranslationResult] = useState<TranslationResult | null>(null);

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
    setTranslationResult(null);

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
      
      // Handle the complex API response structure
      if (data.translation) {
        setTranslationResult(data.translation);
      }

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

  const getTranslatedText = (): string => {
    if (!translationResult) return "";
    
    // Handle nested translation object
    if (translationResult.translation?.translatedText) {
      return translationResult.translation.translatedText;
    }
    
    // Fallback if structure is different
    if (typeof translationResult.translation === 'string') {
      return translationResult.translation;
    }
    
    return "";
  };

  const copyToClipboard = () => {
    const translatedText = getTranslatedText();
    if (!translatedText) return;
    navigator.clipboard.writeText(translatedText);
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

  const translatedText = getTranslatedText();

  return (
    <div className="space-y-6">
      <Card className="bg-white/60 backdrop-blur-sm border-purple-300/50">
        <CardHeader>
          <CardTitle className="text-slate-900">Translation Helper</CardTitle>
          <CardDescription className="text-slate-600">
            Translate parent communications into multiple languages
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label className="text-slate-900">Target Language *</Label>
            <Select value={targetLanguage} onValueChange={setTargetLanguage}>
              <SelectTrigger aria-label="Target Language" className="bg-white border-slate-300 text-slate-900">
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
              className="bg-white border-slate-300 text-slate-900"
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
                  className="bg-white border-slate-300 text-slate-700 hover:bg-purple-50"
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

      {translationResult && translatedText && (
        <Card className="bg-white/60 backdrop-blur-sm border-slate-200">
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle className="text-slate-900">Translation</CardTitle>
              <Button variant="outline" onClick={copyToClipboard} className="bg-white border-slate-300 text-slate-700 hover:bg-purple-50">
                <Copy className="h-4 w-4 mr-2" />
                Copy
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-purple-50 p-6 rounded-lg border border-purple-200">
              <p className="text-slate-900 text-lg leading-relaxed whitespace-pre-wrap">
                {translatedText}
              </p>
            </div>

            {translationResult.translation?.formality && (
              <div className="text-sm text-slate-600">
                <span className="font-medium">Formality:</span> {translationResult.translation.formality}
              </div>
            )}

            {translationResult.culturalNotes && translationResult.culturalNotes.length > 0 && (
              <div className="bg-amber-50 p-4 rounded-lg border border-amber-200">
                <h4 className="font-semibold text-amber-900 flex items-center gap-2 mb-2">
                  <AlertCircle className="h-4 w-4" />
                  Cultural Notes
                </h4>
                <ul className="space-y-1">
                  {translationResult.culturalNotes.map((note, index) => (
                    <li key={index} className="text-sm text-amber-800">• {note}</li>
                  ))}
                </ul>
              </div>
            )}

            {translationResult.keyTerms && translationResult.keyTerms.length > 0 && (
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <h4 className="font-semibold text-blue-900 flex items-center gap-2 mb-2">
                  <BookOpen className="h-4 w-4" />
                  Key Terms
                </h4>
                <div className="space-y-2">
                  {translationResult.keyTerms.map((term, index) => (
                    <div key={index} className="text-sm">
                      <span className="font-medium text-blue-900">{term.english}</span>
                      <span className="text-blue-700"> → </span>
                      <span className="text-blue-800">{term.translated}</span>
                      {term.explanation && (
                        <p className="text-blue-600 text-xs mt-0.5">{term.explanation}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {translationResult.alternativePhrases && translationResult.alternativePhrases.length > 0 && (
              <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                <h4 className="font-semibold text-green-900 flex items-center gap-2 mb-2">
                  <Lightbulb className="h-4 w-4" />
                  Alternative Phrases
                </h4>
                <div className="space-y-2">
                  {translationResult.alternativePhrases.map((phrase, index) => (
                    <div key={index} className="text-sm bg-white p-2 rounded border border-green-100">
                      <p className="text-green-800">
                        <span className="font-medium">"{phrase.original}"</span> →{" "}
                        <span className="italic">"{phrase.alternative}"</span>
                      </p>
                      {phrase.context && (
                        <p className="text-green-600 text-xs mt-1">{phrase.context}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {translationResult.readabilityCheck && (
              <div className="text-sm text-slate-600 flex items-center gap-2">
                <span className="font-medium">Readability:</span>
                <span className="px-2 py-0.5 bg-slate-100 rounded text-slate-700">
                  {translationResult.readabilityCheck.level}
                </span>
                {translationResult.readabilityCheck.suggestion && (
                  <span className="text-slate-500">- {translationResult.readabilityCheck.suggestion}</span>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
