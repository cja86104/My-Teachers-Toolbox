'use client'

import { useState, useEffect, useRef } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/components/ui/use-toast'
import { readSSEStream } from '@/lib/ai/stream-client'
import {
  DocumentExporter,
  type DocumentSection,
  type GeneratedDocument,
} from '@/lib/export/document-exporter'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { 
  FileText, 
  Sparkles, 
  RefreshCw, 
  Download, 
  Printer,
  CheckSquare,
  Table,
  FormInput,
  List,
  ClipboardList,
  Gift,
  BarChart3,
  FileCheck,
  Folder
} from 'lucide-react'

interface DocumentCategory {
  name: string
  examples: string[]
}


const GRADE_LEVELS = [
  { value: 'K', label: 'Kindergarten' },
  { value: '1', label: '1st Grade' },
  { value: '2', label: '2nd Grade' },
  { value: '3', label: '3rd Grade' },
  { value: '4', label: '4th Grade' },
  { value: '5', label: '5th Grade' },
  { value: '6', label: '6th Grade' },
]

const CATEGORY_ICONS: Record<string, any> = {
  administrative: ClipboardList,
  printables: FileText,
  student_forms: FormInput,
  organizers: Table,
  permissions: FileCheck,
  checklists: CheckSquare,
  rewards: Gift,
  data_tracking: BarChart3,
}

export function DocumentGenerator() {
  const [categories, setCategories] = useState<Record<string, DocumentCategory>>({})
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [documentType, setDocumentType] = useState('')
  const [gradeLevel, setGradeLevel] = useState('all')
  const [subject, setSubject] = useState('')
  const [schoolName, setSchoolName] = useState('')
  const [teacherName, setTeacherName] = useState('')
  const [specificDetails, setSpecificDetails] = useState('')
  const [loading, setLoading] = useState(false)
  const [loadingCategories, setLoadingCategories] = useState(true)
  const [generatedDoc, setGeneratedDoc] = useState<GeneratedDocument | null>(null)
  const printRef = useRef<HTMLDivElement>(null)
  const [driveSaving, setDriveSaving] = useState(false)
  const [driveLink, setDriveLink] = useState<{ url: string; name: string } | null>(null)
  const { toast } = useToast()

  // Load categories
  useEffect(() => {
    async function loadCategories() {
      try {
        const response = await fetch('/api/documents/generate')
        const data = await response.json()
        setCategories(data.categories || {})
      } catch (error) {
        console.error('Error loading categories:', error)
      } finally {
        setLoadingCategories(false)
      }
    }
    loadCategories()
  }, [])

  const handleGenerate = async () => {
    if (!documentType.trim()) {
      toast({
        title: 'Document Type Required',
        description: 'Please enter what type of document you need',
        variant: 'destructive',
      })
      return
    }

    setLoading(true)
    setGeneratedDoc(null)

    try {
      const response = await fetch('/api/documents/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          document_type: documentType,
          // Only when a real category is selected — 'all' is the browse
          // default and tells the server nothing. The server falls back to
          // matching document_type when this is absent.
          category: selectedCategory !== 'all' ? selectedCategory : undefined,
          grade_level: gradeLevel !== 'all' ? gradeLevel : undefined,
          subject: subject || undefined,
          school_name: schoolName || undefined,
          teacher_name: teacherName || undefined,
          specific_details: specificDetails || undefined,
        }),
      })

      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        throw new Error(data.error || 'Failed to generate document')
      }

      const text = await readSSEStream(response)
      const data = JSON.parse(text) as GeneratedDocument

      setGeneratedDoc(data)
      toast({
        title: 'Document Created!',
        description: `Your ${data.title} is ready`,
      })
    } catch (error) {
      console.error('Error generating document:', error)
      toast({
        title: 'Generation Error',
        description: error instanceof Error ? error.message : 'Failed to generate document',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  const handlePrint = () => {
    if (printRef.current) {
      const printContent = printRef.current.innerHTML
      const printWindow = window.open('', '_blank')
      if (printWindow) {
        printWindow.document.write(`
          <!DOCTYPE html>
          <html>
          <head>
            <title>${generatedDoc?.title || 'Document'}</title>
            <style>
              body { font-family: Arial, sans-serif; padding: 20px; max-width: 800px; margin: 0 auto; }
              h1 { font-size: 24px; margin-bottom: 10px; }
              h2 { font-size: 18px; margin-top: 20px; margin-bottom: 10px; border-bottom: 1px solid #ccc; padding-bottom: 5px; }
              p { margin: 8px 0; line-height: 1.5; }
              table { width: 100%; border-collapse: collapse; margin: 10px 0; }
              th, td { border: 1px solid #333; padding: 8px; text-align: left; }
              th { background: #f0f0f0; }
              .form-field { margin: 10px 0; }
              .form-field label { display: block; font-weight: bold; margin-bottom: 4px; }
              .form-field .line { border-bottom: 1px solid #333; height: 24px; }
              .checklist-item { margin: 8px 0; display: flex; align-items: center; gap: 10px; }
              .checkbox { width: 16px; height: 16px; border: 1px solid #333; display: inline-block; }
              .header { text-align: center; margin-bottom: 20px; }
              .footer { margin-top: 30px; padding-top: 10px; border-top: 1px solid #ccc; font-size: 12px; color: #666; }
              @media print { body { padding: 0; } }
            </style>
          </head>
          <body>${printContent}</body>
          </html>
        `)
        printWindow.document.close()
        printWindow.print()
      }
    }
  }

  /**
   * Download the generated document in a real, usable format.
   *
   * This used to serialise printRef.innerHTML into a .html file, which is not
   * a format a teacher can open in Word or hand to Google Docs. Exports are now
   * built from the structured document (lib/export/document-exporter.ts), so a
   * table in the preview becomes a real table in Word and a ruled grid in the
   * PDF rather than scraped markup.
   */
  const handleDownload = async (format: 'pdf' | 'docx' | 'html') => {
    if (!generatedDoc) return

    try {
      const exporter = new DocumentExporter(generatedDoc)

      const { blob, extension, label } =
        format === 'pdf'
          ? { blob: exporter.toPDF(), extension: 'pdf', label: 'PDF' }
          : format === 'docx'
            ? { blob: await exporter.toDOCX(), extension: 'docx', label: 'Word document' }
            : {
                blob: new Blob([exporter.toHTML()], { type: 'text/html' }),
                extension: 'html',
                label: 'web page',
              }

      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${exporter.fileName}.${extension}`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)

      toast({
        title: 'Downloaded',
        description: `Saved as a ${label}.`,
      })
    } catch (error) {
      console.error('Document export failed:', error)
      toast({
        title: 'Download failed',
        description:
          error instanceof Error ? error.message : 'Could not build the file. Please try again.',
        variant: 'destructive',
      })
    }
  }

  /**
   * Save the generated document into the teacher's own Google Drive.
   *
   * The document JSON is posted and the .docx is built server-side, so the
   * browser never hands raw bytes to a third party under her credentials.
   *
   * A 409 means the account has no live Drive connection — either never
   * connected, or the teacher revoked us from her Google account page. Both are
   * fixed the same way, so both send her to the consent screen rather than
   * showing an error she cannot act on.
   */
  const handleSaveToDrive = async () => {
    if (!generatedDoc) return

    setDriveSaving(true)
    setDriveLink(null)

    try {
      const response = await fetch('/api/google/drive/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ document: generatedDoc }),
      })

      const data = await response.json()

      if (
        response.status === 409 &&
        (data.code === 'not_connected' || data.code === 'reauth_required')
      ) {
        toast({
          title:
            data.code === 'not_connected'
              ? 'Connect Google Drive'
              : 'Reconnect Google Drive',
          description: 'Taking you to Google to approve access.',
        })
        window.location.href = '/api/google/connect'
        return
      }

      if (!response.ok) {
        throw new Error(data.error || 'Could not save to Google Drive.')
      }

      // The link is rendered rather than opened automatically: window.open
      // after an await is treated as an unrequested popup and gets blocked.
      setDriveLink({ url: data.webViewLink, name: data.name })
      toast({
        title: 'Saved to Google Drive',
        description: `${data.name} is in your Drive.`,
      })
    } catch (error) {
      toast({
        title: 'Could not save to Drive',
        description:
          error instanceof Error ? error.message : 'Please try again.',
        variant: 'destructive',
      })
    } finally {
      setDriveSaving(false)
    }
  }

  const renderSection = (section: DocumentSection, index: number) => {
    switch (section.type) {
      case 'table':
        const tableData = section.content
        return (
          <div key={index} className="my-4">
            {section.section_title && <h2 className="font-semibold text-lg mb-2">{section.section_title}</h2>}
            <table className="w-full border-collapse">
              <thead>
                <tr>
                  {tableData.headers?.map((header: string, i: number) => (
                    <th key={i} className="border border-slate-300 bg-slate-100 p-2 text-left text-slate-900">{header}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {tableData.rows?.map((row: string[], rowIndex: number) => (
                  <tr key={rowIndex}>
                    {row.map((cell: string, cellIndex: number) => (
                      <td key={cellIndex} className="border border-slate-300 p-2 text-slate-700">{cell}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )

      case 'form_fields':
        return (
          <div key={index} className="my-4">
            {section.section_title && <h2 className="font-semibold text-lg mb-2">{section.section_title}</h2>}
            <div className="grid gap-3">
              {section.content?.map((field, i) => (
                <div key={i} className={`form-field ${field.width === 'half' ? 'w-1/2' : field.width === 'third' ? 'w-1/3' : 'w-full'}`}>
                  <label className="block font-medium text-slate-700 mb-1">{field.label}</label>
                  <div className="border-b border-slate-400 h-6"></div>
                </div>
              ))}
            </div>
          </div>
        )

      case 'checklist':
        return (
          <div key={index} className="my-4">
            {section.section_title && <h2 className="font-semibold text-lg mb-2">{section.section_title}</h2>}
            <div className="space-y-2">
              {section.content?.map((item, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-4 h-4 border border-slate-400 rounded-sm shrink-0"></div>
                  <span className="text-slate-700">{item.item}</span>
                </div>
              ))}
            </div>
          </div>
        )

      default:
        return (
          <div key={index} className="my-4">
            {section.section_title && <h2 className="font-semibold text-lg mb-2">{section.section_title}</h2>}
            <p className="text-slate-700 whitespace-pre-wrap">{section.content}</p>
          </div>
        )
    }
  }

  const filteredExamples = selectedCategory !== 'all' && categories[selectedCategory]
    ? categories[selectedCategory].examples
    : Object.values(categories).flatMap(cat => cat.examples).slice(0, 16)

  return (
    <div className="space-y-6">
      {/* Generator Form */}
      <Card className="bg-white/60 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="text-slate-900 flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-blue-500" />
            Document Generator
          </CardTitle>
          <CardDescription className="text-slate-600">
            Create professional classroom forms, trackers, and printables instantly
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Category Selection */}
          <div className="space-y-2">
            <Label className="text-slate-700">Category (optional)</Label>
            <Select value={selectedCategory} onValueChange={setSelectedCategory} disabled={loadingCategories}>
              <SelectTrigger aria-label="Selection" className="bg-white border-slate-200 text-slate-900">
                <SelectValue placeholder="All categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {Object.entries(categories).map(([key, cat]) => {
                  const Icon = CATEGORY_ICONS[key] || Folder
                  return (
                    <SelectItem key={key} value={key}>
                      <span className="flex items-center gap-2">
                        {cat.name}
                      </span>
                    </SelectItem>
                  )
                })}
              </SelectContent>
            </Select>
          </div>

          {/* Quick Examples */}
          <div className="space-y-2">
            <Label className="text-slate-700">Quick Examples (click to use)</Label>
            <div className="flex flex-wrap gap-2">
              {filteredExamples.map((example, i) => (
                <Badge
                  key={i}
                  variant="outline"
                  className="cursor-pointer hover:bg-blue-50 hover:border-blue-300 transition-colors"
                  onClick={() => setDocumentType(example)}
                >
                  {example}
                </Badge>
              ))}
            </div>
          </div>

          {/* Document Type */}
          <div className="space-y-2">
            <Label className="text-slate-700 font-medium">
              What document do you need? <span className="text-red-500">*</span>
            </Label>
            <Input
              placeholder="e.g., Behavior contract, Seating chart, Reading log, Permission slip..."
              value={documentType}
              onChange={(e) => setDocumentType(e.target.value)}
              className="bg-white border-slate-200 text-slate-900"
            />
          </div>

          {/* Grade and Subject Row */}
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-slate-700">Grade Level</Label>
              <Select value={gradeLevel} onValueChange={setGradeLevel}>
                <SelectTrigger aria-label="Grade Level" className="bg-white border-slate-200 text-slate-900">
<SelectValue placeholder="Select grade" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Grades / General</SelectItem>
                  {GRADE_LEVELS.map((grade) => (
                    <SelectItem key={grade.value} value={grade.value}>
                      {grade.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-slate-700">Subject (optional)</Label>
              <Input
                placeholder="e.g., Math, Reading, Science"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="bg-white border-slate-200 text-slate-900"
              />
            </div>
          </div>

          {/* School/Teacher Names */}
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-slate-700">School Name (optional)</Label>
              <Input
                placeholder="e.g., Lincoln Elementary"
                value={schoolName}
                onChange={(e) => setSchoolName(e.target.value)}
                className="bg-white border-slate-200 text-slate-900"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-slate-700">Teacher Name (optional)</Label>
              <Input
                placeholder="e.g., Mrs. Johnson"
                value={teacherName}
                onChange={(e) => setTeacherName(e.target.value)}
                className="bg-white border-slate-200 text-slate-900"
              />
            </div>
          </div>

          {/* Specific Details */}
          <div className="space-y-2">
            <Label className="text-slate-700">Additional Details (optional)</Label>
            <Textarea
              placeholder="Any specific requirements? e.g., 'Include 20 rows', 'Add a signature line for parents', 'Make it colorful for young students'..."
              value={specificDetails}
              onChange={(e) => setSpecificDetails(e.target.value)}
              rows={2}
              className="bg-white border-slate-200 text-slate-900"
            />
          </div>

          <Button
            onClick={handleGenerate}
            disabled={loading || !documentType.trim()}
            className="w-full bg-gradient-to-r from-blue-500 to-sky-500 hover:from-blue-600 hover:to-sky-600 text-white"
          >
            {loading ? (
              <>
                <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                Creating Document...
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-4 w-4" />
                Generate Document
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Generated Document Preview */}
      {generatedDoc && (
        <Card className="bg-white">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-slate-900">{generatedDoc.title}</CardTitle>
                <CardDescription className="text-slate-600">{generatedDoc.description}</CardDescription>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={handlePrint}>
                  <Printer className="h-4 w-4 mr-2" />
                  Print
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm">
                      <Download className="h-4 w-4 mr-2" />
                      Download
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => handleDownload('pdf')}>
                      PDF (.pdf)
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleDownload('docx')}>
                      Word / Google Docs (.docx)
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleDownload('html')}>
                      Web page (.html)
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={handleSaveToDrive}
                      disabled={driveSaving}
                    >
                      {driveSaving ? 'Saving to Drive…' : 'Save to Google Drive'}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {/* Rendered rather than auto-opened: a window.open after an await
                is treated as an unrequested popup and blocked by default. */}
            {driveLink && (
              <div className="mb-4 flex flex-wrap items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-3">
                <span className="text-sm text-green-900">
                  Saved to your Google Drive as <strong>{driveLink.name}</strong>.
                </span>
                <a
                  href={driveLink.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-semibold text-green-800 underline hover:text-green-900"
                >
                  Open in Google Docs
                </a>
              </div>
            )}

            {/* Print Instructions */}
            {generatedDoc.print_instructions && (
              <div className="mb-4 p-3 bg-amber-50 rounded-lg border border-amber-200">
                <p className="text-sm text-amber-800">
                  <strong>Print Tip:</strong> {generatedDoc.print_instructions}
                </p>
              </div>
            )}

            {/* Document Preview */}
            <div 
              ref={printRef}
              className="border border-slate-200 rounded-lg p-6 bg-white min-h-[400px]"
            >
              {/* Header */}
              <div className="header text-center mb-6">
                <h1 className="text-2xl font-bold text-slate-900">{generatedDoc.title}</h1>
                {generatedDoc.content.header && (
                  <p className="text-slate-600 mt-1">{generatedDoc.content.header}</p>
                )}
              </div>

              {/* Sections */}
              {generatedDoc.content.sections.map((section, index) => renderSection(section, index))}

              {/* Footer */}
              {generatedDoc.content.footer && (
                <div className="footer mt-8 pt-4 border-t border-slate-200">
                  <p className="text-sm text-slate-500">{generatedDoc.content.footer}</p>
                </div>
              )}
            </div>

            {/* Usage Tips */}
            {generatedDoc.usage_tips && generatedDoc.usage_tips.length > 0 && (
              <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                <p className="text-sm font-medium text-blue-800 mb-2">Usage Tips:</p>
                <ul className="text-sm text-blue-700 space-y-1">
                  {generatedDoc.usage_tips.map((tip, i) => (
                    <li key={i}>• {tip}</li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Helpful Note */}
      {!generatedDoc && !loading && (
        <Card className="bg-gradient-to-r from-blue-50 to-sky-50">
          <CardContent className="py-4">
            <p className="text-sm text-slate-700">
              <strong>Tip:</strong> Need lesson plans, parent emails, or sub plans? Those have dedicated sections in the sidebar with more powerful features!
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
