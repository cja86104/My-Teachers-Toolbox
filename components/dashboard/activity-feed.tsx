'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { 
  Activity as ActivityIcon, 
  UserPlus, 
  FileText, 
  Target, 
  MessageSquare, 
  CheckSquare,
  Phone,
  Users,
  Loader2,
  Trash2,
  Share2
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'
import type { Activity } from '@/types/notification'

function getActivityIcon(type: string) {
  switch (type) {
    case 'student_created':
    case 'member_added':
      return <UserPlus className="h-4 w-4 text-green-500" />
    case 'note_added':
      return <FileText className="h-4 w-4 text-blue-500" />
    case 'goal_created':
    case 'goal_updated':
    case 'goal_completed':
      return <Target className="h-4 w-4 text-purple-500" />
    case 'action_created':
    case 'action_completed':
      return <CheckSquare className="h-4 w-4 text-orange-500" />
    case 'communication_logged':
      return <Phone className="h-4 w-4 text-teal-500" />
    case 'resource_shared':
    case 'shared_resource':
      return <Share2 className="h-4 w-4 text-indigo-500" />
    case 'comment_added':
      return <MessageSquare className="h-4 w-4 text-pink-500" />
    case 'deleted_resource':
      return <Trash2 className="h-4 w-4 text-red-500" />
    default:
      return <ActivityIcon className="h-4 w-4 text-slate-500" />
  }
}

function getActivityMessage(activity: Activity): string {
  const actorName = activity.actor?.name || 'Someone'
  const studentName = activity.student?.name || 'a student'
  const teamName = activity.team?.name || 'the team'
  const data = activity.data as Record<string, string>

  switch (activity.type) {
    case 'student_created':
      return `${actorName} added ${data.student_name || studentName}`
    case 'student_updated':
      return `${actorName} updated ${studentName}'s profile`
    case 'note_added':
      return `${actorName} added a ${data.note_type || ''} note for ${studentName}`
    case 'goal_created':
      return `${actorName} created a goal for ${studentName}: ${data.goal_title || ''}`
    case 'goal_updated':
      return `${actorName} updated a goal for ${studentName}`
    case 'goal_completed':
      return `Goal completed for ${studentName}: ${data.goal_title || ''}`
    case 'action_created':
      return `${actorName} created an action item: ${data.action_title || ''}`
    case 'action_completed':
      return `${actorName} completed: ${data.action_title || ''}`
    case 'communication_logged':
      return `${actorName} logged a ${data.communication_type || ''} for ${studentName}`
    case 'member_added':
      return `${actorName} added ${data.member_name || 'a team member'} to ${studentName}'s team`
    case 'member_removed':
      return `${actorName} removed ${data.member_name || 'a team member'} from ${studentName}'s team`
    case 'resource_shared':
    case 'shared_resource':
      return `${actorName} shared "${data.title || data.resource_title || 'a resource'}" with ${teamName}`
    case 'comment_added':
      return `${actorName} commented on "${data.resource_title || 'a resource'}"`
    case 'deleted_resource':
      return `${actorName} deleted a resource from ${teamName}`
    default:
      return `${actorName} performed an action`
  }
}

function getActivityLink(activity: Activity): string | null {
  const data = activity.data as Record<string, string>
  
  // Handle comment activity with direct resource link
  if (activity.type === 'comment_added' && activity.team && data.resource_id) {
    return `/team/grade/${activity.team.id}/resources/${data.resource_id}`
  }
  
  // Handle resource shared with direct resource link
  if (activity.type === 'resource_shared' && activity.team && data.resource_id) {
    return `/team/grade/${activity.team.id}/resources/${data.resource_id}`
  }
  
  if (activity.student) {
    return `/team/students/${activity.student.id}`
  }
  if (activity.team) {
    return `/team/grade/${activity.team.id}`
  }
  return null
}

function formatTimeAgo(dateString: string): string {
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

interface ActivityFeedProps {
  limit?: number
  studentId?: string
  teamId?: string
  showHeader?: boolean
}

export function ActivityFeed({ 
  limit = 10, 
  studentId, 
  teamId,
  showHeader = true 
}: ActivityFeedProps) {
  const [activities, setActivities] = useState<Activity[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchActivities = async () => {
      try {
        setIsLoading(true)
        setError(null)

        const params = new URLSearchParams({ limit: limit.toString() })
        if (studentId) params.set('studentId', studentId)
        if (teamId) params.set('teamId', teamId)

        const response = await fetch(`/api/activity?${params}`)
        
        if (!response.ok) {
          throw new Error('Failed to fetch activity')
        }

        const data = await response.json()
        setActivities(data)
      } catch (err) {
        console.error('Error fetching activity:', err)
        setError('Failed to load activity')
      } finally {
        setIsLoading(false)
      }
    }

    fetchActivities()
  }, [limit, studentId, teamId])

  if (isLoading) {
    return (
      <Card className="bg-white/80 backdrop-blur-sm border-orange-200">
        {showHeader && (
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-slate-900">
              <ActivityIcon className="h-5 w-5 text-orange-500" />
              Recent Activity
            </CardTitle>
          </CardHeader>
        )}
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-orange-500" />
          </div>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card className="bg-white/80 backdrop-blur-sm border-orange-200">
        {showHeader && (
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-slate-900">
              <ActivityIcon className="h-5 w-5 text-orange-500" />
              Recent Activity
            </CardTitle>
          </CardHeader>
        )}
        <CardContent>
          <p className="text-sm text-slate-500 text-center py-4">{error}</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="bg-white/80 backdrop-blur-sm border-orange-200">
      {showHeader && (
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-slate-900">
            <ActivityIcon className="h-5 w-5 text-orange-500" />
            Recent Activity
          </CardTitle>
        </CardHeader>
      )}
      <CardContent>
        {activities.length === 0 ? (
          <div className="text-center py-8">
            <ActivityIcon className="h-10 w-10 mx-auto mb-3 text-slate-400 opacity-50" />
            <p className="text-sm text-slate-500">No recent activity</p>
            <p className="text-xs text-slate-400 mt-1">
              Activity will appear here as you work with students and teams
            </p>
          </div>
        ) : (
          <ScrollArea className="h-[300px] pr-4">
            <div className="space-y-4">
              {activities.map((activity) => {
                const link = getActivityLink(activity)
                const content = (
                  <div 
                    className={`flex items-start gap-3 ${link ? 'hover:bg-orange-50 rounded-lg p-2 -m-2 transition-colors cursor-pointer' : ''}`}
                  >
                    <div className="mt-0.5 p-1.5 rounded-full bg-orange-100">
                      {getActivityIcon(activity.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-slate-700 leading-snug">
                        {getActivityMessage(activity)}
                      </p>
                      <p className="text-xs text-slate-400 mt-1">
                        {formatTimeAgo(activity.created_at)}
                      </p>
                    </div>
                  </div>
                )

                return link ? (
                  <Link key={activity.id} href={link}>
                    {content}
                  </Link>
                ) : (
                  <div key={activity.id}>{content}</div>
                )
              })}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  )
}
