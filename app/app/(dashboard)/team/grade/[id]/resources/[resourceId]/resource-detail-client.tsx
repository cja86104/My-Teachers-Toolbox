'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/components/ui/use-toast'
import {
  ArrowLeft,
  Send,
  MessageSquare,
  FileText,
  Calendar,
  Target,
  Book,
  Copy,
  Trash2,
  Edit2,
  MoreVertical,
  AtSign,
  User,
  Clock,
  CheckCircle,
} from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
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

interface Profile {
  id: string
  full_name: string | null
  grade_level: string | null
}

interface TeamMember {
  id: string
  name: string
  email: string | null
}

interface Comment {
  id: string
  comment: string
  mentions: string[]
  created_at: string
  edited_at: string | null
  user_id: string
  profiles: {
    id: string
    full_name: string | null
    email: string | null
  } | null
}

interface Resource {
  id: string
  team_id: string
  resource_type: string
  title: string
  description: string | null
  subject: string | null
  standards: string | null
  content: { text?: string } | null
  shared_by: string
  shared_at: string
  profiles: {
    id: string
    full_name: string | null
    email: string | null
  } | null
}

function getResourceIcon(type: string) {
  switch (type) {
    case 'lesson_plan':
      return <FileText className="h-4 w-4" />
    case 'activity':
      return <Target className="h-4 w-4" />
    case 'pacing_guide':
      return <Calendar className="h-4 w-4" />
    default:
      return <Book className="h-4 w-4" />
  }
}

function getResourceColor(type: string) {
  switch (type) {
    case 'lesson_plan':
      return 'bg-blue-100 text-blue-800'
    case 'activity':
      return 'bg-green-100 text-green-800'
    case 'pacing_guide':
      return 'bg-purple-100 text-purple-800'
    default:
      return 'bg-slate-100 text-slate-800'
  }
}

function formatRelativeTime(dateString: string): string {
  const date = new Date(dateString)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)

  if (diffMins < 1) return 'Just now'
  if (diffMins < 60) return `${diffMins}m ago`
  if (diffHours < 24) return `${diffHours}h ago`
  if (diffDays < 7) return `${diffDays}d ago`
  return date.toLocaleDateString()
}

// Render comment text with highlighted @mentions
function renderCommentWithMentions(text: string, teamMembers: TeamMember[]) {
  const parts = text.split(/(@\w+(?:\s+\w+)?)/g)
  
  return parts.map((part, index) => {
    if (part.startsWith('@')) {
      const mentionName = part.slice(1).toLowerCase()
      const isMember = teamMembers.some(m => {
        const name = m.name.toLowerCase()
        return name === mentionName || 
               name.startsWith(mentionName) ||
               name.split(' ')[0] === mentionName
      })
      
      if (isMember) {
        return (
          <span key={index} className="bg-blue-100 text-blue-800 px-1 rounded font-medium">
            {part}
          </span>
        )
      }
    }
    return <span key={index}>{part}</span>
  })
}

export function ResourceDetailClient({
  teamId,
  resourceId,
  userId,
  profile,
}: {
  teamId: string
  resourceId: string
  userId: string
  profile: Profile | null
}) {
  const router = useRouter()
  const { toast } = useToast()
  const commentInputRef = useRef<HTMLTextAreaElement>(null)
  const mentionMenuRef = useRef<HTMLDivElement>(null)

  const [resource, setResource] = useState<Resource | null>(null)
  const [comments, setComments] = useState<Comment[]>([])
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([])
  const [loading, setLoading] = useState(true)

  const [newComment, setNewComment] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const [editingCommentId, setEditingCommentId] = useState<string | null>(null)
  const [editingText, setEditingText] = useState('')

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [commentToDelete, setCommentToDelete] = useState<string | null>(null)
  const [deleteResourceDialog, setDeleteResourceDialog] = useState(false)

  // @mention autocomplete state
  const [showMentionMenu, setShowMentionMenu] = useState(false)
  const [mentionFilter, setMentionFilter] = useState('')
  const [mentionPosition, setMentionPosition] = useState({ top: 0, left: 0 })
  const [selectedMentionIndex, setSelectedMentionIndex] = useState(0)

  const loadResourceData = useCallback(async () => {
    try {
      const response = await fetch(`/api/teams/grade/${teamId}/resources/${resourceId}`)
      
      if (!response.ok) {
        if (response.status === 404) {
          toast({
            title: 'Resource Not Found',
            description: 'This resource may have been deleted',
            variant: 'destructive',
          })
          router.push(`/team/grade/${teamId}`)
          return
        }
        throw new Error('Failed to load resource')
      }

      const data = await response.json()
      setResource(data.resource)
      setComments(data.comments || [])
      setTeamMembers(data.teamMembers || [])
    } catch (error) {
      console.error('Failed to load resource:', error)
      toast({
        title: 'Error',
        description: 'Failed to load resource',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }, [teamId, resourceId, router, toast])

  useEffect(() => {
    loadResourceData()
  }, [loadResourceData])

  // Filter members for mention autocomplete
  const filteredMembers = teamMembers.filter(m =>
    m.name.toLowerCase().includes(mentionFilter.toLowerCase()) ||
    (m.email && m.email.toLowerCase().includes(mentionFilter.toLowerCase()))
  )

  const handleCommentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value
    setNewComment(value)

    // Check for @ trigger
    const cursorPos = e.target.selectionStart
    const textBeforeCursor = value.slice(0, cursorPos)
    const atMatch = textBeforeCursor.match(/@(\w*)$/)

    if (atMatch) {
      setMentionFilter(atMatch[1])
      setShowMentionMenu(true)
      setSelectedMentionIndex(0)

      // Position the menu near the cursor
      const textarea = e.target
      const rect = textarea.getBoundingClientRect()
      setMentionPosition({
        top: rect.bottom + window.scrollY + 4,
        left: rect.left + window.scrollX,
      })
    } else {
      setShowMentionMenu(false)
    }
  }

  const insertMention = (member: TeamMember) => {
    const textarea = commentInputRef.current
    if (!textarea) return

    const cursorPos = textarea.selectionStart
    const textBeforeCursor = newComment.slice(0, cursorPos)
    const textAfterCursor = newComment.slice(cursorPos)
    
    // Find the @ position
    const atMatch = textBeforeCursor.match(/@(\w*)$/)
    if (atMatch) {
      const beforeAt = textBeforeCursor.slice(0, -atMatch[0].length)
      const firstName = member.name.split(' ')[0]
      const newText = `${beforeAt}@${firstName} ${textAfterCursor}`
      setNewComment(newText)
    }

    setShowMentionMenu(false)
    textarea.focus()
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (showMentionMenu && filteredMembers.length > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        setSelectedMentionIndex(i => Math.min(i + 1, filteredMembers.length - 1))
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setSelectedMentionIndex(i => Math.max(i - 1, 0))
      } else if (e.key === 'Enter' || e.key === 'Tab') {
        e.preventDefault()
        insertMention(filteredMembers[selectedMentionIndex])
      } else if (e.key === 'Escape') {
        setShowMentionMenu(false)
      }
    } else if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault()
      handleSubmitComment()
    }
  }

  const handleSubmitComment = async () => {
    if (!newComment.trim() || submitting) return

    setSubmitting(true)
    try {
      const response = await fetch(
        `/api/teams/grade/${teamId}/resources/${resourceId}/comments`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ comment: newComment }),
        }
      )

      if (!response.ok) throw new Error('Failed to post comment')

      const comment = await response.json()
      setComments(prev => [...prev, comment])
      setNewComment('')
      
      toast({
        title: 'Comment Added',
        description: 'Your comment has been posted',
      })
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to post comment',
        variant: 'destructive',
      })
    } finally {
      setSubmitting(false)
    }
  }

  const handleEditComment = async (commentId: string) => {
    if (!editingText.trim()) return

    try {
      const response = await fetch(
        `/api/teams/grade/${teamId}/resources/${resourceId}/comments/${commentId}`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ comment: editingText }),
        }
      )

      if (!response.ok) throw new Error('Failed to update comment')

      const updatedComment = await response.json()
      setComments(prev =>
        prev.map(c => (c.id === commentId ? updatedComment : c))
      )
      setEditingCommentId(null)
      setEditingText('')

      toast({
        title: 'Comment Updated',
        description: 'Your comment has been updated',
      })
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to update comment',
        variant: 'destructive',
      })
    }
  }

  const handleDeleteComment = async () => {
    if (!commentToDelete) return

    try {
      const response = await fetch(
        `/api/teams/grade/${teamId}/resources/${resourceId}/comments/${commentToDelete}`,
        { method: 'DELETE' }
      )

      if (!response.ok) throw new Error('Failed to delete comment')

      setComments(prev => prev.filter(c => c.id !== commentToDelete))
      setDeleteDialogOpen(false)
      setCommentToDelete(null)

      toast({
        title: 'Comment Deleted',
        description: 'The comment has been removed',
      })
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete comment',
        variant: 'destructive',
      })
    }
  }

  const handleDeleteResource = async () => {
    try {
      const response = await fetch(
        `/api/teams/grade/${teamId}/resources/${resourceId}`,
        { method: 'DELETE' }
      )

      if (!response.ok) throw new Error('Failed to delete resource')

      toast({
        title: 'Resource Deleted',
        description: 'The resource has been removed',
      })

      router.push(`/team/grade/${teamId}`)
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete resource',
        variant: 'destructive',
      })
    }
  }

  const handleCopyToPlanner = () => {
    toast({
      title: 'Copied!',
      description: 'Resource content copied to clipboard. Paste into your planner.',
    })
    
    if (resource?.content?.text) {
      navigator.clipboard.writeText(resource.content.text)
    }
  }

  if (loading) {
    return (
      <div className="p-6 max-w-4xl mx-auto">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-slate-200 rounded w-1/3" />
          <div className="h-64 bg-slate-200 rounded" />
          <div className="h-32 bg-slate-200 rounded" />
        </div>
      </div>
    )
  }

  if (!resource) {
    return (
      <div className="p-6 max-w-4xl mx-auto text-center">
        <p className="text-slate-600">Resource not found</p>
        <Button
          variant="outline"
          onClick={() => router.push(`/team/grade/${teamId}`)}
          className="mt-4"
        >
          Back to Team
        </Button>
      </div>
    )
  }

  const isOwner = resource.shared_by === userId

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          onClick={() => router.push(`/team/grade/${teamId}`)}
          className="text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Team
        </Button>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={handleCopyToPlanner}
            className="bg-white border-slate-300 text-slate-900 hover:bg-slate-100"
          >
            <Copy className="h-4 w-4 mr-2" />
            Copy Content
          </Button>
          
          {isOwner && (
            <Button
              variant="outline"
              onClick={() => setDeleteResourceDialog(true)}
              className="bg-white border-red-300 text-red-600 hover:bg-red-50"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Delete
            </Button>
          )}
        </div>
      </div>

      {/* Resource Card */}
      <Card className="bg-white/60 backdrop-blur-sm border-orange-300/50">
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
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
              <CardTitle className="text-2xl text-slate-900">{resource.title}</CardTitle>
              <CardDescription className="text-slate-600">
                Shared by {resource.profiles?.full_name || 'Unknown'} •{' '}
                {new Date(resource.shared_at).toLocaleDateString()}
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {resource.description && (
            <div>
              <h4 className="text-sm font-semibold text-slate-700 mb-1">Description</h4>
              <p className="text-slate-600">{resource.description}</p>
            </div>
          )}

          {resource.standards && (
            <div>
              <h4 className="text-sm font-semibold text-slate-700 mb-1">Standards</h4>
              <p className="text-slate-600 font-mono text-sm">{resource.standards}</p>
            </div>
          )}

          {resource.content?.text && (
            <div>
              <h4 className="text-sm font-semibold text-slate-700 mb-2">Content</h4>
              <div className="bg-white/80 border border-slate-200 rounded-lg p-4 whitespace-pre-wrap text-slate-800 text-sm max-h-96 overflow-y-auto">
                {resource.content.text}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Comments Section */}
      <Card className="bg-white/60 backdrop-blur-sm border-orange-300/50">
        <CardHeader>
          <CardTitle className="text-lg text-slate-900 flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            Comments ({comments.length})
          </CardTitle>
          <CardDescription className="text-slate-600">
            Discuss this resource with your team. Use @name to mention someone.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Comment Input */}
          <div className="relative">
            <Textarea
              ref={commentInputRef}
              value={newComment}
              onChange={handleCommentChange}
              onKeyDown={handleKeyDown}
              placeholder="Add a comment... (use @ to mention teammates)"
              className="bg-white/60 border-orange-300/50 text-slate-900 min-h-[80px] pr-12"
            />
            <Button
              size="sm"
              onClick={handleSubmitComment}
              disabled={!newComment.trim() || submitting}
              className="absolute bottom-2 right-2 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white"
            >
              <Send className="h-4 w-4" />
            </Button>

            {/* @Mention Autocomplete Menu */}
            {showMentionMenu && filteredMembers.length > 0 && (
              <div
                ref={mentionMenuRef}
                className="absolute z-50 mt-1 w-64 bg-white rounded-lg shadow-lg border border-slate-200 py-1 max-h-48 overflow-y-auto"
                style={{ top: '100%', left: 0 }}
              >
                {filteredMembers.map((member, index) => (
                  <button
                    key={member.id}
                    onClick={() => insertMention(member)}
                    className={`w-full px-3 py-2 text-left flex items-center gap-2 hover:bg-slate-100 ${
                      index === selectedMentionIndex ? 'bg-slate-100' : ''
                    }`}
                  >
                    <div className="h-8 w-8 rounded-full bg-gradient-to-br from-blue-400 to-cyan-400 flex items-center justify-center text-white text-sm font-bold">
                      {member.name.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-900 truncate">
                        {member.name}
                      </p>
                      {member.email && (
                        <p className="text-xs text-slate-500 truncate">{member.email}</p>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <p className="text-xs text-slate-500">
            Press Cmd+Enter (or Ctrl+Enter) to post quickly
          </p>

          {/* Comments List */}
          <div className="space-y-4 mt-6">
            {comments.length === 0 ? (
              <div className="text-center py-8 text-slate-500">
                <MessageSquare className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>No comments yet. Be the first to comment!</p>
              </div>
            ) : (
              comments.map(comment => (
                <div
                  key={comment.id}
                  className="flex gap-3 p-3 rounded-lg bg-white/40 hover:bg-white/60 transition-colors"
                >
                  <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-400 to-cyan-400 flex items-center justify-center text-white font-bold flex-shrink-0">
                    {comment.profiles?.full_name?.charAt(0) || '?'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-slate-900">
                        {comment.profiles?.full_name || 'Unknown'}
                      </span>
                      <span className="text-xs text-slate-500">
                        {formatRelativeTime(comment.created_at)}
                      </span>
                      {comment.edited_at && (
                        <span className="text-xs text-slate-400 flex items-center gap-1">
                          <Edit2 className="h-3 w-3" />
                          edited
                        </span>
                      )}
                    </div>

                    {editingCommentId === comment.id ? (
                      <div className="mt-2 space-y-2">
                        <Textarea
                          value={editingText}
                          onChange={e => setEditingText(e.target.value)}
                          className="bg-white/60 border-orange-300/50 text-slate-900"
                        />
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            onClick={() => handleEditComment(comment.id)}
                            className="bg-green-600 hover:bg-green-700 text-white"
                          >
                            <CheckCircle className="h-4 w-4 mr-1" />
                            Save
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setEditingCommentId(null)
                              setEditingText('')
                            }}
                            className="bg-white border-slate-300 text-slate-900"
                          >
                            Cancel
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-slate-700 mt-1 whitespace-pre-wrap">
                        {renderCommentWithMentions(comment.comment, teamMembers)}
                      </p>
                    )}
                  </div>

                  {comment.user_id === userId && editingCommentId !== comment.id && (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={() => {
                            setEditingCommentId(comment.id)
                            setEditingText(comment.comment)
                          }}
                        >
                          <Edit2 className="h-4 w-4 mr-2" />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => {
                            setCommentToDelete(comment.id)
                            setDeleteDialogOpen(true)
                          }}
                          className="text-red-600"
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Delete Comment Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Comment?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. The comment will be permanently removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteComment}
              className="bg-red-600 hover:bg-red-700"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Resource Dialog */}
      <AlertDialog open={deleteResourceDialog} onOpenChange={setDeleteResourceDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Resource?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this resource and all its comments. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteResource}
              className="bg-red-600 hover:bg-red-700"
            >
              Delete Resource
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}