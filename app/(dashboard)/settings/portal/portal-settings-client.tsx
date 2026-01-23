'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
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
  Users,
  Trash2,
  Copy,
  ExternalLink,
  Loader2,
  FileText,
  Calendar,
  ClipboardList,
  Megaphone,
  Settings,
  Pin,
  Eye,
} from 'lucide-react'

interface PortalPost {
  id: string
  post_type: 'newsletter' | 'homework' | 'event' | 'announcement'
  title: string
  content: string
  event_date: string | null
  due_date: string | null
  is_pinned: boolean
  is_published: boolean
  created_at: string
}

interface ClassPortal {
  id: string
  name: string
  grade_level: string
  access_code: string
  is_active: boolean
  welcome_message: string | null
  show_newsletters: boolean
  show_homework: boolean
  show_events: boolean
  theme_color: string
  created_at: string
  portal_posts?: { count: number }[]
}

const GRADE_LEVELS = ['K', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12']
const POST_TYPES = [
  { value: 'announcement', label: 'Announcement', icon: Megaphone },
  { value: 'newsletter', label: 'Newsletter', icon: FileText },
  { value: 'homework', label: 'Homework', icon: ClipboardList },
  { value: 'event', label: 'Event', icon: Calendar },
]
const THEME_COLORS = ['#f97316', '#3b82f6', '#10b981', '#8b5cf6', '#ec4899', '#06b6d4']

export function PortalSettingsClient({
  userId,
  defaultGrade,
  teacherName,
}: {
  userId: string
  defaultGrade: string
  teacherName: string
}) {
  const { toast } = useToast()
  const [portals, setPortals] = useState<ClassPortal[]>([])
  const [selectedPortal, setSelectedPortal] = useState<ClassPortal | null>(null)
  const [posts, setPosts] = useState<PortalPost[]>([])
  const [loading, setLoading] = useState(true)

  const [createDialogOpen, setCreateDialogOpen] = useState(false)
  const [postDialogOpen, setPostDialogOpen] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [portalToDelete, setPortalToDelete] = useState<string | null>(null)

  // Create portal form
  const [name, setName] = useState('')
  const [gradeLevel, setGradeLevel] = useState(defaultGrade)
  const [welcomeMessage, setWelcomeMessage] = useState('')
  const [saving, setSaving] = useState(false)

  // Create post form
  const [postType, setPostType] = useState<string>('announcement')
  const [postTitle, setPostTitle] = useState('')
  const [postContent, setPostContent] = useState('')
  const [eventDate, setEventDate] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [isPinned, setIsPinned] = useState(false)

  useEffect(() => {
    loadPortals()
  }, [])

  const loadPortals = async () => {
    try {
      const response = await fetch('/api/portal')
      const data = await response.json()
      setPortals(Array.isArray(data) ? data : [])
    } catch (error) {
      console.error('Failed to load portals:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadPortalPosts = async (portalId: string) => {
    try {
      const portal = portals.find(p => p.id === portalId)
      if (portal) {
        const response = await fetch(`/api/portal/${portal.access_code}`)
        const data = await response.json()
        setPosts(data.posts || [])
      }
    } catch (error) {
      console.error('Failed to load posts:', error)
    }
  }

  const handleCreatePortal = async () => {
    if (!name || !gradeLevel) {
      toast({ title: 'Missing Information', description: 'Please fill all required fields', variant: 'destructive' })
      return
    }

    setSaving(true)
    try {
      const response = await fetch('/api/portal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, grade_level: gradeLevel, welcome_message: welcomeMessage }),
      })

      if (!response.ok) throw new Error('Failed to create portal')

      toast({ title: 'Portal Created', description: 'Share the access code with parents' })
      setCreateDialogOpen(false)
      resetPortalForm()
      loadPortals()
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to create portal', variant: 'destructive' })
    } finally {
      setSaving(false)
    }
  }

  const handleAddPost = async () => {
    if (!selectedPortal || !postTitle || !postContent) {
      toast({ title: 'Missing Information', description: 'Please fill title and content', variant: 'destructive' })
      return
    }

    setSaving(true)
    try {
      const response = await fetch('/api/portal', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          portalId: selectedPortal.id,
          action: 'add_post',
          post: {
            post_type: postType,
            title: postTitle,
            content: postContent,
            event_date: eventDate || null,
            due_date: dueDate || null,
            is_pinned: isPinned,
          },
        }),
      })

      if (!response.ok) throw new Error('Failed to add post')

      toast({ title: 'Post Added' })
      setPostDialogOpen(false)
      resetPostForm()
      loadPortalPosts(selectedPortal.id)
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to add post', variant: 'destructive' })
    } finally {
      setSaving(false)
    }
  }

  const handleDeletePost = async (postId: string) => {
    if (!selectedPortal) return

    try {
      const response = await fetch('/api/portal', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          portalId: selectedPortal.id,
          action: 'delete_post',
          postId,
        }),
      })

      if (!response.ok) throw new Error('Failed to delete post')

      toast({ title: 'Post Deleted' })
      loadPortalPosts(selectedPortal.id)
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to delete post', variant: 'destructive' })
    }
  }

  const handleUpdateSettings = async (updates: Partial<ClassPortal>) => {
    if (!selectedPortal) return

    try {
      const response = await fetch('/api/portal', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ portalId: selectedPortal.id, ...updates }),
      })

      if (!response.ok) throw new Error('Failed to update settings')

      const updated = await response.json()
      setSelectedPortal(updated)
      loadPortals()
      toast({ title: 'Settings Updated' })
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to update settings', variant: 'destructive' })
    }
  }

  const handleDeletePortal = async () => {
    if (!portalToDelete) return

    try {
      const response = await fetch(`/api/portal?id=${portalToDelete}`, { method: 'DELETE' })
      if (!response.ok) throw new Error('Failed to delete portal')

      toast({ title: 'Portal Deleted' })
      setDeleteDialogOpen(false)
      setPortalToDelete(null)
      if (selectedPortal?.id === portalToDelete) setSelectedPortal(null)
      loadPortals()
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to delete portal', variant: 'destructive' })
    }
  }

  const copyLink = (code: string) => {
    const url = `${window.location.origin}/portal/${code}`
    navigator.clipboard.writeText(url)
    toast({ title: 'Link Copied', description: 'Share this link with parents' })
  }

  const resetPortalForm = () => {
    setName('')
    setGradeLevel(defaultGrade)
    setWelcomeMessage('')
  }

  const resetPostForm = () => {
    setPostType('announcement')
    setPostTitle('')
    setPostContent('')
    setEventDate('')
    setDueDate('')
    setIsPinned(false)
  }

  const getPostIcon = (type: string) => {
    const post = POST_TYPES.find(p => p.value === type)
    return post ? <post.icon className="h-4 w-4" /> : <FileText className="h-4 w-4" />
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-orange-500" />
      </div>
    )
  }

  // Detail view
  if (selectedPortal) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Button variant="ghost" onClick={() => setSelectedPortal(null)}>
            ← Back to Portals
          </Button>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => copyLink(selectedPortal.access_code)}>
              <Copy className="h-4 w-4 mr-2" />
              Copy Link
            </Button>
            <Button variant="outline" asChild>
              <a href={`/portal/${selectedPortal.access_code}`} target="_blank" rel="noopener noreferrer">
                <Eye className="h-4 w-4 mr-2" />
                Preview
              </a>
            </Button>
          </div>
        </div>

        <Card className="bg-white/60 backdrop-blur-sm border-orange-300/50">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-slate-900">{selectedPortal.name}</CardTitle>
                <CardDescription>
                  Access Code: <span className="font-mono font-bold">{selectedPortal.access_code}</span>
                </CardDescription>
              </div>
              <Badge className={selectedPortal.is_active ? 'bg-green-100 text-green-800' : 'bg-slate-100 text-slate-800'}>
                {selectedPortal.is_active ? 'Active' : 'Inactive'}
              </Badge>
            </div>
          </CardHeader>
        </Card>

        <Tabs defaultValue="posts">
          <TabsList>
            <TabsTrigger value="posts">
              <FileText className="h-4 w-4 mr-2" />
              Posts
            </TabsTrigger>
            <TabsTrigger value="settings">
              <Settings className="h-4 w-4 mr-2" />
              Settings
            </TabsTrigger>
          </TabsList>

          <TabsContent value="posts" className="space-y-4 mt-6">
            <div className="flex justify-end">
              <Dialog open={postDialogOpen} onOpenChange={setPostDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Post
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-lg">
                  <DialogHeader>
                    <DialogTitle>Add Post</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label>Post Type</Label>
                      <Select value={postType} onValueChange={setPostType}>
                        <SelectTrigger aria-label="Selection"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {POST_TYPES.map(t => (
                            <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Title *</Label>
                      <Input value={postTitle} onChange={(e) => setPostTitle(e.target.value)} placeholder="e.g., Week 5 Newsletter" />
                    </div>
                    <div className="space-y-2">
                      <Label>Content *</Label>
                      <Textarea value={postContent} onChange={(e) => setPostContent(e.target.value)} rows={6} placeholder="Write your content here..." />
                    </div>
                    {postType === 'event' && (
                      <div className="space-y-2">
                        <Label>Event Date</Label>
                        <Input type="datetime-local" value={eventDate} onChange={(e) => setEventDate(e.target.value)} />
                      </div>
                    )}
                    {postType === 'homework' && (
                      <div className="space-y-2">
                        <Label>Due Date</Label>
                        <Input type="datetime-local" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <Switch checked={isPinned} onCheckedChange={setIsPinned} />
                      <Label>Pin to top</Label>
                    </div>
                    <Button onClick={handleAddPost} className="w-full" disabled={saving}>
                      {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                      Add Post
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            {posts.length === 0 ? (
              <Card className="bg-white/60 backdrop-blur-sm border-slate-200">
                <CardContent className="py-12 text-center">
                  <FileText className="h-12 w-12 text-slate-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-slate-900 mb-2">No Posts Yet</h3>
                  <p className="text-slate-600">Add newsletters, homework, and events for parents to see</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {posts.map(post => (
                  <Card key={post.id} className="bg-white/60 backdrop-blur-sm border-slate-200">
                    <CardContent className="py-4">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-3">
                          <div className="p-2 rounded-full bg-orange-100 text-orange-600">
                            {getPostIcon(post.post_type)}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="font-semibold text-slate-900">{post.title}</h4>
                              {post.is_pinned && <Pin className="h-3 w-3 text-orange-500" />}
                            </div>
                            <p className="text-sm text-slate-600 capitalize">{post.post_type}</p>
                            <p className="text-xs text-slate-500 mt-1">
                              {new Date(post.created_at).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <Button size="sm" variant="ghost" onClick={() => handleDeletePost(post.id)} className="text-red-600">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="settings" className="space-y-4 mt-6">
            <Card className="bg-white/60 backdrop-blur-sm border-slate-200">
              <CardHeader>
                <CardTitle className="text-lg">Portal Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Portal Active</Label>
                    <p className="text-sm text-slate-500">Parents can access when active</p>
                  </div>
                  <Switch
                    checked={selectedPortal.is_active}
                    onCheckedChange={(checked) => handleUpdateSettings({ is_active: checked })}
                  />
                </div>

                <div className="border-t pt-4">
                  <Label className="mb-3 block">Show Sections</Label>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Newsletters & Announcements</span>
                      <Switch
                        checked={selectedPortal.show_newsletters}
                        onCheckedChange={(checked) => handleUpdateSettings({ show_newsletters: checked })}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Homework</span>
                      <Switch
                        checked={selectedPortal.show_homework}
                        onCheckedChange={(checked) => handleUpdateSettings({ show_homework: checked })}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Events</span>
                      <Switch
                        checked={selectedPortal.show_events}
                        onCheckedChange={(checked) => handleUpdateSettings({ show_events: checked })}
                      />
                    </div>
                  </div>
                </div>

                <div className="border-t pt-4">
                  <Label className="mb-3 block">Theme Color</Label>
                  <div className="flex gap-2">
                    {THEME_COLORS.map(color => (
                      <button
                        key={color}
                        onClick={() => handleUpdateSettings({ theme_color: color })}
                        className={`w-8 h-8 rounded-full border-2 ${selectedPortal.theme_color === color ? 'border-slate-900' : 'border-transparent'}`}
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    )
  }

  // List view
  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white">
              <Plus className="h-4 w-4 mr-2" />
              Create Portal
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Parent Portal</DialogTitle>
              <DialogDescription>Create a portal for parents to view class information</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Class Name *</Label>
                <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g., Mrs. Smith's 3rd Grade" />
              </div>
              <div className="space-y-2">
                <Label>Grade Level *</Label>
                <Select value={gradeLevel} onValueChange={setGradeLevel}>
                  <SelectTrigger aria-label="Selection">
<SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>
                    {GRADE_LEVELS.map(g => <SelectItem key={g} value={g}>Grade {g}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Welcome Message</Label>
                <Textarea
                  value={welcomeMessage}
                  onChange={(e) => setWelcomeMessage(e.target.value)}
                  placeholder="Welcome to our class portal!"
                  rows={3}
                />
              </div>
              <Button onClick={handleCreatePortal} className="w-full" disabled={saving}>
                {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Create Portal
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {portals.length === 0 ? (
        <Card className="bg-white/60 backdrop-blur-sm border-slate-200">
          <CardContent className="py-12 text-center">
            <Users className="h-12 w-12 text-slate-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-slate-900 mb-2">No Parent Portals Yet</h3>
            <p className="text-slate-600 mb-4">Create a portal to share class info with parents</p>
            <Button onClick={() => setCreateDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Create Your First Portal
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {portals.map(portal => (
            <Card
              key={portal.id}
              className="bg-white/60 backdrop-blur-sm border-slate-200 hover:shadow-lg transition-all cursor-pointer"
              onClick={() => { setSelectedPortal(portal); loadPortalPosts(portal.id); }}
            >
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg text-slate-900">{portal.name}</CardTitle>
                    <CardDescription>Grade {portal.grade_level}</CardDescription>
                  </div>
                  <Badge className={portal.is_active ? 'bg-green-100 text-green-800' : 'bg-slate-100 text-slate-800'}>
                    {portal.is_active ? 'Active' : 'Inactive'}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="font-mono text-sm bg-slate-100 px-2 py-1 rounded">
                    {portal.access_code}
                  </div>
                  <div className="flex gap-1">
                    <Button size="sm" variant="ghost" onClick={(e) => { e.stopPropagation(); copyLink(portal.access_code); }}>
                      <Copy className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={(e) => {
                        e.stopPropagation()
                        setPortalToDelete(portal.id)
                        setDeleteDialogOpen(true)
                      }}
                      className="text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Portal?</AlertDialogTitle>
            <AlertDialogDescription>
              This will delete the portal and all its posts. Parents will no longer be able to access it.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeletePortal} className="bg-red-600 hover:bg-red-700">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
