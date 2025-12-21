'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/components/ui/use-toast'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Plus,
  FileStack,
  Copy,
  Trash2,
  Globe,
  Lock,
  Search,
  Loader2,
} from 'lucide-react'

interface Template {
  id: string
  name: string
  description: string | null
  grade_level: string
  subject: string | null
  is_public: boolean
  tags: string[]
  uses_count: number
  created_at: string
  user_id: string
}

const GRADE_LEVELS = ['K', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12']
const SUBJECTS = ['Math', 'ELA', 'Science', 'Social Studies', 'Art', 'Music', 'PE', 'Other']

export function TemplatesClient({ userId, defaultGrade }: { userId: string; defaultGrade: string }) {
  const { toast } = useToast()
  const [templates, setTemplates] = useState<Template[]>([])
  const [publicTemplates, setPublicTemplates] = useState<Template[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  
  const [createDialogOpen, setCreateDialogOpen] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [templateToDelete, setTemplateToDelete] = useState<string | null>(null)
  
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [gradeLevel, setGradeLevel] = useState(defaultGrade)
  const [subject, setSubject] = useState('')
  const [isPublic, setIsPublic] = useState(false)
  const [tags, setTags] = useState('')
  const [templateContent, setTemplateContent] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    loadTemplates()
  }, [])

  const loadTemplates = async () => {
    try {
      const [myRes, publicRes] = await Promise.all([
        fetch('/api/templates'),
        fetch('/api/templates?public=true'),
      ])

      const myTemplates = await myRes.json()
      const allPublic = await publicRes.json()

      setTemplates(Array.isArray(myTemplates) ? myTemplates : [])
      setPublicTemplates(
        Array.isArray(allPublic) 
          ? allPublic.filter((t: Template) => t.user_id !== userId) 
          : []
      )
    } catch (error) {
      console.error('Failed to load templates:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = async () => {
    if (!name || !gradeLevel || !templateContent) {
      toast({
        title: 'Missing Information',
        description: 'Please fill in name, grade level, and template content',
        variant: 'destructive',
      })
      return
    }

    setSaving(true)
    try {
      const response = await fetch('/api/templates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          description,
          grade_level: gradeLevel,
          subject,
          is_public: isPublic,
          tags: tags.split(',').map(t => t.trim()).filter(Boolean),
          template_data: { content: templateContent },
        }),
      })

      if (!response.ok) throw new Error('Failed to create template')

      toast({ title: 'Template Created', description: 'Your template has been saved' })
      setCreateDialogOpen(false)
      resetForm()
      loadTemplates()
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to create template', variant: 'destructive' })
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!templateToDelete) return

    try {
      const response = await fetch(`/api/templates/${templateToDelete}`, { method: 'DELETE' })
      if (!response.ok) throw new Error('Failed to delete template')

      toast({ title: 'Template Deleted', description: 'The template has been removed' })
      setDeleteDialogOpen(false)
      setTemplateToDelete(null)
      loadTemplates()
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to delete template', variant: 'destructive' })
    }
  }

  const handleUseTemplate = async (template: Template) => {
    toast({ 
      title: 'Template Copied', 
      description: 'Template content copied to clipboard. Paste it in the lesson planner.' 
    })
    
    try {
      const response = await fetch(`/api/templates/${template.id}`)
      const fullTemplate = await response.json()
      navigator.clipboard.writeText(fullTemplate.template_data?.content || '')
    } catch (error) {
      console.error('Failed to copy template:', error)
    }
  }

  const resetForm = () => {
    setName('')
    setDescription('')
    setGradeLevel(defaultGrade)
    setSubject('')
    setIsPublic(false)
    setTags('')
    setTemplateContent('')
  }

  const filteredTemplates = templates.filter(t =>
    t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.subject?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
  )

  const filteredPublic = publicTemplates.filter(t =>
    t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.subject?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
  )

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-orange-500" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            placeholder="Search templates..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 bg-white/60 border-orange-300/50"
          />
        </div>

        <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white">
              <Plus className="h-4 w-4 mr-2" />
              Create Template
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create Lesson Template</DialogTitle>
              <DialogDescription>
                Save a reusable lesson structure
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Template Name *</Label>
                  <Input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., 5E Science Lesson"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Grade Level *</Label>
                  <Select value={gradeLevel} onValueChange={setGradeLevel}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select grade" />
                    </SelectTrigger>
                    <SelectContent>
                      {GRADE_LEVELS.map(g => (
                        <SelectItem key={g} value={g}>Grade {g}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Subject</Label>
                  <Select value={subject} onValueChange={setSubject}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select subject" />
                    </SelectTrigger>
                    <SelectContent>
                      {SUBJECTS.map(s => (
                        <SelectItem key={s} value={s}>{s}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Tags (comma separated)</Label>
                  <Input
                    value={tags}
                    onChange={(e) => setTags(e.target.value)}
                    placeholder="e.g., inquiry, hands-on, STEM"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Brief description of this template"
                  rows={2}
                />
              </div>

              <div className="space-y-2">
                <Label>Template Content *</Label>
                <Textarea
                  value={templateContent}
                  onChange={(e) => setTemplateContent(e.target.value)}
                  placeholder="Paste your lesson plan structure here..."
                  rows={10}
                  className="font-mono text-sm"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="isPublic"
                  checked={isPublic}
                  onChange={(e) => setIsPublic(e.target.checked)}
                  className="rounded"
                />
                <Label htmlFor="isPublic" className="cursor-pointer">
                  Share publicly with other teachers
                </Label>
              </div>

              <Button onClick={handleCreate} className="w-full" disabled={saving}>
                {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Create Template
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue="my-templates">
        <TabsList>
          <TabsTrigger value="my-templates">
            <FileStack className="h-4 w-4 mr-2" />
            My Templates ({filteredTemplates.length})
          </TabsTrigger>
          <TabsTrigger value="community">
            <Globe className="h-4 w-4 mr-2" />
            Community ({filteredPublic.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="my-templates" className="mt-6">
          {filteredTemplates.length === 0 ? (
            <Card className="bg-white/60 backdrop-blur-sm border-slate-200">
              <CardContent className="py-12 text-center">
                <FileStack className="h-12 w-12 text-slate-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-slate-900 mb-2">No Templates Yet</h3>
                <p className="text-slate-600 mb-4">
                  Save your best lesson structures as reusable templates
                </p>
                <Button onClick={() => setCreateDialogOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Your First Template
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredTemplates.map(template => (
                <TemplateCard
                  key={template.id}
                  template={template}
                  isOwner={true}
                  onUse={handleUseTemplate}
                  onDelete={(id) => {
                    setTemplateToDelete(id)
                    setDeleteDialogOpen(true)
                  }}
                />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="community" className="mt-6">
          {filteredPublic.length === 0 ? (
            <Card className="bg-white/60 backdrop-blur-sm border-slate-200">
              <CardContent className="py-12 text-center">
                <Globe className="h-12 w-12 text-slate-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-slate-900 mb-2">No Community Templates</h3>
                <p className="text-slate-600">
                  Be the first to share a template with the community!
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredPublic.map(template => (
                <TemplateCard
                  key={template.id}
                  template={template}
                  isOwner={false}
                  onUse={handleUseTemplate}
                  onDelete={() => {}}
                />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Template?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. The template will be permanently removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

function TemplateCard({
  template,
  isOwner,
  onUse,
  onDelete,
}: {
  template: Template
  isOwner: boolean
  onUse: (template: Template) => void
  onDelete: (id: string) => void
}) {
  return (
    <Card className="bg-white/60 backdrop-blur-sm border-slate-200 hover:shadow-lg transition-all">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <Badge variant="outline" className="text-xs">
                Grade {template.grade_level}
              </Badge>
              {template.subject && (
                <Badge variant="outline" className="text-xs">
                  {template.subject}
                </Badge>
              )}
              {template.is_public ? (
                <Globe className="h-3 w-3 text-green-600" />
              ) : (
                <Lock className="h-3 w-3 text-slate-400" />
              )}
            </div>
            <CardTitle className="text-lg text-slate-900">{template.name}</CardTitle>
          </div>
        </div>
        {template.description && (
          <CardDescription className="text-slate-600 line-clamp-2">
            {template.description}
          </CardDescription>
        )}
      </CardHeader>
      <CardContent className="space-y-3">
        {template.tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {template.tags.slice(0, 3).map(tag => (
              <Badge key={tag} variant="secondary" className="text-xs">
                {tag}
              </Badge>
            ))}
            {template.tags.length > 3 && (
              <Badge variant="secondary" className="text-xs">
                +{template.tags.length - 3}
              </Badge>
            )}
          </div>
        )}

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            onClick={() => onUse(template)}
            className="flex-1 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white"
          >
            <Copy className="h-4 w-4 mr-1" />
            Use Template
          </Button>
          {isOwner && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => onDelete(template.id)}
              className="text-red-600 hover:bg-red-50"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          )}
        </div>

        <p className="text-xs text-slate-500 text-center">
          Used {template.uses_count} times
        </p>
      </CardContent>
    </Card>
  )
}