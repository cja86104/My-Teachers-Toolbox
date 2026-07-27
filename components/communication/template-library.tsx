'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/components/ui/use-toast'
import { Mail, Copy, Sparkles, Send, RefreshCw } from 'lucide-react'
import { readSSEStream } from '@/lib/ai/stream-client'
import type { Tables } from '@/lib/types/database'

type Template = Tables<'communication_templates'>

interface TemplateLibraryProps {
  templates: Template[]
  userId: string
}

const TEMPLATE_TYPES = [
  { value: 'positive_update', label: '😊 Positive Update' },
  { value: 'behavior_concern', label: '⚠️ Behavior Concern' },
  { value: 'academic_concern', label: '📚 Academic Concern' },
  { value: 'absence_followup', label: '🏠 Absence Follow-up' },
  { value: 'meeting_request', label: '📅 Meeting Request' },
  { value: 'thank_you', label: '🙏 Thank You' },
  { value: 'event_reminder', label: '📣 Event Reminder' },
  { value: 'progress_update', label: '📈 Progress Update' },
]

const DEFAULT_TEMPLATES: Template[] = [
  {
    id: 'default-1',
    type: 'positive_update',
    situation: 'Student showed improvement or did something great',
    subject_line: 'Great News About [Student Name]!',
    template_text: `Dear [Parent Name],

I wanted to share some wonderful news about [Student Name]'s progress in class!

[Specific positive observation]

It's clear that [Student Name] has been working hard, and I wanted you to know how proud I am of this accomplishment. Keep up the great support at home!

Please let me know if you have any questions.

Warm regards,
[Teacher Name]`,
    customizable_fields: ['Parent Name', 'Student Name', 'Specific positive observation', 'Teacher Name'],
    tone: 'celebratory',
    created_at: null,
    updated_at: null,
    user_id: null,
    is_default: true,
  },
  {
    id: 'default-2',
    type: 'behavior_concern',
    situation: 'Student having behavioral challenges',
    subject_line: 'Partnership Request for [Student Name]',
    template_text: `Dear [Parent Name],

I'm reaching out because I believe working together will help [Student Name] succeed. I've noticed [specific behavior] occurring during [time/activity].

What I've tried so far:
[Strategies attempted]

I'd love to discuss this with you and hear your insights. Would you be available for a quick call or meeting this week?

Thank you for your partnership,
[Teacher Name]`,
    customizable_fields: ['Parent Name', 'Student Name', 'specific behavior', 'time/activity', 'Strategies attempted', 'Teacher Name'],
    tone: 'concerned but supportive',
    created_at: null,
    updated_at: null,
    user_id: null,
    is_default: true,
  },
  {
    id: 'default-3',
    type: 'academic_concern',
    situation: 'Student struggling academically',
    subject_line: 'Supporting [Student Name] in [Subject]',
    template_text: `Dear [Parent Name],

I wanted to touch base about [Student Name]'s progress in [subject area]. I've noticed some challenges with [specific skill/concept].

Here are some ways we can work together:
- At school: [what you're doing]
- At home: [suggested activities]

I'm confident that with our teamwork, [Student Name] will make progress. Would you like to schedule a time to discuss strategies?

Best regards,
[Teacher Name]`,
    customizable_fields: ['Parent Name', 'Student Name', 'subject area', 'specific skill/concept', 'what you\'re doing', 'suggested activities', 'Teacher Name'],
    tone: 'supportive',
    created_at: null,
    updated_at: null,
    user_id: null,
    is_default: true,
  },
  {
    id: 'default-4',
    type: 'meeting_request',
    situation: 'Need to schedule a parent conference',
    subject_line: 'Conference Request for [Student Name]',
    template_text: `Dear [Parent Name],

I would like to schedule a conference to discuss [Student Name]'s progress and how we can best support their learning.

Available times:
[List available times]

Please let me know which time works best for you, or suggest an alternative if none of these work.

Thank you,
[Teacher Name]`,
    customizable_fields: ['Parent Name', 'Student Name', 'List available times', 'Teacher Name'],
    tone: 'professional',
    created_at: null,
    updated_at: null,
    user_id: null,
    is_default: true,
  },
]

export function TemplateLibrary({ templates, userId }: TemplateLibraryProps) {
  const [selectedType, setSelectedType] = useState<string>('all')
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null)
  const [customizedText, setCustomizedText] = useState('')
  const [customizedSubject, setCustomizedSubject] = useState('')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [customSituation, setCustomSituation] = useState('')
  const [customTone, setCustomTone] = useState('friendly')
  const [studentName, setStudentName] = useState('')
  const { toast } = useToast()

  // Combine default templates with any saved templates
  const allTemplates = [...DEFAULT_TEMPLATES, ...templates]

  const filteredTemplates = selectedType && selectedType !== 'all'
    ? allTemplates.filter(t => t.type === selectedType)
    : allTemplates

  const handleSelectTemplate = (template: Template) => {
    setSelectedTemplate(template)
    setCustomizedText(template.template_text)
    setCustomizedSubject(template.subject_line || '')
    setDialogOpen(true)
  }

  const handleCopyToClipboard = () => {
    const fullEmail = customizedSubject 
      ? `Subject: ${customizedSubject}\n\n${customizedText}`
      : customizedText
    navigator.clipboard.writeText(fullEmail)
    toast({
      title: 'Copied!',
      description: 'Email copied to clipboard',
    })
  }

  const handleGenerateCustom = async () => {
    if (!customSituation.trim()) {
      toast({
        title: 'Error',
        description: 'Please describe the situation',
        variant: 'destructive',
      })
      return
    }

    setGenerating(true)
    try {
      const response = await fetch('/api/generate-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          template_type: 'custom',
          student_name: studentName || 'the student',
          context: customSituation,
          tone: customTone,
        }),
      })

      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        throw new Error(data.error || 'Failed to generate email')
      }

      const text = await readSSEStream(response)
      const data = JSON.parse(text) as { email: { subject: string; body: string } }

      setSelectedTemplate({
        id: 'generated',
        type: 'custom',
        situation: customSituation,
        subject_line: data.email.subject,
        template_text: data.email.body,
        customizable_fields: [],
        tone: customTone,
        created_at: null,
        updated_at: null,
        user_id: null,
        is_default: false,
      })
      setCustomizedText(data.email.body)
      setCustomizedSubject(data.email.subject)
      setDialogOpen(true)

      toast({
        title: 'Generated!',
        description: 'Your custom email is ready',
      })
    } catch (error) {
      console.error('Error generating email:', error)
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to generate email',
        variant: 'destructive',
      })
    } finally {
      setGenerating(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* AI Email Generator */}
      <Card className="bg-gradient-to-br from-blue-50 to-sky-50 border-blue-200">
        <CardHeader>
          <CardTitle className="text-slate-900 flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-blue-500" />
            AI Email Generator
          </CardTitle>
          <CardDescription className="text-slate-600">
            Describe your situation and let AI write the perfect email
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-slate-700">Student Name (optional)</Label>
              <Input
                placeholder="e.g., Sarah"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                className="bg-white border-slate-200"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-slate-700">Tone</Label>
              <Select value={customTone} onValueChange={setCustomTone}>
                <SelectTrigger aria-label="Selection" className="bg-white border-slate-200">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="friendly">Friendly & Warm</SelectItem>
                  <SelectItem value="professional">Professional</SelectItem>
                  <SelectItem value="concerned">Concerned but Supportive</SelectItem>
                  <SelectItem value="celebratory">Celebratory</SelectItem>
                  <SelectItem value="urgent">Urgent</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label className="text-slate-700">Describe the Situation</Label>
            <Textarea
              placeholder="e.g., Sarah has been struggling with multiplication but showed great improvement on today's quiz. I want to share this positive news with her parents."
              value={customSituation}
              onChange={(e) => setCustomSituation(e.target.value)}
              rows={3}
              className="bg-white border-slate-200 text-slate-900 placeholder:text-slate-400"
            />
          </div>
          <Button
            onClick={handleGenerateCustom}
            disabled={generating || !customSituation.trim()}
            className="w-full bg-gradient-to-r from-blue-500 to-sky-500 hover:from-blue-600 hover:to-sky-600 text-white"
          >
            {generating ? (
              <>
                <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-4 w-4" />
                Generate Email with AI
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Filter and Template List */}
      <Card className="bg-white/60 backdrop-blur-sm border-slate-200">
        <CardHeader>
          <CardTitle className="text-slate-900">Email Templates</CardTitle>
          <CardDescription className="text-slate-600">
            Pre-written templates for common situations
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Select value={selectedType} onValueChange={setSelectedType}>
            <SelectTrigger aria-label="Selection" className="bg-white border-slate-200">
              <SelectValue placeholder="Filter by type..." />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Templates</SelectItem>
              {TEMPLATE_TYPES.map((type) => (
                <SelectItem key={type.value} value={type.value}>
                  {type.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <div className="grid gap-4">
            {filteredTemplates.map((template) => {
              const typeInfo = TEMPLATE_TYPES.find(t => t.value === template.type)
              return (
                <Card
                  key={template.id}
                  className="cursor-pointer hover:shadow-md transition-shadow bg-white border-slate-200"
                  onClick={() => handleSelectTemplate(template)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary" className="text-xs">
                            {typeInfo?.label || template.type}
                          </Badge>
                          {template.tone && (
                            <Badge variant="outline" className="text-xs">
                              {template.tone}
                            </Badge>
                          )}
                        </div>
                        <h4 className="font-medium text-slate-900">{template.situation}</h4>
                        {template.subject_line && (
                          <p className="text-sm text-slate-600">
                            Subject: {template.subject_line}
                          </p>
                        )}
                      </div>
                      <Button variant="ghost" size="sm" className="text-blue-600 hover:text-blue-700 hover:bg-blue-50">
                        <Mail className="h-4 w-4 mr-1" />
                        Use
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Template Editor Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-slate-900">Customize Email</DialogTitle>
            <DialogDescription className="text-slate-600">
              Edit the template below and copy when ready
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-slate-700">Subject Line</Label>
              <Input
                value={customizedSubject}
                onChange={(e) => setCustomizedSubject(e.target.value)}
                className="bg-white border-slate-200"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-slate-700">Email Body</Label>
              <Textarea
                value={customizedText}
                onChange={(e) => setCustomizedText(e.target.value)}
                rows={12}
                className="bg-white border-slate-200 text-slate-900 font-mono text-sm"
              />
            </div>
            {selectedTemplate?.customizable_fields && selectedTemplate.customizable_fields.length > 0 && (
              <div className="p-3 bg-amber-50 rounded-lg border border-amber-200">
                <p className="text-sm text-amber-800">
                  <strong>Tip:</strong> Replace the bracketed fields: {selectedTemplate.customizable_fields.join(', ')}
                </p>
              </div>
            )}
            <div className="flex gap-2 justify-end">
              <Button
                variant="outline"
                onClick={() => setDialogOpen(false)}
                className="border-slate-200"
              >
                Cancel
              </Button>
              <Button
                onClick={handleCopyToClipboard}
                className="bg-gradient-to-r from-blue-500 to-sky-500 hover:from-blue-600 hover:to-sky-600 text-white"
              >
                <Copy className="h-4 w-4 mr-2" />
                Copy to Clipboard
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}