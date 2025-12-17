'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/components/ui/use-toast'
import { FileText, Copy, Download } from 'lucide-react'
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

interface ReferralForm {
  studentInfo: string
  concernDescription: string
  interventionsTried: string
  supportRequested: string
  urgencyLevel: string
}

export function ReferralTemplates({ profile }: { profile: Profile }) {
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [referralType, setReferralType] = useState('counselor')
  const [studentName, setStudentName] = useState('')
  const [concernDetails, setConcernDetails] = useState('')
  const [urgency, setUrgency] = useState('routine')
  const [referralForm, setReferralForm] = useState<ReferralForm | null>(null)

  const handleGenerate = async () => {
    if (!studentName || !concernDetails) {
      toast({
        title: 'Missing Information',
        description: 'Please provide student name and concern details',
        variant: 'destructive',
      })
      return
    }

    setLoading(true)
    setReferralForm(null)

    try {
      const response = await fetch('/api/emergency/referral-template', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          grade_level: profile.grade_level,
          referral_type: referralType,
          student_name: studentName,
          concern_details: concernDetails,
          urgency,
        }),
      })

      if (!response.ok) throw new Error('Failed to generate')

      const data = await response.json()
      setReferralForm(data.form)

      toast({
        title: 'Referral Form Generated!',
        description: 'Review and customize before submitting',
      })
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to generate referral',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  const copyToClipboard = () => {
    if (!referralForm) return
    const fullText = `${referralForm.studentInfo}\n\n${referralForm.concernDescription}\n\n${referralForm.interventionsTried}\n\n${referralForm.supportRequested}\n\nUrgency: ${referralForm.urgencyLevel}`
    navigator.clipboard.writeText(fullText)
    toast({
      title: 'Copied!',
      description: 'Referral copied to clipboard',
    })
  }

  return (
    <div className="space-y-6">
      <Card className="bg-white/60 backdrop-blur-sm border-indigo-300/50">
        <CardHeader>
          <CardTitle className="text-slate-900">Student Referral Generator</CardTitle>
          <CardDescription>
            Create professional referrals for counseling, special ed, or intervention services
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-slate-900">Referral Type</Label>
              <Select value={referralType} onValueChange={setReferralType}>
                <SelectTrigger className="bg-white/60 border-indigo-300/50">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="counselor">School Counselor</SelectItem>
                  <SelectItem value="psychologist">School Psychologist</SelectItem>
                  <SelectItem value="specialed">Special Education Evaluation</SelectItem>
                  <SelectItem value="intervention">Academic Intervention</SelectItem>
                  <SelectItem value="social_worker">Social Worker</SelectItem>
                  <SelectItem value="crisis">Crisis Team</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-slate-900">Student Name *</Label>
              <Input
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="Student's name"
                className="bg-white/60 border-indigo-300/50"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-slate-900">Concern Details *</Label>
            <Textarea
              value={concernDetails}
              onChange={(e) => setConcernDetails(e.target.value)}
              placeholder="Describe specific behaviors, academic concerns, or social-emotional needs. Include dates, frequency, and examples..."
              rows={6}
              className="bg-white/60 border-indigo-300/50"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-slate-900">Urgency Level</Label>
            <Select value={urgency} onValueChange={setUrgency}>
              <SelectTrigger className="bg-white/60 border-indigo-300/50">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="routine">Routine (2-4 weeks)</SelectItem>
                <SelectItem value="priority">Priority (within 1 week)</SelectItem>
                <SelectItem value="urgent">Urgent (within 48 hours)</SelectItem>
                <SelectItem value="emergency">Emergency (same day)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button
            onClick={handleGenerate}
            disabled={loading}
            className="w-full bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 text-white"
          >
            {loading ? (
              <>Generating Referral...</>
            ) : (
              <>
                <FileText className="h-4 w-4 mr-2" />
                Generate Referral Form
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {referralForm && (
        <Card className="bg-white/60 backdrop-blur-sm border-slate-200">
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle className="text-slate-900">Referral Form: {studentName}</CardTitle>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={copyToClipboard}>
                  <Copy className="h-4 w-4 mr-1" />
                  Copy
                </Button>
                <Button size="sm" variant="outline">
                  <Download className="h-4 w-4 mr-1" />
                  Export PDF
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
              <h3 className="font-semibold text-slate-900 mb-2">Student Information</h3>
              <p className="text-slate-800 whitespace-pre-line">{referralForm.studentInfo}</p>
            </div>

            <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
              <h3 className="font-semibold text-slate-900 mb-2">Reason for Referral</h3>
              <p className="text-slate-800 whitespace-pre-line">{referralForm.concernDescription}</p>
            </div>

            <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
              <h3 className="font-semibold text-slate-900 mb-2">Interventions Already Tried</h3>
              <p className="text-slate-800 whitespace-pre-line">{referralForm.interventionsTried}</p>
            </div>

            <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
              <h3 className="font-semibold text-slate-900 mb-2">Support Requested</h3>
              <p className="text-slate-800 whitespace-pre-line">{referralForm.supportRequested}</p>
            </div>

            <div className={`p-4 rounded-lg border-2 ${
              referralForm.urgencyLevel === 'Emergency (same day)' ? 'bg-red-50 border-red-300' :
              referralForm.urgencyLevel === 'Urgent (within 48 hours)' ? 'bg-orange-50 border-orange-300' :
              referralForm.urgencyLevel === 'Priority (within 1 week)' ? 'bg-yellow-50 border-yellow-300' :
              'bg-blue-50 border-blue-300'
            }`}>
              <h3 className="font-semibold text-slate-900 mb-2">Urgency Level</h3>
              <p className="text-slate-800 font-semibold">{referralForm.urgencyLevel}</p>
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="bg-white/60 backdrop-blur-sm border-slate-200">
        <CardHeader>
          <CardTitle className="text-slate-900">Referral Guidelines & Tips</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <h4 className="font-semibold text-slate-900">📝 What to Include</h4>
              <ul className="space-y-2 text-sm text-slate-700">
                <li className="flex items-start gap-2">
                  <span className="text-indigo-600 font-bold">•</span>
                  <span>Specific, observable behaviors with dates and frequency</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-indigo-600 font-bold">•</span>
                  <span>Strategies and interventions already tried</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-indigo-600 font-bold">•</span>
                  <span>Impact on student's academic or social functioning</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-indigo-600 font-bold">•</span>
                  <span>Relevant family or health information (if known)</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-indigo-600 font-bold">•</span>
                  <span>Parent communication history on this topic</span>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h4 className="font-semibold text-slate-900">⚠️ When to Refer Immediately</h4>
              <ul className="space-y-2 text-sm text-slate-700">
                <li className="flex items-start gap-2">
                  <span className="text-red-600 font-bold">⚡</span>
                  <span>Threats of harm to self or others</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-red-600 font-bold">⚡</span>
                  <span>Suspected abuse or neglect</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-red-600 font-bold">⚡</span>
                  <span>Sudden significant behavior change</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-red-600 font-bold">⚡</span>
                  <span>Severe anxiety or depression symptoms</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-red-600 font-bold">⚡</span>
                  <span>Student expresses feeling unsafe</span>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h4 className="font-semibold text-slate-900">✅ Academic Referral Signs</h4>
              <ul className="space-y-2 text-sm text-slate-700">
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 font-bold">→</span>
                  <span>2+ years below grade level despite intervention</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 font-bold">→</span>
                  <span>Significant gap between ability and performance</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 font-bold">→</span>
                  <span>Persistent difficulty with basic skills</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 font-bold">→</span>
                  <span>Little to no progress with targeted support</span>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h4 className="font-semibold text-slate-900">💚 Social-Emotional Referral Signs</h4>
              <ul className="space-y-2 text-sm text-slate-700">
                <li className="flex items-start gap-2">
                  <span className="text-green-600 font-bold">→</span>
                  <span>Persistent withdrawal from peers or activities</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-600 font-bold">→</span>
                  <span>Frequent emotional outbursts or meltdowns</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-600 font-bold">→</span>
                  <span>Difficulty regulating emotions consistently</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-600 font-bold">→</span>
                  <span>Significant changes in eating, sleeping, or mood</span>
                </li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}