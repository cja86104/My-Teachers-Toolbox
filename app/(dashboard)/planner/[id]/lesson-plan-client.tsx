'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Calendar, Download, Edit, Printer, ChevronDown, ChevronUp, Clock, BookOpen } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { useToast } from '@/components/ui/use-toast'

interface LessonPlan {
  id: string
  week_start_date: string
  grade_level: string
  status: string
  created_at: string
}

interface SubjectLesson {
  id: string
  subject: string
  duration_minutes: number
  standards: string[] | null
  objectives: string[] | null
  materials: string[] | null
  lesson_flow: any[] | null
  differentiation: any | null
  assessment: string | null
  homework: string | null
  notes: string | null
}

interface DailyLesson {
  id: string
  day_of_week: string
  date: string
  morning_routine: string | null
  closing_routine: string | null
  subjects: SubjectLesson[]
}

interface LessonPlanClientProps {
  lessonPlan: LessonPlan
  dailyLessons: DailyLesson[]
  userId: string
}

export default function LessonPlanClient({ lessonPlan, dailyLessons, userId }: LessonPlanClientProps) {
  const router = useRouter()
  const { toast } = useToast()
  const [expandedDays, setExpandedDays] = useState<Set<string>>(new Set(['Monday']))
  const [expandedSubjects, setExpandedSubjects] = useState<Set<string>>(new Set())

  const toggleDay = (day: string) => {
    const newExpanded = new Set(expandedDays)
    if (newExpanded.has(day)) {
      newExpanded.delete(day)
    } else {
      newExpanded.add(day)
    }
    setExpandedDays(newExpanded)
  }

  const toggleSubject = (subjectId: string) => {
    const newExpanded = new Set(expandedSubjects)
    if (newExpanded.has(subjectId)) {
      newExpanded.delete(subjectId)
    } else {
      newExpanded.add(subjectId)
    }
    setExpandedSubjects(newExpanded)
  }

  const expandAll = () => {
    setExpandedDays(new Set(dailyLessons.map(d => d.day_of_week)))
    setExpandedSubjects(new Set(dailyLessons.flatMap(d => d.subjects.map(s => s.id))))
  }

  const collapseAll = () => {
    setExpandedDays(new Set())
    setExpandedSubjects(new Set())
  }

  const handleDownload = async () => {
    toast({
      title: 'Download Starting',
      description: 'Preparing your lesson plan for download...',
    })

    try {
      const response = await fetch(`/api/planner/download/${lessonPlan.id}`)
      if (!response.ok) throw new Error('Download failed')

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `lesson-plan-${lessonPlan.week_start_date}.pdf`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)

      toast({
        title: 'Download Complete',
        description: 'Your lesson plan has been downloaded',
      })
    } catch (error) {
      toast({
        title: 'Download Failed',
        description: 'Could not download the lesson plan',
        variant: 'destructive',
      })
    }
  }

  const handlePrint = () => {
    window.print()
  }

  const getTotalMinutes = (day: DailyLesson) => {
    return day.subjects.reduce((sum, s) => sum + s.duration_minutes, 0)
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-br from-orange-400 to-rose-400 rounded-lg shadow-md">
            <Calendar className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-slate-900">
              Week of {new Date(lessonPlan.week_start_date).toLocaleDateString('en-US', { 
                month: 'long', 
                day: 'numeric',
                year: 'numeric'
              })}
            </h1>
            <p className="text-slate-700">Grade {lessonPlan.grade_level} • {dailyLessons.length} Days</p>
          </div>
        </div>

        <div className="flex gap-2 print:hidden">
          <Button
            variant="outline"
            onClick={expandAll}
            className="border-slate-300"
          >
            Expand All
          </Button>
          <Button
            variant="outline"
            onClick={collapseAll}
            className="border-slate-300"
          >
            Collapse All
          </Button>
          <Button
            variant="outline"
            onClick={handlePrint}
            className="border-slate-300"
          >
            <Printer className="h-4 w-4 mr-2" />
            Print
          </Button>
          <Button
            variant="outline"
            onClick={handleDownload}
            className="border-slate-300"
          >
            <Download className="h-4 w-4 mr-2" />
            Download
          </Button>
          <Button
            onClick={() => router.push(`/planner/${lessonPlan.id}/edit`)}
            className="bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600"
          >
            <Edit className="h-4 w-4 mr-2" />
            Edit
          </Button>
        </div>
      </div>

      {/* Daily Lessons */}
      <div className="space-y-4">
        {dailyLessons.map((day) => (
          <Card 
            key={day.id}
            className="bg-white/60 backdrop-blur-sm border-orange-300/50 shadow-lg print:break-inside-avoid"
          >
            <CardHeader 
              className="cursor-pointer hover:bg-orange-50/50 transition-colors print:cursor-default"
              onClick={() => toggleDay(day.day_of_week)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <CardTitle className="text-slate-900 text-xl">
                    {day.day_of_week}
                  </CardTitle>
                  <Badge variant="secondary" className="bg-orange-100 text-orange-800">
                    {new Date(day.date).toLocaleDateString('en-US', { 
                      month: 'short', 
                      day: 'numeric' 
                    })}
                  </Badge>
                  <div className="flex items-center gap-1 text-sm text-slate-600">
                    <Clock className="h-4 w-4" />
                    {getTotalMinutes(day)} min
                  </div>
                  <div className="flex items-center gap-1 text-sm text-slate-600">
                    <BookOpen className="h-4 w-4" />
                    {day.subjects.length} subjects
                  </div>
                </div>
                <div className="print:hidden">
                  {expandedDays.has(day.day_of_week) ? (
                    <ChevronUp className="h-5 w-5 text-slate-600" />
                  ) : (
                    <ChevronDown className="h-5 w-5 text-slate-600" />
                  )}
                </div>
              </div>
            </CardHeader>

            {expandedDays.has(day.day_of_week) && (
              <CardContent className="space-y-6">
                {/* Morning Routine */}
                {day.morning_routine && (
                  <div className="bg-blue-50/50 rounded-lg p-4 print:break-inside-avoid">
                    <h4 className="font-semibold text-slate-900 mb-2">🌅 Morning Routine</h4>
                    <p className="text-slate-700 whitespace-pre-line">{day.morning_routine}</p>
                  </div>
                )}

                {/* Subjects */}
                <div className="space-y-4">
                  {day.subjects.map((subject) => (
                    <Card 
                      key={subject.id}
                      className="bg-white border-rose-300/50 print:break-inside-avoid"
                    >
                      <CardHeader 
                        className="cursor-pointer hover:bg-rose-50/50 transition-colors print:cursor-default"
                        onClick={() => toggleSubject(subject.id)}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <CardTitle className="text-lg text-slate-900">{subject.subject}</CardTitle>
                            <CardDescription className="flex items-center gap-2 mt-1">
                              <Clock className="h-3 w-3" />
                              {subject.duration_minutes} minutes
                            </CardDescription>
                          </div>
                          <div className="print:hidden">
                            {expandedSubjects.has(subject.id) ? (
                              <ChevronUp className="h-5 w-5 text-slate-600" />
                            ) : (
                              <ChevronDown className="h-5 w-5 text-slate-600" />
                            )}
                          </div>
                        </div>
                      </CardHeader>

                      {expandedSubjects.has(subject.id) && (
                        <CardContent className="space-y-4">
                          {/* Standards */}
                          {subject.standards && subject.standards.length > 0 && (
                            <div>
                              <h5 className="font-semibold text-slate-900 mb-2">📚 Standards</h5>
                              <div className="flex flex-wrap gap-2">
                                {subject.standards.map((standard, idx) => (
                                  <Badge key={idx} variant="outline" className="bg-purple-50 border-purple-300">
                                    {standard}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Objectives */}
                          {subject.objectives && subject.objectives.length > 0 && (
                            <div>
                              <h5 className="font-semibold text-slate-900 mb-2">🎯 Learning Objectives</h5>
                              <ul className="list-disc list-inside space-y-1 text-slate-700">
                                {subject.objectives.map((obj, idx) => (
                                  <li key={idx}>{obj}</li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {/* Materials */}
                          {subject.materials && subject.materials.length > 0 && (
                            <div>
                              <h5 className="font-semibold text-slate-900 mb-2">🛠️ Materials Needed</h5>
                              <div className="flex flex-wrap gap-2">
                                {subject.materials.map((material, idx) => (
                                  <Badge key={idx} variant="secondary" className="bg-slate-100">
                                    {material}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}

                          <Separator />

                          {/* Lesson Flow */}
                          {subject.lesson_flow && subject.lesson_flow.length > 0 && (
                            <div>
                              <h5 className="font-semibold text-slate-900 mb-3">📖 Lesson Flow</h5>
                              <div className="space-y-4">
                                {subject.lesson_flow.map((section: any, idx: number) => (
                                  <div key={idx} className="bg-slate-50 rounded-lg p-4">
                                    <div className="flex items-center justify-between mb-2">
                                      <h6 className="font-semibold text-slate-900">{section.section}</h6>
                                      <Badge variant="outline" className="bg-white">
                                        {section.duration_minutes} min
                                      </Badge>
                                    </div>
                                    {section.description && (
                                      <p className="text-slate-700 mb-2 whitespace-pre-line">{section.description}</p>
                                    )}
                                    {section.teacher_actions && (
                                      <div className="mb-2">
                                        <p className="text-sm font-semibold text-blue-800">Teacher Actions:</p>
                                        <p className="text-sm text-slate-700 whitespace-pre-line">{section.teacher_actions}</p>
                                      </div>
                                    )}
                                    {section.student_actions && (
                                      <div className="mb-2">
                                        <p className="text-sm font-semibold text-green-800">Student Actions:</p>
                                        <p className="text-sm text-slate-700 whitespace-pre-line">{section.student_actions}</p>
                                      </div>
                                    )}
                                    {section.management_tips && (
                                      <div className="bg-yellow-50 rounded p-2 mt-2">
                                        <p className="text-sm font-semibold text-yellow-800">💡 Management Tip:</p>
                                        <p className="text-sm text-slate-700 whitespace-pre-line">{section.management_tips}</p>
                                      </div>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Differentiation */}
                          {subject.differentiation && (
                            <div>
                              <h5 className="font-semibold text-slate-900 mb-3">🎨 Differentiation</h5>
                              <div className="grid gap-3">
                                {subject.differentiation.below_grade_level && (
                                  <div className="bg-blue-50 rounded-lg p-3">
                                    <p className="text-sm font-semibold text-blue-900 mb-1">Below Grade Level:</p>
                                    <p className="text-sm text-slate-700 whitespace-pre-line">{subject.differentiation.below_grade_level}</p>
                                  </div>
                                )}
                                {subject.differentiation.above_grade_level && (
                                  <div className="bg-purple-50 rounded-lg p-3">
                                    <p className="text-sm font-semibold text-purple-900 mb-1">Above Grade Level:</p>
                                    <p className="text-sm text-slate-700 whitespace-pre-line">{subject.differentiation.above_grade_level}</p>
                                  </div>
                                )}
                                {subject.differentiation.ell_support && (
                                  <div className="bg-green-50 rounded-lg p-3">
                                    <p className="text-sm font-semibold text-green-900 mb-1">ELL Support:</p>
                                    <p className="text-sm text-slate-700 whitespace-pre-line">{subject.differentiation.ell_support}</p>
                                  </div>
                                )}
                                {subject.differentiation.special_needs && (
                                  <div className="bg-orange-50 rounded-lg p-3">
                                    <p className="text-sm font-semibold text-orange-900 mb-1">Special Needs:</p>
                                    <p className="text-sm text-slate-700 whitespace-pre-line">{subject.differentiation.special_needs}</p>
                                  </div>
                                )}
                              </div>
                            </div>
                          )}

                          {/* Assessment */}
                          {subject.assessment && (
                            <div>
                              <h5 className="font-semibold text-slate-900 mb-2">✅ Assessment</h5>
                              <p className="text-slate-700 whitespace-pre-line">{subject.assessment}</p>
                            </div>
                          )}

                          {/* Homework */}
                          {subject.homework && (
                            <div>
                              <h5 className="font-semibold text-slate-900 mb-2">📝 Homework</h5>
                              <p className="text-slate-700 whitespace-pre-line">{subject.homework}</p>
                            </div>
                          )}

                          {/* Notes */}
                          {subject.notes && (
                            <div className="bg-amber-50 rounded-lg p-3">
                              <h5 className="font-semibold text-amber-900 mb-2">💭 Teacher Notes</h5>
                              <p className="text-slate-700 whitespace-pre-line">{subject.notes}</p>
                            </div>
                          )}
                        </CardContent>
                      )}
                    </Card>
                  ))}
                </div>

                {/* Closing Routine */}
                {day.closing_routine && (
                  <div className="bg-purple-50/50 rounded-lg p-4 print:break-inside-avoid">
                    <h4 className="font-semibold text-slate-900 mb-2">🌙 Closing Routine</h4>
                    <p className="text-slate-700 whitespace-pre-line">{day.closing_routine}</p>
                  </div>
                )}
              </CardContent>
            )}
          </Card>
        ))}
      </div>

      <style jsx global>{`
        @media print {
          body {
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
          }
          .print\\:hidden {
            display: none !important;
          }
          .print\\:break-inside-avoid {
            break-inside: avoid;
          }
          .print\\:cursor-default {
            cursor: default !important;
          }
        }
      `}</style>
    </div>
  )
}