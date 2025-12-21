'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/components/ui/use-toast'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Mic,
  Send,
  Sparkles,
  Lock,
  TrendingUp,
  Calendar,
  Search,
  ChevronDown,
  ChevronUp,
  Target,
  Lightbulb,
  Heart,
  AlertCircle,
  ArrowRight,
  MessageSquare,
  Loader2,
} from 'lucide-react'

interface Reflection {
  id: string
  created_at: string
  summary: string
  wins: string
  challenges: string
  next_steps: string
  tags: string[]
  subject: string | null
  class_name: string | null
  mood: string | null
}

interface Goal {
  id: string
  title: string
  status: string
}

interface Stats {
  totalReflections: number
  avgPerWeek: number
  commonTags: string[]
  commonMood: string | null
  recentSubjects: string[]
}

interface AIReflectionCoachProps {
  isPro: boolean
  userId: string
}

const MOODS = [
  { value: 'energized', label: '⚡ Energized', color: 'bg-yellow-100 text-yellow-800' },
  { value: 'proud', label: '🌟 Proud', color: 'bg-green-100 text-green-800' },
  { value: 'neutral', label: '😐 Neutral', color: 'bg-gray-100 text-gray-800' },
  { value: 'tired', label: '😴 Tired', color: 'bg-blue-100 text-blue-800' },
  { value: 'stressed', label: '😰 Stressed', color: 'bg-orange-100 text-orange-800' },
  { value: 'frustrated', label: '😤 Frustrated', color: 'bg-red-100 text-red-800' },
  { value: 'hopeful', label: '🌈 Hopeful', color: 'bg-purple-100 text-purple-800' },
]

const SUBJECTS = ['Math', 'Reading', 'Writing', 'Science', 'Social Studies', 'Art', 'Music', 'PE', 'Other']

export function AIReflectionCoach({ isPro, userId }: AIReflectionCoachProps) {
  const { toast } = useToast()
  
  // Reflection input state
  const [transcript, setTranscript] = useState('')
  const [subject, setSubject] = useState<string>('')
  const [className, setClassName] = useState('')
  const [mood, setMood] = useState<string>('')
  const [goalId, setGoalId] = useState<string>('')
  const [saving, setSaving] = useState(false)
  
  // Results state
  const [lastReflection, setLastReflection] = useState<Reflection | null>(null)
  const [followUpQuestions, setFollowUpQuestions] = useState<string[]>([])
  const [showResults, setShowResults] = useState(false)
  
  // Goals state
  const [goals, setGoals] = useState<Goal[]>([])
  
  // Insights state
  const [insights, setInsights] = useState<{
    reflections: Reflection[]
    stats: Stats
    insightsSummary: string
  } | null>(null)
  const [loadingInsights, setLoadingInsights] = useState(false)
  
  // Search state
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResult, setSearchResult] = useState<{
    answer: string
    matches: Array<{ id: string; date: string; summary: string; similarity: number }>
  } | null>(null)
  const [searching, setSearching] = useState(false)
  
  // UI state
  const [showAdvanced, setShowAdvanced] = useState(false)

  // Load goals on mount
  useEffect(() => {
    if (isPro) {
      fetchGoals()
      fetchInsights()
    }
  }, [isPro])

  const fetchGoals = async () => {
    try {
      const response = await fetch('/api/ai/reflection')
      if (response.ok) {
        const data = await response.json()
        setGoals(data.goals || [])
      }
    } catch (error) {
      console.error('Failed to fetch goals:', error)
    }
  }

  const fetchInsights = async () => {
    setLoadingInsights(true)
    try {
      const response = await fetch('/api/ai/reflection-insights?period=30&limit=10')
      if (response.ok) {
        const data = await response.json()
        setInsights(data)
      }
    } catch (error) {
      console.error('Failed to fetch insights:', error)
    } finally {
      setLoadingInsights(false)
    }
  }

  const handleSaveReflection = async () => {
    if (!transcript.trim()) {
      toast({
        title: 'Reflection Required',
        description: 'Please share your thoughts about today before saving.',
        variant: 'destructive',
      })
      return
    }

    setSaving(true)
    try {
      const response = await fetch('/api/ai/reflection', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transcript: transcript.trim(),
          subject: subject || undefined,
          className: className || undefined,
          mood: mood || undefined,
          goalId: goalId || undefined,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to save reflection')
      }

      setLastReflection(data.reflection)
      setFollowUpQuestions(data.followUpQuestions || [])
      setShowResults(true)
      
      // Reset form
      setTranscript('')
      setSubject('')
      setClassName('')
      setMood('')
      setGoalId('')
      
      // Refresh insights
      fetchInsights()

      toast({
        title: 'Reflection Saved!',
        description: 'Your coaching insights are ready.',
      })
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to save reflection',
        variant: 'destructive',
      })
    } finally {
      setSaving(false)
    }
  }

  const handleSearch = async () => {
    if (!searchQuery.trim()) return

    setSearching(true)
    try {
      const response = await fetch('/api/ai/reflection-insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: searchQuery }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Search failed')
      }

      setSearchResult(data)
    } catch (error) {
      toast({
        title: 'Search Failed',
        description: error instanceof Error ? error.message : 'Could not search reflections',
        variant: 'destructive',
      })
    } finally {
      setSearching(false)
    }
  }

  // Locked state for non-Pro users
  if (!isPro) {
    return (
      <Card className="bg-white/60 backdrop-blur-sm border-purple-300/50 shadow-lg relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-pink-500/5" />
        <CardHeader className="relative">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-purple-400 to-pink-400 rounded-lg">
                <Sparkles className="h-5 w-5 text-white" />
              </div>
              <div>
                <CardTitle className="text-slate-900 flex items-center gap-2">
                  AI Reflection Coach
                  <Lock className="h-4 w-4 text-slate-400" />
                </CardTitle>
                <CardDescription className="text-slate-600">
                  Professional Plan Feature
                </CardDescription>
              </div>
            </div>
            <Badge className="bg-gradient-to-r from-purple-500 to-pink-500 text-white">
              PRO
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="relative space-y-4">
          <p className="text-slate-700">
            Unlock your personal AI teaching coach. Reflect on your day, get actionable insights, 
            and track your growth over time with intelligent pattern recognition.
          </p>
          <ul className="space-y-2 text-sm text-slate-600">
            <li className="flex items-center gap-2">
              <Mic className="h-4 w-4 text-purple-500" />
              Voice or text daily reflections
            </li>
            <li className="flex items-center gap-2">
              <Lightbulb className="h-4 w-4 text-purple-500" />
              AI-powered coaching insights
            </li>
            <li className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-purple-500" />
              Track patterns & growth over time
            </li>
            <li className="flex items-center gap-2">
              <Search className="h-4 w-4 text-purple-500" />
              Search your teaching journey
            </li>
          </ul>
          <Button 
            className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white"
            onClick={() => window.location.href = '/settings/subscription'}
          >
            Upgrade to Professional - $29.99/mo
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Main Reflection Input Card */}
      <Card className="bg-white/60 backdrop-blur-sm border-purple-300/50 shadow-lg">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-purple-400 to-pink-400 rounded-lg">
                <Sparkles className="h-5 w-5 text-white" />
              </div>
              <div>
                <CardTitle className="text-slate-900">AI Reflection Coach</CardTitle>
                <CardDescription className="text-slate-600">
                  Share your day and get personalized coaching insights
                </CardDescription>
              </div>
            </div>
            <Badge className="bg-gradient-to-r from-purple-500 to-pink-500 text-white">
              PRO
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="reflection" className="text-slate-900">
              How was your day? What's on your mind?
            </Label>
            <Textarea
              id="reflection"
              placeholder="Share your wins, challenges, and thoughts about today's teaching..."
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              rows={4}
              className="bg-white/60 border-purple-300/50 text-slate-900 resize-none"
              disabled={saving}
            />
            <p className="text-xs text-slate-500">
              Voice input coming soon! For now, type or paste your reflection.
            </p>
          </div>

          {/* Advanced Options Toggle */}
          <button
            type="button"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="flex items-center gap-2 text-sm text-purple-600 hover:text-purple-700"
          >
            {showAdvanced ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            {showAdvanced ? 'Hide' : 'Show'} optional details
          </button>

          {showAdvanced && (
            <div className="grid grid-cols-2 gap-4 p-4 bg-purple-50/50 rounded-lg">
              <div className="space-y-2">
                <Label className="text-slate-700 text-sm">Subject</Label>
                <Select value={subject} onValueChange={setSubject}>
                  <SelectTrigger className="bg-white/80 border-purple-200">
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
                <Label className="text-slate-700 text-sm">Class/Period</Label>
                <Input
                  placeholder="e.g., 3rd Period"
                  value={className}
                  onChange={(e) => setClassName(e.target.value)}
                  className="bg-white/80 border-purple-200"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-slate-700 text-sm">How are you feeling?</Label>
                <Select value={mood} onValueChange={setMood}>
                  <SelectTrigger className="bg-white/80 border-purple-200">
                    <SelectValue placeholder="Select mood" />
                  </SelectTrigger>
                  <SelectContent>
                    {MOODS.map(m => (
                      <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {goals.length > 0 && (
                <div className="space-y-2">
                  <Label className="text-slate-700 text-sm">Link to Goal</Label>
                  <Select value={goalId} onValueChange={setGoalId}>
                    <SelectTrigger className="bg-white/80 border-purple-200">
                      <SelectValue placeholder="Select goal" />
                    </SelectTrigger>
                    <SelectContent>
                      {goals.map(g => (
                        <SelectItem key={g.id} value={g.id}>{g.title}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>
          )}

          <Button
            onClick={handleSaveReflection}
            disabled={saving || !transcript.trim()}
            className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white"
          >
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <Send className="h-4 w-4 mr-2" />
                Save Today's Reflection
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Results Card */}
      {showResults && lastReflection && (
        <Card className="bg-white/60 backdrop-blur-sm border-green-300/50 shadow-lg">
          <CardHeader>
            <CardTitle className="text-slate-900 flex items-center gap-2">
              <Lightbulb className="h-5 w-5 text-green-600" />
              Your Coaching Insights
            </CardTitle>
            <CardDescription className="text-slate-600">
              {new Date(lastReflection.created_at).toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
              })}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Summary */}
            <div className="p-4 bg-blue-50/50 rounded-lg border border-blue-200/50">
              <h4 className="font-medium text-blue-900 mb-2">Summary</h4>
              <p className="text-blue-800 text-sm">{lastReflection.summary}</p>
            </div>

            {/* Wins */}
            {lastReflection.wins && (
              <div className="p-4 bg-green-50/50 rounded-lg border border-green-200/50">
                <h4 className="font-medium text-green-900 mb-2 flex items-center gap-2">
                  <Heart className="h-4 w-4" />
                  Wins
                </h4>
                <p className="text-green-800 text-sm whitespace-pre-line">{lastReflection.wins}</p>
              </div>
            )}

            {/* Challenges */}
            {lastReflection.challenges && (
              <div className="p-4 bg-orange-50/50 rounded-lg border border-orange-200/50">
                <h4 className="font-medium text-orange-900 mb-2 flex items-center gap-2">
                  <AlertCircle className="h-4 w-4" />
                  Challenges
                </h4>
                <p className="text-orange-800 text-sm whitespace-pre-line">{lastReflection.challenges}</p>
              </div>
            )}

            {/* Next Steps */}
            {lastReflection.next_steps && (
              <div className="p-4 bg-purple-50/50 rounded-lg border border-purple-200/50">
                <h4 className="font-medium text-purple-900 mb-2 flex items-center gap-2">
                  <Target className="h-4 w-4" />
                  Next Steps
                </h4>
                <p className="text-purple-800 text-sm whitespace-pre-line">{lastReflection.next_steps}</p>
              </div>
            )}

            {/* Tags */}
            {lastReflection.tags && lastReflection.tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {lastReflection.tags.map(tag => (
                  <Badge key={tag} variant="secondary" className="text-xs">
                    {tag}
                  </Badge>
                ))}
              </div>
            )}

            {/* Follow-up Questions */}
            {followUpQuestions.length > 0 && (
              <div className="p-4 bg-slate-50/50 rounded-lg border border-slate-200/50">
                <h4 className="font-medium text-slate-900 mb-2 flex items-center gap-2">
                  <MessageSquare className="h-4 w-4" />
                  Questions to Consider
                </h4>
                <ul className="space-y-2">
                  {followUpQuestions.map((q, i) => (
                    <li key={i} className="text-slate-700 text-sm flex items-start gap-2">
                      <span className="text-purple-500">•</span>
                      {q}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Insights & Search Row */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Insights Card */}
        <Card className="bg-white/60 backdrop-blur-sm border-orange-300/50 shadow-lg">
          <CardHeader>
            <CardTitle className="text-slate-900 flex items-center gap-2 text-lg">
              <TrendingUp className="h-5 w-5 text-orange-600" />
              Your Patterns
            </CardTitle>
            <CardDescription className="text-slate-600">
              Last 30 days
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {loadingInsights ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-orange-500" />
              </div>
            ) : insights ? (
              <>
                <div className="grid grid-cols-2 gap-4 text-center">
                  <div className="p-3 bg-orange-50/50 rounded-lg">
                    <div className="text-2xl font-bold text-orange-600">
                      {insights.stats.totalReflections}
                    </div>
                    <div className="text-xs text-slate-600">Reflections</div>
                  </div>
                  <div className="p-3 bg-orange-50/50 rounded-lg">
                    <div className="text-2xl font-bold text-orange-600">
                      {insights.stats.avgPerWeek}
                    </div>
                    <div className="text-xs text-slate-600">Per Week</div>
                  </div>
                </div>

                {insights.stats.commonTags && insights.stats.commonTags.length > 0 && (
                  <div>
                    <p className="text-sm text-slate-600 mb-2">Common topics:</p>
                    <div className="flex flex-wrap gap-1">
                      {insights.stats.commonTags.map(tag => (
                        <Badge key={tag} variant="outline" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {insights.insightsSummary && (
                  <div className="p-3 bg-gradient-to-br from-orange-50 to-yellow-50 rounded-lg border border-orange-200/50">
                    <p className="text-sm text-slate-700">{insights.insightsSummary}</p>
                  </div>
                )}

                {insights.stats.totalReflections === 0 && (
                  <p className="text-sm text-slate-500 text-center py-4">
                    Start reflecting to see your patterns emerge!
                  </p>
                )}
              </>
            ) : (
              <p className="text-sm text-slate-500 text-center py-4">
                Unable to load insights
              </p>
            )}
          </CardContent>
        </Card>

        {/* Search Card */}
        <Card className="bg-white/60 backdrop-blur-sm border-blue-300/50 shadow-lg">
          <CardHeader>
            <CardTitle className="text-slate-900 flex items-center gap-2 text-lg">
              <Search className="h-5 w-5 text-blue-600" />
              Search Your Journey
            </CardTitle>
            <CardDescription className="text-slate-600">
              Ask questions about your reflections
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input
                placeholder="e.g., When did I struggle with centers?"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                className="bg-white/60 border-blue-300/50"
                disabled={searching}
              />
              <Button
                onClick={handleSearch}
                disabled={searching || !searchQuery.trim()}
                className="bg-blue-500 hover:bg-blue-600 text-white"
              >
                {searching ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Search className="h-4 w-4" />
                )}
              </Button>
            </div>

            {searchResult && (
              <div className="space-y-3">
                <div className="p-3 bg-blue-50/50 rounded-lg border border-blue-200/50">
                  <p className="text-sm text-slate-700">{searchResult.answer}</p>
                </div>
                {searchResult.matches.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs text-slate-500">Related reflections:</p>
                    {searchResult.matches.slice(0, 3).map(match => (
                      <div key={match.id} className="text-xs p-2 bg-slate-50 rounded border border-slate-200">
                        <span className="text-slate-500">
                          {new Date(match.date).toLocaleDateString()}:
                        </span>{' '}
                        <span className="text-slate-700">{match.summary?.slice(0, 100)}...</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}