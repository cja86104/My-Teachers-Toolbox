'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useToast } from '@/components/ui/use-toast'
import { Sparkles, Copy, Download, RefreshCw, Users, FileText, CheckCircle } from 'lucide-react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { readSSEStream, parseStreamedJSON } from '@/lib/ai/stream-client'

interface Student {
  id: string
  student_name: string
}

interface ConferencePrepProps {
  gradeLevel?: string
  students: Student[]
  userId: string
}

export function ConferencePrep({ gradeLevel, students, userId }: ConferencePrepProps) {
  const [selectedStudent, setSelectedStudent] = useState('')
  const [studentName, setStudentName] = useState('')
  const [academicStrengths, setAcademicStrengths] = useState('')
  const [academicChallenges, setAcademicChallenges] = useState('')
  const [behaviorNotes, setBehaviorNotes] = useState('')
  const [socialEmotional, setSocialEmotional] = useState('')
  const [parentQuestions, setParentQuestions] = useState('')
  const [conferenceNotes, setConferenceNotes] = useState('')
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  const handleGenerate = async () => {
    const name = studentName || (students.find(s => s.id === selectedStudent)?.student_name)
    
    if (!name) {
      toast({
        title: 'Error',
        description: 'Please enter or select a student name',
        variant: 'destructive',
      })
      return
    }

    setLoading(true)

    try {
      const response = await fetch('/api/emergency/conference-kit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          grade_level: gradeLevel || '3',
          student_name: name,
          academic_strengths: academicStrengths,
          academic_challenges: academicChallenges,
          behavior_notes: behaviorNotes,
          social_emotional: socialEmotional,
          parent_questions: parentQuestions,
        }),
      })

      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        throw new Error(data.error || 'Failed to generate conference prep')
      }

      const text = await readSSEStream(response)
      const data = parseStreamedJSON<ConferenceData | string>(text)

      // Format the conference notes - handle various response structures
      const conferenceData = (typeof data === 'object' && data && ('conference' in data || 'guide' in data))
        ? (data as { conference?: ConferenceData; guide?: ConferenceData }).conference ??
          (data as { conference?: ConferenceData; guide?: ConferenceData }).guide ??
          data
        : data
      if (!conferenceData) {
        throw new Error('No conference data received')
      }
      const notes = formatConferenceNotes(conferenceData)
      setConferenceNotes(notes)

      toast({
        title: 'Success!',
        description: 'Conference prep generated',
      })
    } catch (error) {
      console.error('Error generating conference prep:', error)
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to generate conference prep',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }


  // guide format and conference format from AI — all fields optional
  type ConferenceData = {
    // guide format
    agenda?: string | string[]
    talkingPoints?: string | string[]
    strengthsToHighlight?: string | string[]
    concernsToAddress?: string | string[]
    questionsToAsk?: string | string[]
    actionSteps?: string | string[]
    // conference format
    opening?: string
    academic_discussion?: string
    strengths?: string | string[]
    growth_areas?: string | string[]
    behavior_social?: string
    goals?: string | string[]
    home_strategies?: string | string[]
    questions_for_parents?: string | string[]
    closing?: string
  }

  const formatConferenceNotes = (data: string | ConferenceData): string => {
    if (!data) return 'No conference data available'
    if (typeof data === 'string') return data
    
    let notes = ''
    
    // Handle API response format (guide)
    if (data.agenda) {
      notes += `📋 AGENDA\n${Array.isArray(data.agenda) ? data.agenda.map((s: string) => `• ${s}`).join('\n') : data.agenda}\n\n`
    }
    if (data.talkingPoints) {
      notes += `💬 TALKING POINTS\n${Array.isArray(data.talkingPoints) ? data.talkingPoints.map((s: string) => `• ${s}`).join('\n') : data.talkingPoints}\n\n`
    }
    if (data.strengthsToHighlight) {
      notes += `⭐ STRENGTHS TO HIGHLIGHT\n${Array.isArray(data.strengthsToHighlight) ? data.strengthsToHighlight.map((s: string) => `• ${s}`).join('\n') : data.strengthsToHighlight}\n\n`
    }
    if (data.concernsToAddress) {
      notes += `⚠️ CONCERNS TO ADDRESS\n${Array.isArray(data.concernsToAddress) ? data.concernsToAddress.map((s: string) => `• ${s}`).join('\n') : data.concernsToAddress}\n\n`
    }
    if (data.questionsToAsk) {
      notes += `❓ QUESTIONS FOR PARENTS\n${Array.isArray(data.questionsToAsk) ? data.questionsToAsk.map((s: string) => `• ${s}`).join('\n') : data.questionsToAsk}\n\n`
    }
    if (data.actionSteps) {
      notes += `✅ ACTION STEPS\n${Array.isArray(data.actionSteps) ? data.actionSteps.map((s: string) => `• ${s}`).join('\n') : data.actionSteps}\n\n`
    }
    
    // Handle alternate format (conference)
    if (data.opening) {
      notes += `📋 OPENING\n${data.opening}\n\n`
    }
    if (data.academic_discussion) {
      notes += `📚 ACADEMIC DISCUSSION\n${data.academic_discussion}\n\n`
    }
    if (data.strengths) {
      notes += `⭐ STRENGTHS TO HIGHLIGHT\n${Array.isArray(data.strengths) ? data.strengths.map((s: string) => `• ${s}`).join('\n') : data.strengths}\n\n`
    }
    if (data.growth_areas) {
      notes += `🎯 GROWTH AREAS\n${Array.isArray(data.growth_areas) ? data.growth_areas.map((s: string) => `• ${s}`).join('\n') : data.growth_areas}\n\n`
    }
    if (data.behavior_social) {
      notes += `👥 BEHAVIOR & SOCIAL-EMOTIONAL\n${data.behavior_social}\n\n`
    }
    if (data.goals) {
      notes += `🎯 SUGGESTED GOALS\n${Array.isArray(data.goals) ? data.goals.map((s: string) => `• ${s}`).join('\n') : data.goals}\n\n`
    }
    if (data.home_strategies) {
      notes += `🏠 HOME STRATEGIES\n${Array.isArray(data.home_strategies) ? data.home_strategies.map((s: string) => `• ${s}`).join('\n') : data.home_strategies}\n\n`
    }
    if (data.questions_for_parents) {
      notes += `❓ QUESTIONS FOR PARENTS\n${Array.isArray(data.questions_for_parents) ? data.questions_for_parents.map((s: string) => `• ${s}`).join('\n') : data.questions_for_parents}\n\n`
    }
    if (data.closing) {
      notes += `✅ CLOSING\n${data.closing}`
    }
    
    return notes || JSON.stringify(data, null, 2)
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(conferenceNotes)
    toast({
      title: 'Copied!',
      description: 'Conference notes copied to clipboard',
    })
  }

  const handleDownload = () => {
    const name = studentName || (students.find(s => s.id === selectedStudent)?.student_name) || 'student'
    const blob = new Blob([conferenceNotes], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `conference-prep-${name.replace(/\s+/g, '-').toLowerCase()}.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    toast({
      title: 'Downloaded!',
      description: 'Conference prep saved to file',
    })
  }

  return (
    <Tabs defaultValue="prepare" className="space-y-6">
      <TabsList className="grid w-full grid-cols-2 bg-white/60 backdrop-blur-sm border border-slate-200/50 p-1 rounded-lg">
        <TabsTrigger value="prepare" className="text-slate-700 data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-sm">
          <FileText className="h-4 w-4 mr-2" />
          Prepare Notes
        </TabsTrigger>
        <TabsTrigger value="checklist" className="text-slate-700 data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-sm">
          <CheckCircle className="h-4 w-4 mr-2" />
          Conference Checklist
        </TabsTrigger>
      </TabsList>

      <TabsContent value="prepare">
        <div className="grid md:grid-cols-2 gap-6">
          <div className="space-y-6">
            <Card className="bg-white/60 backdrop-blur-sm border-slate-200">
              <CardHeader>
                <CardTitle className="text-slate-900">Student Information</CardTitle>
                <CardDescription className="text-slate-600">
                  Enter details to generate personalized conference notes
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {students.length > 0 ? (
                  <div className="space-y-2">
                    <Label className="text-slate-700">Select Student</Label>
                    <Select value={selectedStudent} onValueChange={setSelectedStudent}>
                      <SelectTrigger aria-label="Conference Type" className="bg-white border-slate-200">
                        <SelectValue placeholder="Choose a student..." />
                      </SelectTrigger>
                      <SelectContent>
                        {students.map((student) => (
                          <SelectItem key={student.id} value={student.id}>
                            {student.student_name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-slate-500">Or enter a name manually below</p>
                  </div>
                ) : null}

                <div className="space-y-2">
                  <Label className="text-slate-700">Student Name</Label>
                  <Input
                    placeholder="Enter student name"
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    disabled={loading}
                    className="bg-white border-slate-200"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-slate-700">Academic Strengths</Label>
                  <Textarea
                    placeholder="e.g., Strong reader, loves math word problems, great at science experiments"
                    value={academicStrengths}
                    onChange={(e) => setAcademicStrengths(e.target.value)}
                    disabled={loading}
                    rows={2}
                    className="bg-white border-slate-200 text-slate-900 placeholder:text-slate-400"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-slate-700">Academic Challenges</Label>
                  <Textarea
                    placeholder="e.g., Struggles with writing organization, needs support with multiplication facts"
                    value={academicChallenges}
                    onChange={(e) => setAcademicChallenges(e.target.value)}
                    disabled={loading}
                    rows={2}
                    className="bg-white border-slate-200 text-slate-900 placeholder:text-slate-400"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-slate-700">Behavior Notes</Label>
                  <Textarea
                    placeholder="e.g., Works well in groups, sometimes needs reminders to stay on task"
                    value={behaviorNotes}
                    onChange={(e) => setBehaviorNotes(e.target.value)}
                    disabled={loading}
                    rows={2}
                    className="bg-white border-slate-200 text-slate-900 placeholder:text-slate-400"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-slate-700">Social-Emotional Notes</Label>
                  <Textarea
                    placeholder="e.g., Making good friends, building confidence, working on managing frustration"
                    value={socialEmotional}
                    onChange={(e) => setSocialEmotional(e.target.value)}
                    disabled={loading}
                    rows={2}
                    className="bg-white border-slate-200 text-slate-900 placeholder:text-slate-400"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-slate-700">Questions from Parents (if any)</Label>
                  <Textarea
                    placeholder="e.g., Parents asked about reading level, homework expectations"
                    value={parentQuestions}
                    onChange={(e) => setParentQuestions(e.target.value)}
                    disabled={loading}
                    rows={2}
                    className="bg-white border-slate-200 text-slate-900 placeholder:text-slate-400"
                  />
                </div>

                <Button
                  onClick={handleGenerate}
                  disabled={loading || (!studentName && !selectedStudent)}
                  className="w-full bg-gradient-to-r from-blue-500 to-sky-500 hover:from-blue-600 hover:to-sky-600 text-white"
                >
                  {loading ? (
                    <>
                      <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="mr-2 h-4 w-4" />
                      Generate Conference Notes
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="bg-white/60 backdrop-blur-sm border-slate-200">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-slate-900">Conference Notes</CardTitle>
                    <CardDescription className="text-slate-600">
                      Your personalized talking points
                    </CardDescription>
                  </div>
                  {conferenceNotes && (
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleCopy}
                        className="border-slate-200 text-slate-700 hover:bg-slate-100"
                      >
                        <Copy className="h-4 w-4 mr-1" />
                        Copy
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleDownload}
                        className="border-slate-200 text-slate-700 hover:bg-slate-100"
                      >
                        <Download className="h-4 w-4 mr-1" />
                        Download
                      </Button>
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                {conferenceNotes ? (
                  <div className="whitespace-pre-wrap text-slate-800 bg-white rounded-lg p-4 border border-slate-200 min-h-[500px] text-sm">
                    {conferenceNotes}
                  </div>
                ) : (
                  <div className="flex items-center justify-center h-[500px] bg-slate-50 rounded-lg border border-dashed border-slate-300">
                    <div className="text-center text-slate-500">
                      <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>Conference notes will appear here</p>
                      <p className="text-sm">Fill in student details and click Generate</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </TabsContent>

      <TabsContent value="checklist">
        <Card className="bg-white/60 backdrop-blur-sm border-slate-200">
          <CardHeader>
            <CardTitle className="text-slate-900">📋 Conference Day Checklist</CardTitle>
            <CardDescription className="text-slate-600">
              Make sure you&apos;re prepared for successful conferences
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h3 className="font-semibold text-slate-900">Before Conference</h3>
                <div className="space-y-2">
                  {[
                    'Review student work samples',
                    'Check grades and assessment data',
                    'Note specific examples of growth',
                    'Prepare talking points for challenges',
                    'Review any previous parent communications',
                    'Gather student portfolio items',
                    'Print conference notes',
                  ].map((item, i) => (
                    <label key={i} className="flex items-center gap-2 text-slate-700 cursor-pointer">
                      <input type="checkbox" className="rounded border-slate-300" />
                      <span>{item}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="font-semibold text-slate-900">During Conference</h3>
                <div className="space-y-2">
                  {[
                    'Start with positives',
                    'Share specific examples',
                    'Listen to parent concerns',
                    'Discuss goals together',
                    'Agree on action steps',
                    'Set follow-up communication plan',
                    'Thank parents for their time',
                  ].map((item, i) => (
                    <label key={i} className="flex items-center gap-2 text-slate-700 cursor-pointer">
                      <input type="checkbox" className="rounded border-slate-300" />
                      <span>{item}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="font-semibold text-slate-900">After Conference</h3>
                <div className="space-y-2">
                  {[
                    'Log communication in system',
                    'Note any follow-up actions',
                    'Send thank you email if appropriate',
                    'Update student goals',
                    'Share relevant info with team',
                  ].map((item, i) => (
                    <label key={i} className="flex items-center gap-2 text-slate-700 cursor-pointer">
                      <input type="checkbox" className="rounded border-slate-300" />
                      <span>{item}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="font-semibold text-slate-900">Materials Needed</h3>
                <div className="space-y-2">
                  {[
                    'Conference notes/talking points',
                    'Grade book or progress reports',
                    'Student work samples',
                    'Assessment data',
                    'Goal-setting forms',
                    'Tissues (just in case!)',
                    'Timer for staying on schedule',
                  ].map((item, i) => (
                    <label key={i} className="flex items-center gap-2 text-slate-700 cursor-pointer">
                      <input type="checkbox" className="rounded border-slate-300" />
                      <span>{item}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  )
}
