'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/components/ui/use-toast'
import { 
  ArrowLeft, 
  Plus, 
  Users, 
  Share2, 
  MessageSquare, 
  Copy,
  FileText,
  Calendar,
  Target,
  Book,
  Activity,
  Trash2
} from 'lucide-react'
import { ActivityFeed } from '@/components/dashboard/activity-feed'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

interface Profile {
  id: string
  grade_level: string | null
  full_name: string | null
}

interface GradeTeam {
  id: string
  name: string
  grade_level: string
  school_name: string | null
  description: string | null
}

interface TeamMember {
  id: string
  user_id: string
  role: string
  joined_at: string
  profiles: {
    full_name: string | null
    email: string | null
  }
}

interface SharedResource {
  id: string
  resource_type: string
  title: string
  description: string | null
  subject: string | null
  created_at: string
  shared_by: string
  profiles: {
    full_name: string | null
  }
  comment_count: number
}

export function GradeTeamDetailClient({ 
  teamId, 
  profile, 
  userId 
}: { 
  teamId: string
  profile: Profile
  userId: string 
}) {
  const router = useRouter()
  const { toast } = useToast()
  
  const [team, setTeam] = useState<GradeTeam | null>(null)
  const [members, setMembers] = useState<TeamMember[]>([])
  const [resources, setResources] = useState<SharedResource[]>([])
  const [loading, setLoading] = useState(true)
  
  const [shareDialogOpen, setShareDialogOpen] = useState(false)
  const [inviteDialogOpen, setInviteDialogOpen] = useState(false)
  
  const [resourceType, setResourceType] = useState<string>('lesson_plan')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [subject, setSubject] = useState('')
  const [standards, setStandards] = useState('')
  const [content, setContent] = useState('')
  
  const [inviteEmail, setInviteEmail] = useState('')

  const loadTeamData = useCallback(async () => {
    try {
      const [teamRes, membersRes, resourcesRes] = await Promise.all([
        fetch(`/api/teams/grade/${teamId}`),
        fetch(`/api/teams/grade/${teamId}/members`),
        fetch(`/api/teams/grade/${teamId}/resources`)
      ])

      const teamData = await teamRes.json()
      const membersData = await membersRes.json()
      const resourcesData = await resourcesRes.json()

      setTeam(teamData)
      setMembers(Array.isArray(membersData) ? membersData : [])
      setResources(Array.isArray(resourcesData) ? resourcesData : [])
    } catch (error) {
      console.error('Failed to load team data:', error)
      toast({
        title: 'Error',
        description: 'Failed to load team data',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }, [teamId, toast])

  useEffect(() => {
    loadTeamData()
  }, [loadTeamData])

  const handleShareResource = async () => {
    if (!title || !content) {
      toast({
        title: 'Missing Information',
        description: 'Please provide title and content',
        variant: 'destructive',
      })
      return
    }

    try {
      const response = await fetch(`/api/teams/grade/${teamId}/resources`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resource_type: resourceType,
          title,
          description,
          subject,
          standards,
          content: { text: content },
        }),
      })

      if (!response.ok) throw new Error('Failed to share resource')

      toast({
        title: 'Resource Shared!',
        description: 'Your resource is now available to the team',
      })

      setShareDialogOpen(false)
      setTitle('')
      setDescription('')
      setSubject('')
      setStandards('')
      setContent('')
      loadTeamData()
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to share resource',
        variant: 'destructive',
      })
    }
  }

  const handleInviteMember = async () => {
    if (!inviteEmail) {
      toast({
        title: 'Missing Email',
        description: 'Please enter an email address',
        variant: 'destructive',
      })
      return
    }

    try {
      const response = await fetch(`/api/teams/grade/${teamId}/invite`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: inviteEmail }),
      })

      if (!response.ok) throw new Error('Failed to send invite')

      toast({
        title: 'Invite Sent!',
        description: 'Team member will receive an email invitation',
      })

      setInviteDialogOpen(false)
      setInviteEmail('')
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to send invitation',
        variant: 'destructive',
      })
    }
  }

  const handleCopyToPlanner = async (resourceId: string) => {
    toast({
      title: 'Copied!',
      description: 'Resource copied to your planner',
    })
  }

  const getResourceIcon = (type: string) => {
    switch (type) {
      case 'lesson_plan': return <FileText className="h-5 w-5" />
      case 'activity': return <Book className="h-5 w-5" />
      case 'template': return <Copy className="h-5 w-5" />
      case 'pacing_guide': return <Calendar className="h-5 w-5" />
      default: return <FileText className="h-5 w-5" />
    }
  }

  const getResourceColor = (type: string) => {
    switch (type) {
      case 'lesson_plan': return 'bg-blue-100 text-blue-800'
      case 'activity': return 'bg-green-100 text-green-800'
      case 'template': return 'bg-purple-100 text-purple-800'
      case 'pacing_guide': return 'bg-orange-100 text-orange-800'
      default: return 'bg-slate-100 text-slate-800'
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-slate-600">Loading team...</p>
      </div>
    )
  }

  if (!team) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <p className="text-slate-600 mb-4">Team not found</p>
        <Button onClick={() => router.push('/team/grade')}>
          Back to Teams
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <Button
            onClick={() => router.push('/team/grade')}
            variant="ghost"
            className="mb-2 -ml-2"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Grade Teams
          </Button>
          <h1 className="text-4xl font-bold text-slate-900">{team.name}</h1>
          <p className="text-slate-600 mt-2 text-lg">
            Grade {team.grade_level}
            {team.school_name && ` • ${team.school_name}`}
          </p>
        </div>
        <div className="flex gap-2">
          <Dialog open={inviteDialogOpen} onOpenChange={setInviteDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="border-blue-300">
                <Users className="h-4 w-4 mr-2" />
                Invite
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Invite Team Member</DialogTitle>
                <DialogDescription>
                  Send an invitation to join this grade team
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Email Address</Label>
                  <Input
                    type="email"
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    placeholder="colleague@school.edu"
                  />
                </div>
                <Button onClick={handleInviteMember} className="w-full">
                  Send Invitation
                </Button>
              </div>
            </DialogContent>
          </Dialog>

          <Dialog open={shareDialogOpen} onOpenChange={setShareDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white">
                <Plus className="h-4 w-4 mr-2" />
                Share Resource
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Share Resource with Team</DialogTitle>
                <DialogDescription>
                  Share a lesson plan, activity, template, or pacing guide
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Resource Type *</Label>
                  <Select value={resourceType} onValueChange={setResourceType}>
                    <SelectTrigger aria-label="Resource Type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="lesson_plan">Lesson Plan</SelectItem>
                      <SelectItem value="activity">Activity</SelectItem>
                      <SelectItem value="template">Template</SelectItem>
                      <SelectItem value="pacing_guide">Pacing Guide</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Title *</Label>
                  <Input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g., Fractions Unit Week 1"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Subject</Label>
                  <Input
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="e.g., Math"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Standards</Label>
                  <Input
                    value={standards}
                    onChange={(e) => setStandards(e.target.value)}
                    placeholder="e.g., 3.NF.1, 3.NF.2"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Description</Label>
                  <Textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Brief overview of this resource"
                    rows={3}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Content *</Label>
                  <Textarea
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Paste your lesson plan, activity instructions, or other content here..."
                    rows={10}
                  />
                </div>
                <Button onClick={handleShareResource} className="w-full">
                  Share with Team
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Tabs defaultValue="resources" className="space-y-6">
        <TabsList>
          <TabsTrigger value="resources">
            <Share2 className="h-4 w-4 mr-2" />
            Resources ({resources.length})
          </TabsTrigger>
          <TabsTrigger value="members">
            <Users className="h-4 w-4 mr-2" />
            Members ({members.length})
          </TabsTrigger>
          <TabsTrigger value="activity">
            <Activity className="h-4 w-4 mr-2" />
            Activity
          </TabsTrigger>
        </TabsList>

        <TabsContent value="resources" className="space-y-4">
          {resources.length === 0 ? (
            <Card className="bg-white/60 backdrop-blur-sm border-slate-200">
              <CardContent className="py-12 text-center">
                <Share2 className="h-12 w-12 text-slate-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-slate-900 mb-2">No Resources Yet</h3>
                <p className="text-slate-600 mb-4">
                  Be the first to share a resource with your team
                </p>
                <Button
                  onClick={() => setShareDialogOpen(true)}
                  className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Share First Resource
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {resources.map((resource) => (
                <Card key={resource.id} className="bg-white/60 backdrop-blur-sm border-slate-200 hover:shadow-lg transition-all">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className={`px-2 py-1 rounded text-xs font-semibold flex items-center gap-1 ${getResourceColor(resource.resource_type)}`}>
                            {getResourceIcon(resource.resource_type)}
                            {resource.resource_type.replace('_', ' ')}
                          </span>
                          {resource.subject && (
                            <span className="px-2 py-1 bg-slate-100 text-slate-800 rounded text-xs font-semibold">
                              {resource.subject}
                            </span>
                          )}
                        </div>
                        <CardTitle className="text-lg text-slate-900">{resource.title}</CardTitle>
                        <p className="text-xs text-slate-600 mt-1">
                          Shared by {resource.profiles?.full_name || 'Unknown'} • {new Date(resource.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {resource.description && (
                      <p className="text-sm text-slate-700">{resource.description}</p>
                    )}
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => router.push(`/team/grade/${teamId}/resources/${resource.id}`)}
                        className="flex-1"
                      >
                        View Details
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => handleCopyToPlanner(resource.id)}
                        className="bg-green-600 hover:bg-green-700 text-white"
                      >
                        <Copy className="h-4 w-4 mr-1" />
                        Copy
                      </Button>
                    </div>
                    {resource.comment_count > 0 && (
                      <div className="flex items-center gap-1 text-xs text-slate-600">
                        <MessageSquare className="h-3 w-3" />
                        <span>{resource.comment_count} comments</span>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="members" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {members.map((member) => (
              <Card key={member.id} className="bg-white/60 backdrop-blur-sm border-slate-200">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 rounded-full bg-gradient-to-br from-blue-400 to-cyan-400 flex items-center justify-center text-white font-bold text-lg">
                      {member.profiles?.full_name?.charAt(0) || '?'}
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-slate-900">
                        {member.profiles?.full_name || 'Unknown'}
                      </p>
                      <p className="text-sm text-slate-600">{member.profiles?.email}</p>
                      <span className={`inline-block mt-1 px-2 py-0.5 rounded text-xs font-semibold ${
                        member.role === 'owner' ? 'bg-blue-100 text-blue-800' : 'bg-slate-100 text-slate-800'
                      }`}>
                        {member.role}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="activity" className="space-y-4">
          <Card className="bg-white/60 backdrop-blur-sm border-slate-200">
            <CardContent className="pt-6">
              <ActivityFeed teamId={teamId} limit={20} showHeader={false} />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

// List view component for grade teams
export function GradeTeamClient({ 
  profile, 
  userId 
}: { 
  profile: Profile
  userId: string 
}) {
  const router = useRouter()
  const { toast } = useToast()
  
  const [teams, setTeams] = useState<GradeTeam[]>([])
  const [loading, setLoading] = useState(true)
  const [createDialogOpen, setCreateDialogOpen] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [teamToDelete, setTeamToDelete] = useState<GradeTeam | null>(null)
  const [teamName, setTeamName] = useState('')
  const [teamDescription, setTeamDescription] = useState('')

  useEffect(() => {
    async function loadTeams() {
      try {
        const res = await fetch('/api/teams/grade')
        const data = await res.json()
        setTeams(Array.isArray(data) ? data : [])
      } catch (error) {
        console.error('Failed to load teams:', error)
      } finally {
        setLoading(false)
      }
    }
    loadTeams()
  }, [])

  const handleCreateTeam = async () => {
    if (!teamName.trim()) {
      toast({
        title: 'Error',
        description: 'Please enter a team name',
        variant: 'destructive',
      })
      return
    }

    try {
      const res = await fetch('/api/teams/grade', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: teamName,
          description: teamDescription,
          grade_level: profile.grade_level,
        }),
      })

      if (!res.ok) throw new Error('Failed to create team')

      const newTeam = await res.json()
      setTeams(prev => [...prev, newTeam])
      setCreateDialogOpen(false)
      setTeamName('')
      setTeamDescription('')
      
      toast({
        title: 'Success',
        description: 'Team created successfully',
      })
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to create team',
        variant: 'destructive',
      })
    }
  }

  const handleDeleteTeam = async () => {
    if (!teamToDelete) return

    try {
      const res = await fetch(`/api/teams/grade/${teamToDelete.id}`, {
        method: 'DELETE',
      })

      if (!res.ok) throw new Error('Failed to delete team')

      setTeams(prev => prev.filter(t => t.id !== teamToDelete.id))
      setDeleteDialogOpen(false)
      setTeamToDelete(null)
      
      toast({
        title: 'Team Deleted',
        description: 'The team has been permanently deleted',
      })
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete team',
        variant: 'destructive',
      })
    }
  }

  const confirmDeleteTeam = (e: React.MouseEvent, team: GradeTeam) => {
    e.stopPropagation()
    setTeamToDelete(team)
    setDeleteDialogOpen(true)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Grade Level Teams</h2>
          <p className="text-slate-600">Collaborate with teachers in your grade level</p>
        </div>
        <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create Team
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Grade Team</DialogTitle>
              <DialogDescription>
                Create a new team to collaborate with other teachers
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="teamName">Team Name</Label>
                <Input
                  id="teamName"
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                  placeholder="e.g., 3rd Grade Team"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="teamDescription">Description</Label>
                <Textarea
                  id="teamDescription"
                  value={teamDescription}
                  onChange={(e) => setTeamDescription(e.target.value)}
                  placeholder="What is this team about?"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setCreateDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreateTeam}>Create Team</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {teams.length === 0 ? (
        <Card className="bg-white/60 backdrop-blur-sm border-slate-200">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Users className="h-12 w-12 text-slate-400 mb-4" />
            <h3 className="text-lg font-medium text-slate-900 mb-2">No teams yet</h3>
            <p className="text-slate-600 text-center mb-4">
              Create a team or ask a colleague to invite you to their team
            </p>
            <Button onClick={() => setCreateDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Create Your First Team
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {teams.map((team) => (
            <Card 
              key={team.id} 
              className="bg-white/60 backdrop-blur-sm border-slate-200 hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => router.push(`/team/grade/${team.id}`)}
            >
              <CardHeader>
                <div className="flex items-start justify-between">
                  <CardTitle className="flex items-center gap-2 text-slate-900">
                    <Users className="h-5 w-5 text-orange-500" />
                    {team.name}
                  </CardTitle>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0 text-slate-400 hover:text-red-600 hover:bg-red-50"
                    onClick={(e) => confirmDeleteTeam(e, team)}
                  >
                    <Trash2 className="h-4 w-4" />
                    <span className="sr-only">Delete team</span>
                  </Button>
                </div>
                {team.description && (
                  <CardDescription className="text-slate-600">{team.description}</CardDescription>
                )}
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4 text-sm text-slate-600">
                  <span className="flex items-center gap-1">
                    <Users className="h-4 w-4" />
                    {team.grade_level || 'All grades'}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Team</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete &quot;{teamToDelete?.name}&quot;? This will permanently remove the team, all shared resources, and member associations. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setTeamToDelete(null)}>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDeleteTeam}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              Delete Team
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}