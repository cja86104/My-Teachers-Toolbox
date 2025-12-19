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
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Mail, Copy, Sparkles } from "lucide-react";

interface Template {
  id: string;
  type: string;
  situation: string;
  subject_line: string | null;
  template_text: string;
  customizable_fields: string[];
  tone: string | null;
}

interface TemplateLibraryProps {
  templates: Template[];
  userId: string;
}

const TEMPLATE_TYPES = [
  { value: "email", label: "Email" },
  { value: "newsletter", label: "Newsletter" },
  { value: "conference_notes", label: "Conference Notes" },
  { value: "phone_script", label: "Phone Script" },
];

export function TemplateLibrary({ templates, userId }: TemplateLibraryProps) {
  const [selectedType, setSelectedType] = useState("");
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(
    null,
  );
  const [customizedText, setCustomizedText] = useState("");
  const { toast } = useToast();

  const filteredTemplates = selectedType
    ? templates.filter((t) => t.type === selectedType)
    : templates;

  const handleSelectTemplate = (template: Template) => {
    setSelectedTemplate(template);
    setCustomizedText(template.template_text);
  };

  const handleCopyToClipboard = () => {
    navigator.clipboard.writeText(customizedText);
    toast({
      title: "Copied!",
      description: "Template copied to clipboard",
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Filter Templates</CardTitle>
        </CardHeader>
        <CardContent>
          <Select value={selectedType} onValueChange={setSelectedType}>
            <SelectTrigger>
              <SelectValue placeholder="All types" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">All types</SelectItem>
              {TEMPLATE_TYPES.map((type) => (
                <SelectItem key={type.value} value={type.value}>
                  {type.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredTemplates.map((template) => (
          <Card key={template.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <CardTitle className="text-base">
                    {template.situation}
                  </CardTitle>
                  <CardDescription
                    className="text-slate-900"
                    className="flex items-center gap-2"
                  >
                    <Badge variant="outline">{template.type}</Badge>
                    {template.tone && (
                      <Badge variant="secondary">{template.tone}</Badge>
                    )}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Dialog>
                <DialogTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => handleSelectTemplate(template)}
                  >
                    <Mail className="mr-2 h-4 w-4" />
                    Use Template
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>{template.situation}</DialogTitle>
                    <DialogDescription>
                      Customize this template for your needs
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    {template.subject_line && (
                      <div className="space-y-2">
                        <Label
                          className="text-slate-900"
                          className="text-slate-900"
                        >
                          Subject Line
                        </Label>
                        <Input defaultValue={template.subject_line} />
                      </div>
                    )}
                    <div className="space-y-2">
                      <Label
                        className="text-slate-900"
                        className="text-slate-900"
                      >
                        Message
                      </Label>
                      <Textarea
                        value={customizedText}
                        onChange={(e) => setCustomizedText(e.target.value)}
                        rows={12}
                      />
                    </div>
                    {template.customizable_fields.length > 0 && (
                      <div className="text-sm text-muted-foreground">
                        <p className="font-medium mb-1">Fields to customize:</p>
                        <ul className="list-disc list-inside">
                          {template.customizable_fields.map((field, index) => (
                            <li key={index}>{field}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    <div className="flex gap-2">
                      <Button
                        onClick={handleCopyToClipboard}
                        className="flex-1"
                      >
                        <Copy className="mr-2 h-4 w-4" />
                        Copy to Clipboard
                      </Button>
                      <Button variant="outline" className="flex-1">
                        <Sparkles className="mr-2 h-4 w-4" />
                        AI Personalize
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
