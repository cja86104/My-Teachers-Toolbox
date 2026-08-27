'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Calendar, Download, Edit, ChevronDown, ChevronUp, Clock, BookOpen, FileDown, Loader2, UserCog, GraduationCap } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { useToast } from '@/components/ui/use-toast'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { PrintSettingsDialog, PrintSettings } from './print-settings-dialog'
import { readSSEStream } from '@/lib/ai/stream-client'
import { RefineToolbar } from '@/components/ai/refine-toolbar'
import type { Tables, Json } from '@/lib/types/database'
import { useDemoGate } from '@/components/demo/demo-locked-provider'
import { useSaveToDrive } from '@/components/export/use-save-to-drive'
import { lessonPlanToDocument } from '@/lib/export/lesson-plan-document'
import { normalizeDailyLesson } from '@/lib/export/lesson-plan-normalize'

type LessonPlan = Tables<'lesson_plans'>
type SubjectLesson = Tables<'subject_lessons'>
type DailyLessonRow = Tables<'daily_lessons'>

// Helper types for Json fields.
// Mirrors the schema produced by `/api/planner/generate` and accepted by
// `/api/planner/update-subject` (see `lib/ai/prompts/week-planner.ts`).
interface LessonFlowSection {
  section: string
  duration_minutes: number
  description?: string
  teacher_actions?: string
  student_actions?: string
  management_tips?: string
}

// A type alias, not an interface. TypeScript gives object *type aliases* an
// implicit index signature and interfaces none (interfaces stay open to
// declaration merging, so their shape is not final). Supabase's `Json` is
// `{ [key: string]: Json | undefined }`, so an interface cannot be assigned
// to it — which is what broke the build when this started being passed to
// updateSubjectSection.
type Differentiation = {
  below_grade_level?: string
  on_grade_level?: string
  above_grade_level?: string
  ell_support?: string
  special_needs?: string
}

// Helper functions to safely cast Json types
function asStringArray(value: Json | null | undefined): string[] {
  if (!value) return []
  if (Array.isArray(value)) return value.filter((v): v is string => typeof v === 'string')
  return []
}

function asLessonFlow(value: Json | null | undefined): LessonFlowSection[] {
  if (!value || !Array.isArray(value)) return []
  return value as unknown as LessonFlowSection[]
}

function asDifferentiation(value: Json | null | undefined): Differentiation | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  return value as Differentiation
}

const DIFFERENTIATION_KEYS = [
  'below_grade_level',
  'on_grade_level',
  'above_grade_level',
  'ell_support',
  'special_needs',
] as const

// Parse user-edited differentiation text into a sanitized Differentiation.
// Returns null if the input is not a valid JSON object — callers must surface
// an error rather than write the raw text to a Json column (which would
// silently break the read path on next load).
function parseDifferentiationInput(text: string): Differentiation | null {
  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch {
    return null
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return null
  }
  const source = parsed as Record<string, unknown>
  const sanitized: Differentiation = {}
  for (const key of DIFFERENTIATION_KEYS) {
    const value = source[key]
    if (typeof value === 'string' && value.trim().length > 0) {
      sanitized[key] = value
    }
  }
  return sanitized
}

// Extended type for daily lessons with nested subjects
interface DailyLesson extends DailyLessonRow {
  subjects: SubjectLesson[]
}

interface LessonPlanClientProps {
  lessonPlan: LessonPlan
  dailyLessons: DailyLesson[]
  userId: string
}

const DAY_ORDER: Record<string, number> = {
  'Monday': 1,
  'Tuesday': 2,
  'Wednesday': 3,
  'Thursday': 4,
  'Friday': 5,
  'Saturday': 6,
  'Sunday': 7
}

// Keywords that indicate a material can be generated
const GENERATABLE_KEYWORDS = [
  'worksheet', 'graphic organizer', 'exit ticket', 'anchor chart',
  'rubric', 'checklist', 'sentence strips', 'word cards', 'flash cards',
  'assessment', 'quiz', 'test', 'practice problems', 'word problem',
  'reading passage', 'comprehension questions', 'vocabulary list',
  'spelling list', 'writing prompt', 'journal prompt', 'discussion questions',
  'task cards', 'game cards', 'bingo', 'matching activity', 'sorting activity',
  'sequencing cards', 'chart', 'template', 'form', 'tracker', 'examples',
  'texts', 'passage', 'story', 'poem', 'letter', 'prompt', 'cards',
  'list', 'questions', 'problems', 'activity', 'organizer', 'map',
  'diagram', 'timeline', 'certificate', 'award', 'label', 'sign',
  'multiplication', 'addition', 'subtraction', 'division', 'starter'
]

// Physical items - if material is ONLY these, don't generate
const PHYSICAL_ITEMS = [
  'chart paper', 'paper', 'markers', 'marker', 'pencils', 'pencil', 
  'pens', 'pen', 'crayons', 'crayon', 'scissors', 'glue', 'tape',
  'whiteboard', 'board', 'easel', 'projector', 'computer', 'tablet',
  'books', 'book', 'textbook', 'novel', 'folder', 'binder', 'notebook',
  'journals', 'journal', 'manipulatives', 'blocks', 'cubes', 'counters',
  'dice', 'spinner', 'sticky notes', 'post-it', 'timer', 'clock',
  'highlighter', 'eraser', 'ruler', 'calculator', 'base-ten'
]

function canGenerateMaterial(material: string): boolean {
  const lower = material.toLowerCase().trim()
  const words = lower.split(/\s+/)
  const hasGeneratableKeyword = GENERATABLE_KEYWORDS.some(g => lower.includes(g))

  // Block only when the material is JUST a physical noun (one word, or
  // "student <noun>") with no generatable keyword. The previous heuristic
  // also matched any phrase starting with a physical noun (≤ 3 words), which
  // produced false negatives like "scissors for cutting practice cards" —
  // "cards" should make that generatable.
  const isPurelyPhysical =
    (words.length === 1 && PHYSICAL_ITEMS.includes(words[0])) ||
    (words.length === 2 && words[0] === 'student' && PHYSICAL_ITEMS.includes(words[1]))

  if (isPurelyPhysical && !hasGeneratableKeyword) {
    return false
  }

  return hasGeneratableKeyword
}

export default function LessonPlanClient({ lessonPlan, dailyLessons, userId }: LessonPlanClientProps) {
  const router = useRouter()
  const { toast } = useToast()
  const { isDemo, showDemoLocked } = useDemoGate()
  // The same Drive save Activities and Documents use — one route, one
  // behaviour. See components/export/use-save-to-drive.ts.
  const {
    saveToDrive,
    saving: driveSaving,
    driveLink,
  } = useSaveToDrive('week plan')
  
  // Mutable state for lessons so refinements can update them
  const [lessons, setLessons] = useState(dailyLessons)
  
  const sortedDailyLessons = [...lessons].sort((a, b) => {
    return DAY_ORDER[a.day_of_week] - DAY_ORDER[b.day_of_week]
  })
  
  const [expandedDays, setExpandedDays] = useState<Set<string>>(new Set(['Monday']))
  const [expandedSubjects, setExpandedSubjects] = useState<Set<string>>(new Set())
  const [printSettings, setPrintSettings] = useState<PrintSettings>({
    blackAndWhite: false,
    compactMode: false,
    showPageNumbers: true,
    showHeader: true,
  })
  const [generatingMaterial, setGeneratingMaterial] = useState<string | null>(null)
  const [printPending, setPrintPending] = useState(false)

  // When a print is queued, wait for two animation frames so React has
  // committed the expand-all state change and the browser has laid out and
  // painted the new content. Only then call window.print().
  useEffect(() => {
    if (!printPending) return
    let frame2 = 0
    const frame1 = requestAnimationFrame(() => {
      frame2 = requestAnimationFrame(() => {
        window.print()
        setPrintPending(false)
      })
    })
    return () => {
      cancelAnimationFrame(frame1)
      if (frame2) cancelAnimationFrame(frame2)
    }
  }, [printPending])

  // Update a section of a subject lesson.
  // Optimistic: the local state updates immediately for responsiveness, then
  // rolls back to the pre-edit snapshot if the PATCH fails. The previous
  // implementation only updated state after the API returned, which both felt
  // pessimistic and left no recovery path if the API rejected the write.
  // `value` is the REAL value, not a JSON string. objectives/materials/
  // standards are string[], differentiation is an object, and the text fields
  // are plain strings — matching what the column holds and what the renderer
  // expects. Callers used to pass JSON.stringify(...) for the jsonb fields,
  // which put a string into local state where asStringArray()/asDifferentiation()
  // look for an array/object. Both return empty for a string, so the section's
  // `&&` guard went false and the whole block vanished from the page until
  // reload — the save itself had succeeded. /api/planner/section takes either
  // form (it only JSON.parses when it receives a string), so sending the real
  // value is correct on both ends.
  const updateSubjectSection = async (
    subjectId: string,
    field: string,
    value: Json
  ) => {
    const snapshot = lessons

    setLessons(prevLessons =>
      prevLessons.map(day => ({
        ...day,
        subjects: day.subjects.map(subject =>
          subject.id === subjectId
            ? { ...subject, [field]: value }
            : subject
        ),
      }))
    )

    try {
      const response = await fetch('/api/planner/section', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subjectId, field, value }),
      })

      if (!response.ok) {
        throw new Error('Failed to update section')
      }

      toast({
        title: 'Section Updated',
        description: 'Your changes have been saved.',
      })
    } catch (error) {
      // Roll back so the UI never diverges from server truth.
      setLessons(snapshot)
      toast({
        title: 'Update Failed',
        description: 'Could not save changes. Your edits were reverted.',
        variant: 'destructive',
      })
    }
  }

  const handleGenerateMaterial = async (
    material: string, 
    subject: SubjectLesson
  ) => {
    const materialKey = `${subject.id}-${material}`
    setGeneratingMaterial(materialKey)
    
    try {
      const response = await fetch('/api/planner/materials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          material,
          subject: subject.subject,
          gradeLevel: lessonPlan.grade_level,
          lessonContext: asLessonFlow(subject.lesson_flow)[0]?.description || subject.subject,
          objectives: asStringArray(subject.objectives),
        }),
      })

      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        throw new Error(data.error || 'Failed to generate material')
      }

      const text = await readSSEStream(response)
      const data = JSON.parse(text) as { html: string; filename?: string }

      // Open in new tab for easy printing (better UX than download)
      const blob = new Blob([data.html], { type: 'text/html' })
      const url = window.URL.createObjectURL(blob)
      
      // Try to open in new tab - may be blocked by popup blocker
      const newWindow = window.open(url, '_blank')
      
      if (newWindow) {
        toast({
          title: 'Material Generated!',
          description: `${material} opened in new tab - ready to print!`,
        })
      } else {
        // Popup was blocked - fall back to download
        const a = document.createElement('a')
        a.href = url
        a.download = data.filename || 'material.html'
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        
        toast({
          title: 'Material Downloaded!',
          description: `${material} saved to your Downloads folder. Open it to print!`,
        })
      }
    } catch (error) {
      toast({
        title: 'Generation Failed',
        description: error instanceof Error ? error.message : 'Could not generate material',
        variant: 'destructive',
      })
    } finally {
      setGeneratingMaterial(null)
    }
  }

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
    setExpandedDays(new Set(sortedDailyLessons.map(d => d.day_of_week)))
    setExpandedSubjects(new Set(sortedDailyLessons.flatMap(d => d.subjects.map(s => s.id))))
  }

  const collapseAll = () => {
    setExpandedDays(new Set())
    setExpandedSubjects(new Set())
  }

  const handleDownload = async (format: string) => {
    toast({
      title: 'Download Starting',
      description: `Preparing your lesson plan as ${format.toUpperCase()}...`,
    })

    try {
      const response = await fetch(`/api/planner/export/${lessonPlan.id}?format=${format}`)
      if (!response.ok) throw new Error('Download failed')

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      
      const weekDate = new Date(lessonPlan.week_start_date).toISOString().split('T')[0]
      a.download = `lesson-plan-${weekDate}.${format}`
      
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)

      toast({
        title: 'Download Complete',
        description: `Your lesson plan has been downloaded as ${format.toUpperCase()}`,
      })
    } catch (error) {
      toast({
        title: 'Download Failed',
        description: 'Could not download the lesson plan',
        variant: 'destructive',
      })
    }
  }

  /**
   * Saves this week plan into the teacher's own Google Drive.
   *
   * Built from `normalizeDailyLesson`, the same normaliser
   * /api/planner/export/[id] runs before handing the plan to LessonPlanExporter,
   * so the Google Doc carries the same content as the Word download rather
   * than a second interpretation of the same rows.
   */
  const handleSaveToDrive = () => {
    const document = lessonPlanToDocument({
      lessonPlan: {
        week_start_date: lessonPlan.week_start_date,
        grade_level: lessonPlan.grade_level,
      },
      dailyLessons: lessons.map((day) =>
        normalizeDailyLesson({
          day_of_week: day.day_of_week,
          date: day.date,
          morning_routine: day.morning_routine,
          closing_routine: day.closing_routine,
          subjects: day.subjects,
        }),
      ),
    })

    void saveToDrive(document)
  }

  const handlePrint = (settings: PrintSettings) => {
    // window.print() runs entirely in the browser, so the server never sees
    // it and the demo write block cannot apply. Printing the plan produces
    // the same take-home artefact as the blocked PDF export, so it is gated
    // the same way.
    if (isDemo) {
      showDemoLocked(
        'Printing is turned off in the live demo. Start your free trial to ' +
          'print and export your week plans.',
      )
      return
    }

    // Queue print for after the expand-all state changes have committed and
    // the browser has laid out + painted (see the effect below). The previous
    // implementation used setTimeout(100) which was fragile on large plans —
    // the dialog could appear mid-reflow with content still collapsing into
    // place.
    setPrintSettings(settings)
    setExpandedDays(new Set(sortedDailyLessons.map(d => d.day_of_week)))
    setExpandedSubjects(new Set(sortedDailyLessons.flatMap(d => d.subjects.map(s => s.id))))
    setPrintPending(true)
  }

  const getTotalMinutes = (day: DailyLesson) => {
    return day.subjects.reduce((sum, s) => sum + s.duration_minutes, 0)
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between print:hidden">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-br from-blue-400 to-sky-400 rounded-lg shadow-md">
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
            <p className="text-slate-700">Grade {lessonPlan.grade_level} • {sortedDailyLessons.length} Days</p>
          </div>
        </div>

        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={expandAll}
          >
            Expand All
          </Button>
          <Button
            variant="outline"
            onClick={collapseAll}
          >
            Collapse All
          </Button>
          
          <PrintSettingsDialog onPrint={handlePrint} />
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
              >
                <Download className="h-4 w-4 mr-2" />
                Download/Save
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel className="text-xs text-slate-500 font-normal">
                Recommended
              </DropdownMenuLabel>
              <DropdownMenuItem onClick={() => handleDownload('pdf')}>
                PDF (.pdf)
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleDownload('docx')}>
                Word Document (.docx)
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuLabel className="text-xs text-slate-500 font-normal">
                Other formats
              </DropdownMenuLabel>
              <DropdownMenuItem onClick={() => handleDownload('html')}>
                HTML (.html)
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleDownload('md')}>
                Markdown (.md)
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleDownload('txt')}>
                Plain Text (.txt)
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={handleSaveToDrive}
                disabled={driveSaving}
              >
                {driveSaving ? 'Saving to Drive...' : 'Save to Google Drive'}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          
          <Button
            onClick={() => router.push(`/planner/${lessonPlan.id}/edit`)}
            className="bg-gradient-to-r from-blue-500 to-sky-500 hover:from-blue-600 hover:to-sky-600 text-white"
          >
            <Edit className="h-4 w-4 mr-2" />
            Edit
          </Button>
        </div>
      </div>

      {/* Rendered rather than opened automatically: window.open after an await
          is treated as an unrequested popup and gets blocked. */}
      {driveLink && (
        <div className="flex justify-end print:hidden">
          <a
            href={driveLink.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700 underline"
          >
            Open &ldquo;{driveLink.name}&rdquo; in Google Drive
          </a>
        </div>
      )}

      {printSettings.showHeader && (
        <div className="hidden print:block print-header">
          <h1 className="text-2xl font-bold">
            Week of {new Date(lessonPlan.week_start_date).toLocaleDateString()} - Grade {lessonPlan.grade_level}
          </h1>
          <hr className="my-2" />
        </div>
      )}

      <div className="space-y-4">
        {sortedDailyLessons.map((day) => (
          <Card 
            key={day.id}
            className={`bg-white/60 backdrop-blur-sm shadow-lg overflow-hidden print:break-inside-avoid print:shadow-none print:border print: ${
              printSettings.blackAndWhite ? 'print-bw' : ''
            } ${
              printSettings.compactMode ? 'print-compact' : ''
            }`}
          >
            <CardHeader
              className="cursor-pointer hover:bg-blue-50/50 transition-colors print:cursor-default print:hover:bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 rounded-t-lg"
              role="button"
              tabIndex={0}
              aria-expanded={expandedDays.has(day.day_of_week)}
              aria-label={`${expandedDays.has(day.day_of_week) ? 'Collapse' : 'Expand'} ${day.day_of_week} schedule`}
              onClick={() => toggleDay(day.day_of_week)}
              onKeyDown={(e) => {
                // Only handle keys targeted at the header itself, not nested controls.
                if (e.target !== e.currentTarget) return
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  toggleDay(day.day_of_week)
                }
              }}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="text-2xl font-bold text-slate-900">{day.day_of_week}</div>
                  <Badge variant="outline" className="bg-blue-100 border-blue-300 text-blue-900 print:bg-transparent print:border-gray-400">
                    {new Date(day.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </Badge>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <Clock className="h-4 w-4" />
                    <span>{getTotalMinutes(day)} min</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <BookOpen className="h-4 w-4" />
                    <span>{day.subjects.length} subjects</span>
                  </div>
                  <div className="print:hidden">
                    {expandedDays.has(day.day_of_week) ? (
                      <ChevronUp className="h-6 w-6 text-slate-600" />
                    ) : (
                      <ChevronDown className="h-6 w-6 text-slate-600" />
                    )}
                  </div>
                </div>
              </div>
            </CardHeader>

            {expandedDays.has(day.day_of_week) && (
              <CardContent className="space-y-4 print:block">
                {day.morning_routine && (
                  <div className="bg-blue-50/50 rounded-lg p-4 print:break-inside-avoid print:bg-transparent print:border print:border-gray-300">
                    <h4 className="font-semibold text-slate-900 mb-2"><span aria-hidden="true">☀️</span> Morning Routine</h4>
                    <p className="text-slate-700 whitespace-pre-line">{day.morning_routine}</p>
                  </div>
                )}

                <div className="space-y-3">
                  {day.subjects.map((subject) => (
                    <Card 
                      key={subject.id}
                      className="bg-white print:break-inside-avoid print:border print:"
                    >
                      <CardHeader
                        className="cursor-pointer hover:bg-blue-50/30 transition-colors print:cursor-default print:hover:bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 rounded-t-lg"
                        role="button"
                        tabIndex={0}
                        aria-expanded={expandedSubjects.has(subject.id)}
                        aria-label={`${expandedSubjects.has(subject.id) ? 'Collapse' : 'Expand'} ${subject.subject} details`}
                        onClick={() => toggleSubject(subject.id)}
                        onKeyDown={(e) => {
                          if (e.target !== e.currentTarget) return
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault()
                            toggleSubject(subject.id)
                          }
                        }}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <h4 className="text-lg font-semibold text-slate-900">{subject.subject}</h4>
                            <Badge variant="outline" className="bg-blue-100 border-blue-300 text-blue-900 print:bg-transparent print:border-gray-400">
                              {subject.duration_minutes} min
                            </Badge>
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
                        <CardContent className="space-y-4 print:block">
                          {subject.standards && subject.standards.length > 0 && (
                            <div>
                              <h5 className="font-semibold text-slate-900 mb-2"><span aria-hidden="true">📚</span> Standards</h5>
                              <div className="flex flex-wrap gap-2">
                                {subject.standards.map((standard, idx) => (
                                  <Badge key={idx} variant="outline" className="bg-blue-50 border-blue-300 text-blue-900 print:bg-transparent print:border-gray-400">
                                    {standard}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}

                          {asStringArray(subject.objectives).length > 0 && (
                            <div className="group">
                              <div className="flex items-center justify-between mb-2">
                                <h5 className="font-semibold text-slate-900"><span aria-hidden="true">🎯</span> Learning Objectives</h5>
                                <div className="print:hidden">
                                  <RefineToolbar
                                    content={asStringArray(subject.objectives).join('\n')}
                                    onContentUpdate={(newContent) => {
                                      const newObjectives = newContent.split('\n').filter(line => line.trim())
                                      updateSubjectSection(subject.id, 'objectives', newObjectives)
                                    }}
                                    contentType="lesson_plan"
                                    compact
                                  />
                                </div>
                              </div>
                              <ul className="list-disc list-inside space-y-1 text-slate-700">
                                {asStringArray(subject.objectives).map((obj, idx) => (
                                  <li key={idx}>{obj}</li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {asStringArray(subject.materials).length > 0 && (
                            <div>
                              <h5 className="font-semibold text-slate-900 mb-2"><span aria-hidden="true">🛠️</span> Materials Needed</h5>
                              <div className="flex flex-wrap gap-2">
                                {asStringArray(subject.materials).map((material, idx) => {
                                  const isGeneratable = canGenerateMaterial(material)
                                  const materialKey = `${subject.id}-${material}`
                                  const isGenerating = generatingMaterial === materialKey
                                  
                                  return (
                                    <div key={idx} className="flex items-center gap-1">
                                      <Badge 
                                        variant="secondary" 
                                        className={`bg-slate-100 text-slate-900 border-slate-300 print:bg-transparent print:border-gray-400 ${
                                          isGeneratable ? 'pr-1' : ''
                                        }`}
                                      >
                                        {material}
                                        {isGeneratable && (
                                          <button
                                            type="button"
                                            onClick={(e) => {
                                              e.stopPropagation()
                                              handleGenerateMaterial(material, subject)
                                            }}
                                            onKeyDown={(e) => {
                                              // Prevent Space/Enter on this button from also toggling the parent CardHeader.
                                              if (e.key === 'Enter' || e.key === ' ') {
                                                e.stopPropagation()
                                              }
                                            }}
                                            disabled={isGenerating}
                                            className="ml-1.5 p-0.5 hover:bg-slate-200 rounded transition-colors print:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                                            aria-label={isGenerating ? `Generating ${material}` : `Generate ${material} as printable worksheet`}
                                            title="Generate & Download"
                                          >
                                            {isGenerating ? (
                                              <Loader2 className="h-3 w-3 animate-spin text-blue-500" />
                                            ) : (
                                              <FileDown className="h-3 w-3 text-blue-500" />
                                            )}
                                          </button>
                                        )}
                                      </Badge>
                                    </div>
                                  )
                                })}
                              </div>
                              <p className="text-xs text-slate-500 mt-2 print:hidden">
                                <span aria-hidden="true">💡</span> Click <FileDown aria-hidden="true" className="h-3 w-3 inline text-blue-500" /> to generate printable materials
                              </p>
                            </div>
                          )}

                          <Separator className="print:border-gray-300" />

                          {asLessonFlow(subject.lesson_flow).length > 0 && (
                            <div>
                              <h5 className="font-semibold text-slate-900 mb-3"><span aria-hidden="true">📖</span> Lesson Flow</h5>
                              <div className="space-y-4">
                                {asLessonFlow(subject.lesson_flow).map((section, idx) => (
                                  <div key={idx} className="bg-slate-50 rounded-lg p-4 print:bg-transparent print:border print:border-gray-300">
                                    <div className="flex items-center justify-between mb-2">
                                      <h6 className="font-semibold text-slate-900">{section.section}</h6>
                                      <Badge variant="outline" className="bg-white text-slate-900 border-slate-300 print:bg-transparent print:border-gray-400">
                                        {section.duration_minutes} min
                                      </Badge>
                                    </div>
                                    {section.description && (
                                      <p className="text-slate-700 mb-2 whitespace-pre-line">{section.description}</p>
                                    )}
                                    {section.teacher_actions && (
                                      <div className="mb-2">
                                        <p className="text-sm font-semibold text-blue-800 print:text-black flex items-center gap-1.5">
                                          <UserCog aria-hidden="true" className="h-4 w-4 shrink-0" />
                                          Teacher Actions:
                                        </p>
                                        <p className="text-sm text-slate-700 whitespace-pre-line">{section.teacher_actions}</p>
                                      </div>
                                    )}
                                    {section.student_actions && (
                                      <div className="mb-2">
                                        <p className="text-sm font-semibold text-green-800 print:text-black flex items-center gap-1.5">
                                          <GraduationCap aria-hidden="true" className="h-4 w-4 shrink-0" />
                                          Student Actions:
                                        </p>
                                        <p className="text-sm text-slate-700 whitespace-pre-line">{section.student_actions}</p>
                                      </div>
                                    )}
                                    {section.management_tips && (
                                      <div className="bg-yellow-50 rounded p-2 mt-2 print:bg-transparent print:border print:border-gray-300">
                                        <p className="text-sm font-semibold text-yellow-800 print:text-black">
                                          <span aria-hidden="true">💡 </span>Management Tip:
                                        </p>
                                        <p className="text-sm text-slate-700 whitespace-pre-line">{section.management_tips}</p>
                                      </div>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {asDifferentiation(subject.differentiation) && (
                            <div className="group">
                              <div className="flex items-center justify-between mb-3">
                                <h5 className="font-semibold text-slate-900"><span aria-hidden="true">🎨</span> Differentiation</h5>
                                <div className="print:hidden">
                                  <RefineToolbar
                                    content={JSON.stringify(subject.differentiation, null, 2)}
                                    onContentUpdate={(newContent) => {
                                      const sanitized = parseDifferentiationInput(newContent)
                                      if (!sanitized) {
                                        toast({
                                          title: 'Invalid Differentiation Format',
                                          description:
                                            'Differentiation must be a JSON object with these keys: below_grade_level, on_grade_level, above_grade_level, ell_support, special_needs. Your changes were not saved.',
                                          variant: 'destructive',
                                        })
                                        return
                                      }
                                      updateSubjectSection(subject.id, 'differentiation', sanitized)
                                    }}
                                    contentType="lesson_plan"
                                    compact
                                  />
                                </div>
                              </div>
                              <div className="grid gap-3">
                                {asDifferentiation(subject.differentiation)?.below_grade_level && (
                                  <div className="bg-blue-50 rounded-lg p-3 print:bg-transparent print:border print:border-gray-300">
                                    <p className="text-sm font-semibold text-blue-900 mb-1 print:text-black">Below Grade Level:</p>
                                    <p className="text-sm text-slate-700 whitespace-pre-line">{asDifferentiation(subject.differentiation)?.below_grade_level}</p>
                                  </div>
                                )}
                                {asDifferentiation(subject.differentiation)?.on_grade_level && (
                                  <div className="bg-slate-50 rounded-lg p-3 print:bg-transparent print:border print:border-gray-300">
                                    <p className="text-sm font-semibold text-slate-900 mb-1">On Grade Level:</p>
                                    <p className="text-sm text-slate-700 whitespace-pre-line">{asDifferentiation(subject.differentiation)?.on_grade_level}</p>
                                  </div>
                                )}
                                {asDifferentiation(subject.differentiation)?.above_grade_level && (
                                  <div className="bg-purple-50 rounded-lg p-3 print:bg-transparent print:border print:border-gray-300">
                                    <p className="text-sm font-semibold text-purple-900 mb-1 print:text-black">Above Grade Level:</p>
                                    <p className="text-sm text-slate-700 whitespace-pre-line">{asDifferentiation(subject.differentiation)?.above_grade_level}</p>
                                  </div>
                                )}
                                {asDifferentiation(subject.differentiation)?.ell_support && (
                                  <div className="bg-green-50 rounded-lg p-3 print:bg-transparent print:border print:border-gray-300">
                                    <p className="text-sm font-semibold text-green-900 mb-1 print:text-black">ELL Support:</p>
                                    <p className="text-sm text-slate-700 whitespace-pre-line">{asDifferentiation(subject.differentiation)?.ell_support}</p>
                                  </div>
                                )}
                                {asDifferentiation(subject.differentiation)?.special_needs && (
                                  <div className="bg-rose-50 rounded-lg p-3 print:bg-transparent print:border print:border-gray-300">
                                    <p className="text-sm font-semibold text-rose-900 mb-1 print:text-black">Special Needs:</p>
                                    <p className="text-sm text-slate-700 whitespace-pre-line">{asDifferentiation(subject.differentiation)?.special_needs}</p>
                                  </div>
                                )}
                              </div>
                            </div>
                          )}

                          {subject.assessment && (
                            <div className="group">
                              <div className="flex items-center justify-between mb-2">
                                <h5 className="font-semibold text-slate-900"><span aria-hidden="true">✅</span> Assessment</h5>
                                <div className="print:hidden">
                                  <RefineToolbar
                                    content={subject.assessment}
                                    onContentUpdate={(newContent) => updateSubjectSection(subject.id, 'assessment', newContent)}
                                    contentType="lesson_plan"
                                    compact
                                  />
                                </div>
                              </div>
                              <p className="text-slate-700 whitespace-pre-line">{subject.assessment}</p>
                            </div>
                          )}

                          {subject.homework && (
                            <div className="group">
                              <div className="flex items-center justify-between mb-2">
                                <h5 className="font-semibold text-slate-900"><span aria-hidden="true">📝</span> Homework</h5>
                                <div className="print:hidden">
                                  <RefineToolbar
                                    content={subject.homework}
                                    onContentUpdate={(newContent) => updateSubjectSection(subject.id, 'homework', newContent)}
                                    contentType="lesson_plan"
                                    compact
                                  />
                                </div>
                              </div>
                              <p className="text-slate-700 whitespace-pre-line">{subject.homework}</p>
                            </div>
                          )}

                          {subject.notes && (
                            <div className="bg-amber-50 rounded-lg p-3 print:bg-transparent print:border print:border-gray-300 group">
                              <div className="flex items-center justify-between mb-2">
                                <h5 className="font-semibold text-amber-900 print:text-black"><span aria-hidden="true">💭</span> Teacher Notes</h5>
                                <div className="print:hidden">
                                  <RefineToolbar
                                    content={subject.notes}
                                    onContentUpdate={(newContent) => updateSubjectSection(subject.id, 'notes', newContent)}
                                    contentType="lesson_plan"
                                    compact
                                  />
                                </div>
                              </div>
                              <p className="text-slate-700 whitespace-pre-line">{subject.notes}</p>
                            </div>
                          )}
                        </CardContent>
                      )}
                    </Card>
                  ))}
                </div>

                {day.closing_routine && (
                  <div className="bg-sky-50/50 rounded-lg p-4 print:break-inside-avoid print:bg-transparent print:border print:border-gray-300">
                    <h4 className="font-semibold text-slate-900 mb-2"><span aria-hidden="true">🌙</span> Closing Routine</h4>
                    <p className="text-slate-700 whitespace-pre-line">{day.closing_routine}</p>
                  </div>
                )}
              </CardContent>
            )}
          </Card>
        ))}
      </div>

      {printSettings.showPageNumbers && (
        <div className="hidden print:block print-footer">
          <hr className="my-2" />
          <p className="text-sm text-center">Page <span className="page-number"></span></p>
        </div>
      )}

      <style jsx global>{`
        @media print {
          body {
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
          }
          
          .print\\:hidden {
            display: none !important;
          }
          
          .print\\:block {
            display: block !important;
          }
          
          .print\\:break-inside-avoid {
            break-inside: avoid;
          }
          
          .print-header {
            position: running(header);
            margin-bottom: 20px;
          }
          
          .print-footer {
            position: fixed;
            bottom: 0;
            width: 100%;
            text-align: center;
          }
          
          /*
           * Black & white print mode: normalize backgrounds and borders so a
           * B&W printer doesn't waste ink on the dashboard's coloured cards.
           * Text colour is NOT overridden — Tailwind's print:text-black
           * utilities on the coloured labels (Teacher Actions, Student
           * Actions, differentiation tiers, etc.) already ensure those print
           * as black. Body text is already dark slate which prints fine.
           */
          .print-bw,
          .print-bw * {
            background-color: white !important;
            background-image: none !important;
          }

          .print-bw [class*='border'] {
            border-color: #555 !important;
          }
          
          .print-compact {
            font-size: 0.9em;
          }
          
          .print-compact .space-y-4 > * + * {
            margin-top: 0.5rem !important;
          }
          
          .print-compact .p-4 {
            padding: 0.5rem !important;
          }
          
          .print-compact .p-3 {
            padding: 0.4rem !important;
          }
          
          .page-number::after {
            counter-increment: page;
            content: counter(page);
          }
          
          @page {
            margin: 1cm;
            size: letter;
          }
        }
      `}</style>
    </div>
  )
}