'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/components/ui/use-toast'
import { 
  Upload, 
  FileText, 
  Trash2, 
  File, 
  FileType,
  Calendar,
  RefreshCw,
  FolderOpen,
  CheckCircle2,
  AlertCircle,
  BookOpen
} from 'lucide-react'

interface CurriculumDocument {
  id: string
  file_name: string
  file_url: string
  file_type: string
  file_size: number
  grade_level: string | null
  subject: string | null
  document_type: string
  description: string | null
  uploaded_at: string
}

const DOCUMENT_TYPES = [
  { value: 'pacing_guide', label: 'Pacing Guide' },
  { value: 'scope_sequence', label: 'Scope & Sequence' },
  { value: 'curriculum_map', label: 'Curriculum Map' },
  { value: 'standards_doc', label: 'Standards Document' },
  { value: 'unit_plan', label: 'Unit Plan' },
  { value: 'district_guide', label: 'District Guide' },
  { value: 'other', label: 'Other' },
]

const GRADE_LEVELS = [
  { value: 'K', label: 'Kindergarten' },
  { value: '1', label: '1st Grade' },
  { value: '2', label: '2nd Grade' },
  { value: '3', label: '3rd Grade' },
  { value: '4', label: '4th Grade' },
  { value: '5', label: '5th Grade' },
  { value: '6', label: '6th Grade' },
  { value: 'multi', label: 'Multiple Grades' },
]

const SUBJECTS = [
  { value: 'math', label: 'Math' },
  { value: 'reading', label: 'Reading/ELA' },
  { value: 'writing', label: 'Writing' },
  { value: 'science', label: 'Science' },
  { value: 'social_studies', label: 'Social Studies' },
  { value: 'all', label: 'All Subjects' },
]

export function MyCurriculum() {
  const [documents, setDocuments] = useState<CurriculumDocument[]>([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [showUploadForm, setShowUploadForm] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [gradeLevel, setGradeLevel] = useState('all')
  const [subject, setSubject] = useState('all')
  const [documentType, setDocumentType] = useState('pacing_guide')
  const [description, setDescription] = useState('')
  const [deleting, setDeleting] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { toast } = useToast()

  // Load documents
  const loadDocuments = useCallback(async () => {
    try {
      const response = await fetch('/api/documents/curriculum')
      const data = await response.json()
      setDocuments(data.documents || [])
    } catch (error) {
      console.error('Error loading documents:', error)
      toast({
        title: 'Error',
        description: 'Failed to load documents',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }, [toast])

  useEffect(() => {
    loadDocuments()
  }, [loadDocuments])

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      // Validate file type
      const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain']
      if (!allowedTypes.includes(file.type)) {
        toast({
          title: 'Invalid File Type',
          description: 'Please upload PDF, DOC, DOCX, or TXT files only',
          variant: 'destructive',
        })
        return
      }

      // Validate file size (10MB)
      if (file.size > 10 * 1024 * 1024) {
        toast({
          title: 'File Too Large',
          description: 'Maximum file size is 10MB',
          variant: 'destructive',
        })
        return
      }

      setSelectedFile(file)
      setShowUploadForm(true)
    }
  }

  const handleUpload = async () => {
    if (!selectedFile) return

    setUploading(true)

    try {
      const formData = new FormData()
      formData.append('file', selectedFile)
      formData.append('grade_level', gradeLevel !== 'all' ? gradeLevel : '')
      formData.append('subject', subject !== 'all' ? subject : '')
      formData.append('document_type', documentType)
      formData.append('description', description)

      const response = await fetch('/api/documents/curriculum', {
        method: 'POST',
        body: formData,
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Upload failed')
      }

      toast({
        title: 'Upload Successful!',
        description: 'Your document has been uploaded',
      })

      // Reset form
      setSelectedFile(null)
      setShowUploadForm(false)
      setGradeLevel('all')
      setSubject('all')
      setDocumentType('pacing_guide')
      setDescription('')
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }

      // Reload documents
      loadDocuments()

    } catch (error) {
      console.error('Upload error:', error)
      toast({
        title: 'Upload Failed',
        description: error instanceof Error ? error.message : 'Failed to upload document',
        variant: 'destructive',
      })
    } finally {
      setUploading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this document?')) return

    setDeleting(id)

    try {
      const response = await fetch(`/api/documents/curriculum?id=${id}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        throw new Error('Delete failed')
      }

      toast({
        title: 'Deleted',
        description: 'Document removed successfully',
      })

      loadDocuments()

    } catch (error) {
      console.error('Delete error:', error)
      toast({
        title: 'Delete Failed',
        description: 'Failed to delete document',
        variant: 'destructive',
      })
    } finally {
      setDeleting(null)
    }
  }

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
  }

  const getFileIcon = (type: string) => {
    if (type.includes('pdf')) return <FileType className="h-8 w-8 text-red-500" />
    if (type.includes('word') || type.includes('document')) return <FileText className="h-8 w-8 text-blue-500" />
    return <File className="h-8 w-8 text-slate-500" />
  }

  return (
    <div className="space-y-6">
      {/* Upload Section */}
      <Card className="bg-white/60 backdrop-blur-sm border-slate-200">
        <CardHeader>
          <CardTitle className="text-slate-900 flex items-center gap-2">
            <Upload className="h-5 w-5 text-orange-500" />
            Upload Curriculum Documents
          </CardTitle>
          <CardDescription className="text-slate-600">
            Upload your district&apos;s pacing guides and curriculum documents to personalize your lesson plans
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!showUploadForm ? (
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-slate-300 rounded-lg p-8 text-center cursor-pointer hover:border-orange-400 hover:bg-orange-50/50 transition-colors"
            >
              <Upload className="h-12 w-12 mx-auto mb-4 text-slate-400" />
              <p className="text-slate-700 font-medium">Click to upload or drag and drop</p>
              <p className="text-sm text-slate-500 mt-1">PDF, DOC, DOCX, or TXT (max 10MB)</p>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.doc,.docx,.txt"
                onChange={handleFileSelect}
                className="hidden"
              />
            </div>
          ) : (
            <div className="space-y-4">
              {/* Selected File */}
              <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                {selectedFile && getFileIcon(selectedFile.type)}
                <div className="flex-1">
                  <p className="font-medium text-slate-900">{selectedFile?.name}</p>
                  <p className="text-sm text-slate-500">{selectedFile && formatFileSize(selectedFile.size)}</p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setSelectedFile(null)
                    setShowUploadForm(false)
                    if (fileInputRef.current) fileInputRef.current.value = ''
                  }}
                >
                  Cancel
                </Button>
              </div>

              {/* Document Details Form */}
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-slate-700">Document Type</Label>
                  <Select value={documentType} onValueChange={setDocumentType}>
                    <SelectTrigger aria-label="Filter" className="bg-white border-slate-200 text-slate-900">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {DOCUMENT_TYPES.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="text-slate-700">Grade Level</Label>
                  <Select value={gradeLevel} onValueChange={setGradeLevel}>
                    <SelectTrigger aria-label="Filter" className="bg-white border-slate-200 text-slate-900">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Not Specified</SelectItem>
                      {GRADE_LEVELS.map((grade) => (
                        <SelectItem key={grade.value} value={grade.value}>
                          {grade.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-slate-700">Subject</Label>
                <Select value={subject} onValueChange={setSubject}>
                  <SelectTrigger aria-label="Filter" className="bg-white border-slate-200 text-slate-900">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Not Specified</SelectItem>
                    {SUBJECTS.map((subj) => (
                      <SelectItem key={subj.value} value={subj.value}>
                        {subj.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-slate-700">Description (optional)</Label>
                <Textarea
                  placeholder="e.g., Q1 Math pacing guide for 3rd grade, updated August 2024"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={2}
                  className="bg-white border-slate-200 text-slate-900"
                />
              </div>

              <Button
                onClick={handleUpload}
                disabled={uploading}
                className="w-full bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white"
              >
                {uploading ? (
                  <>
                    <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="mr-2 h-4 w-4" />
                    Upload Document
                  </>
                )}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Documents List */}
      <Card className="bg-white/60 backdrop-blur-sm border-slate-200">
        <CardHeader>
          <CardTitle className="text-slate-900 flex items-center gap-2">
            <FolderOpen className="h-5 w-5 text-orange-500" />
            My Documents
          </CardTitle>
          <CardDescription className="text-slate-600">
            {documents.length} document{documents.length !== 1 ? 's' : ''} uploaded
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-8">
              <RefreshCw className="h-8 w-8 animate-spin text-slate-400" />
            </div>
          ) : documents.length === 0 ? (
            <div className="text-center py-8">
              <BookOpen className="h-12 w-12 mx-auto mb-4 text-slate-300" />
              <p className="text-slate-600 font-medium">No documents yet</p>
              <p className="text-sm text-slate-500">Upload your district&apos;s curriculum documents to get started</p>
            </div>
          ) : (
            <div className="space-y-3">
              {documents.map((doc) => (
                <div
                  key={doc.id}
                  className="flex items-center gap-4 p-4 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors"
                >
                  {getFileIcon(doc.file_type)}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-slate-900 truncate">{doc.file_name}</p>
                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                      <Badge variant="outline" className="text-xs">
                        {DOCUMENT_TYPES.find(t => t.value === doc.document_type)?.label || doc.document_type}
                      </Badge>
                      {doc.grade_level && (
                        <Badge variant="secondary" className="text-xs">
                          Grade {doc.grade_level}
                        </Badge>
                      )}
                      {doc.subject && (
                        <Badge variant="secondary" className="text-xs">
                          {SUBJECTS.find(s => s.value === doc.subject)?.label || doc.subject}
                        </Badge>
                      )}
                      <span className="text-xs text-slate-500">
                        {formatFileSize(doc.file_size)}
                      </span>
                    </div>
                    {doc.description && (
                      <p className="text-sm text-slate-600 mt-1 truncate">{doc.description}</p>
                    )}
                    <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {new Date(doc.uploaded_at).toLocaleDateString()}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(doc.id)}
                    disabled={deleting === doc.id}
                    className="text-slate-400 hover:text-red-500 hover:bg-red-50"
                  >
                    {deleting === doc.id ? (
                      <RefreshCw className="h-4 w-4 animate-spin" />
                    ) : (
                      <Trash2 className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* How It Works */}
      <Card className="bg-gradient-to-r from-orange-50 to-rose-50 border-orange-200">
        <CardHeader>
          <CardTitle className="text-slate-900 text-lg">How Curriculum Documents Work</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-start gap-3">
            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-orange-100 text-orange-600 font-semibold text-sm shrink-0">
              1
            </div>
            <div>
              <p className="font-medium text-slate-900">Upload your district materials</p>
              <p className="text-sm text-slate-600">PDFs of pacing guides, scope & sequence, or curriculum documents</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-orange-100 text-orange-600 font-semibold text-sm shrink-0">
              2
            </div>
            <div>
              <p className="font-medium text-slate-900">AI reads and understands</p>
              <p className="text-sm text-slate-600">Text is extracted and analyzed for pacing, standards, and objectives</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-orange-100 text-orange-600 font-semibold text-sm shrink-0">
              3
            </div>
            <div>
              <p className="font-medium text-slate-900">Lesson plans align automatically</p>
              <p className="text-sm text-slate-600">Generated plans follow your district&apos;s pacing and requirements</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
