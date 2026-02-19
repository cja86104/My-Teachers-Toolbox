'use client'

import { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  FileText,
  Calendar,
  ClipboardList,
  Megaphone,
  Loader2,
  GraduationCap,
  Pin,
  AlertCircle,
} from 'lucide-react'

interface PortalPost {
  id: string
  post_type: 'newsletter' | 'homework' | 'event' | 'announcement'
  title: string
  content: string
  event_date: string | null
  due_date: string | null
  is_pinned: boolean
  created_at: string
}

interface PortalData {
  portal: {
    name: string
    grade_level: string
    welcome_message: string | null
    theme_color: string
    show_newsletters: boolean
    show_homework: boolean
    show_events: boolean
  }
  teacher_name: string
  posts: PortalPost[]
}

export function PortalViewClient({ code }: { code: string }) {
  const [data, setData] = useState<PortalData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadPortal = useCallback(async () => {
    try {
      const response = await fetch(`/api/portal/${code}`)

      if (!response.ok) {
        if (response.status === 404) {
          setError('Portal not found. Please check the access code.')
        } else {
          setError('Failed to load portal.')
        }
        return
      }

      const portalData = await response.json()
      setData(portalData)
    } catch (err) {
      console.error('Failed to load portal:', err)
      setError('Failed to load portal. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [code])

  useEffect(() => {
    loadPortal()
  }, [loadPortal])

  const getPostIcon = (type: string) => {
    switch (type) {
      case 'newsletter': return <FileText className="h-5 w-5" />
      case 'homework': return <ClipboardList className="h-5 w-5" />
      case 'event': return <Calendar className="h-5 w-5" />
      case 'announcement': return <Megaphone className="h-5 w-5" />
      default: return <FileText className="h-5 w-5" />
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  }

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    })
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-50 to-rose-50">
        <Loader2 className="h-8 w-8 animate-spin text-orange-500" />
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-50 to-rose-50 p-4">
        <Card className="max-w-md w-full">
          <CardContent className="py-12 text-center">
            <AlertCircle className="h-12 w-12 text-red-400 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-slate-900 mb-2">Oops!</h2>
            <p className="text-slate-600">{error || 'Something went wrong'}</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  const { portal, teacher_name, posts } = data
  const themeColor = portal.theme_color || '#f97316'

  const newsletters = posts.filter(p => p.post_type === 'newsletter' || p.post_type === 'announcement')
  const homework = posts.filter(p => p.post_type === 'homework')
  const events = posts.filter(p => p.post_type === 'event')

  const pinnedPosts = posts.filter(p => p.is_pinned)

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-rose-50">
      {/* Header */}
      <div className="py-8 px-4" style={{ backgroundColor: themeColor }}>
        <div className="max-w-4xl mx-auto text-white">
          <div className="flex items-center gap-3 mb-2">
            <GraduationCap className="h-8 w-8" />
            <Badge className="bg-white/20 text-white border-none">
              Grade {portal.grade_level}
            </Badge>
          </div>
          <h1 className="text-3xl font-bold mb-1">{portal.name}</h1>
          <p className="opacity-90">{teacher_name}</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
        {/* Welcome Message */}
        {portal.welcome_message && (
          <Card className="bg-white/80 backdrop-blur-sm">
            <CardContent className="py-6">
              <p className="text-slate-700">{portal.welcome_message}</p>
            </CardContent>
          </Card>
        )}

        {/* Pinned Posts */}
        {pinnedPosts.length > 0 && (
          <div className="space-y-3">
            <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
              <Pin className="h-5 w-5" style={{ color: themeColor }} />
              Pinned
            </h2>
            {pinnedPosts.map(post => (
              <Card key={post.id} className="bg-white/80 backdrop-blur-sm border-l-4" style={{ borderLeftColor: themeColor }}>
                <CardHeader className="pb-2">
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-full" style={{ backgroundColor: `${themeColor}20`, color: themeColor }}>
                      {getPostIcon(post.post_type)}
                    </div>
                    <div>
                      <CardTitle className="text-lg text-slate-900">{post.title}</CardTitle>
                      <p className="text-sm text-slate-500">{formatDate(post.created_at)}</p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="prose prose-slate max-w-none whitespace-pre-wrap text-slate-700">
                    {post.content}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Tabs */}
        <Tabs defaultValue="all">
          <TabsList className="bg-white/60">
            <TabsTrigger value="all">All Updates</TabsTrigger>
            {portal.show_newsletters && newsletters.length > 0 && (
              <TabsTrigger value="newsletters">
                <FileText className="h-4 w-4 mr-1" />
                News ({newsletters.length})
              </TabsTrigger>
            )}
            {portal.show_homework && homework.length > 0 && (
              <TabsTrigger value="homework">
                <ClipboardList className="h-4 w-4 mr-1" />
                Homework ({homework.length})
              </TabsTrigger>
            )}
            {portal.show_events && events.length > 0 && (
              <TabsTrigger value="events">
                <Calendar className="h-4 w-4 mr-1" />
                Events ({events.length})
              </TabsTrigger>
            )}
          </TabsList>

          <TabsContent value="all" className="space-y-4 mt-6">
            {posts.filter(p => !p.is_pinned).length === 0 ? (
              <Card className="bg-white/80 backdrop-blur-sm">
                <CardContent className="py-12 text-center">
                  <FileText className="h-12 w-12 text-slate-300 mx-auto mb-4" />
                  <p className="text-slate-600">No updates yet. Check back soon!</p>
                </CardContent>
              </Card>
            ) : (
              posts.filter(p => !p.is_pinned).map(post => (
                <PostCard key={post.id} post={post} themeColor={themeColor} />
              ))
            )}
          </TabsContent>

          <TabsContent value="newsletters" className="space-y-4 mt-6">
            {newsletters.filter(p => !p.is_pinned).map(post => (
              <PostCard key={post.id} post={post} themeColor={themeColor} />
            ))}
          </TabsContent>

          <TabsContent value="homework" className="space-y-4 mt-6">
            {homework.filter(p => !p.is_pinned).map(post => (
              <PostCard key={post.id} post={post} themeColor={themeColor} showDueDate />
            ))}
          </TabsContent>

          <TabsContent value="events" className="space-y-4 mt-6">
            {events.filter(p => !p.is_pinned).map(post => (
              <PostCard key={post.id} post={post} themeColor={themeColor} showEventDate />
            ))}
          </TabsContent>
        </Tabs>

        {/* Footer */}
        <div className="text-center text-sm text-slate-500 pt-8">
          <p>Powered by My Teachers Toolbox</p>
        </div>
      </div>
    </div>
  )
}

function PostCard({
  post,
  themeColor,
  showDueDate,
  showEventDate,
}: {
  post: PortalPost
  themeColor: string
  showDueDate?: boolean
  showEventDate?: boolean
}) {
  const getPostIcon = (type: string) => {
    switch (type) {
      case 'newsletter': return <FileText className="h-5 w-5" />
      case 'homework': return <ClipboardList className="h-5 w-5" />
      case 'event': return <Calendar className="h-5 w-5" />
      case 'announcement': return <Megaphone className="h-5 w-5" />
      default: return <FileText className="h-5 w-5" />
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  }

  return (
    <Card className="bg-white/80 backdrop-blur-sm">
      <CardHeader className="pb-2">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-full" style={{ backgroundColor: `${themeColor}20`, color: themeColor }}>
            {getPostIcon(post.post_type)}
          </div>
          <div className="flex-1">
            <CardTitle className="text-lg text-slate-900">{post.title}</CardTitle>
            <p className="text-sm text-slate-500">{formatDate(post.created_at)}</p>
            {showDueDate && post.due_date && (
              <Badge variant="outline" className="mt-1 text-orange-600 border-orange-300">
                Due: {formatDate(post.due_date)}
              </Badge>
            )}
            {showEventDate && post.event_date && (
              <Badge variant="outline" className="mt-1 text-blue-600 border-blue-300">
                {formatDate(post.event_date)}
              </Badge>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="prose prose-slate max-w-none whitespace-pre-wrap text-slate-700">
          {post.content}
        </div>
      </CardContent>
    </Card>
  )
}
