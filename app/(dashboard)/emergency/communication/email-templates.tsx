'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/components/ui/use-toast'
import { Mail, Copy } from 'lucide-react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface Profile {
  grade_level: string | null
}

export function EmailTemplates({ profile }: { profile: Profile }) {
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [emailType, setEmailType] = useState('positive')
  const [studentName, setStudentName] = useState('')
  const [specificDetails, setSpecificDetails] = useState('')
  const [tone, setTone] = useState('warm')
  const [emailContent, setEmailContent] = useState('')

  const handleGenerate = async () => {
    if (!studentName) {
      toast({
        title: 'Missing Information',
        description: 'Please provide student name',
        variant: 'destructive',
      })
      return
    }

    setLoading(true)
    setEmailContent('')

    try {
      const response = await fetch('/api/emergency/parent-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          grade_level: profile.grade_level,
          email_type: emailType,
          student_name: studentName,
          specific_details: specificDetails,
          tone,
        }),
      })

      if (!response.ok) throw new Error('Failed to generate')

      const data = await response.json()
      setEmailContent(data.email)

      toast({
        title: 'Email Generated!',
        description: 'Review and customize as needed',
      })
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to generate email',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  const copyToClipboard = () => {
    navigator.clipboard.writeText(emailContent)
    toast({
      title: 'Copied!',
      description: 'Email copied to clipboard',
    })
  }

  return (
    <div className="space-y-6">
      <Card className="bg-white/60 backdrop-blur-sm border-blue-300/50">
        <CardHeader>
          <CardTitle className="text-slate-900">Parent Email Generator</CardTitle>
          <CardDescription>
            Generate professional, kind parent emails in seconds
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-slate-900">Email Purpose</Label>
              <Select value={emailType} onValueChange={setEmailType}>
                <SelectTrigger className="bg-white/60 border-blue-300/50">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="positive">Positive Update</SelectItem>
                  <SelectItem value="concern">Behavior Concern</SelectItem>
                  <SelectItem value="academic">Academic Concern</SelectItem>
                  <SelectItem value="missing">Missing Work</SelectItem>
                  <SelectItem value="conference">Conference Request</SelectItem>
                  <SelectItem value="absence">Attendance Follow-up</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-slate-900">Student Name *</Label>
              <Input
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="Student's first name"
                className="bg-white/60 border-blue-300/50"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-slate-900">Specific Details</Label>
            <Textarea
              value={specificDetails}
              onChange={(e) => setSpecificDetails(e.target.value)}
              placeholder="Add specific examples, dates, or context..."
              rows={3}
              className="bg-white/60 border-blue-300/50"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-slate-900">Tone</Label>
            <Select value={tone} onValueChange={setTone}>
              <SelectTrigger className="bg-white/60 border-blue-300/50">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="warm">Warm & Friendly</SelectItem>
                <SelectItem value="professional">Professional</SelectItem>
                <SelectItem value="direct">Direct & Clear</SelectItem>
                <SelectItem value="empathetic">Empathetic & Supportive</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button
            onClick={handleGenerate}
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white"
          >
            {loading ? (
              <>Generating Email...</>
            ) : (
              <>
                <Mail className="h-4 w-4 mr-2" />
                Generate Email
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {emailContent && (
        <Card className="bg-white/60 backdrop-blur-sm border-slate-200">
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle className="text-slate-900">Generated Email</CardTitle>
              <Button size="sm" variant="outline" onClick={copyToClipboard}>
                <Copy className="h-4 w-4 mr-2" />
                Copy
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="bg-white p-4 rounded-lg border border-slate-200">
              <pre className="whitespace-pre-wrap text-slate-800 font-sans text-sm">
                {emailContent}
              </pre>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}