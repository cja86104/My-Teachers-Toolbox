'use client'

import { useState, useEffect } from 'react'
import { PageHeader } from '@/components/shared/page-header'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useToast } from '@/components/ui/use-toast'
import { 
  Video, 
  Search, 
  ExternalLink,
  RefreshCw,
  Youtube
} from 'lucide-react'

interface QuickTopic {
  name: string
  query: string
}

interface SearchSuggestion {
  title: string
  description: string
  url: string
}

export default function TutorialsClient() {
  const [searchQuery, setSearchQuery] = useState('')
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([])
  const [directSearch, setDirectSearch] = useState<{ title: string; url: string } | null>(null)
  const [quickTopics, setQuickTopics] = useState<QuickTopic[]>([])
  const [loading, setLoading] = useState(false)
  const [initialLoading, setInitialLoading] = useState(true)
  const { toast } = useToast()

  useEffect(() => {
    async function loadTopics() {
      try {
        const response = await fetch('/api/tutorials')
        if (response.ok) {
          const data = await response.json()
          setQuickTopics(data.quickTopics || [])
        }
      } catch (error) {
        console.error('Failed to load topics:', error)
      } finally {
        setInitialLoading(false)
      }
    }
    loadTopics()
  }, [])

  const handleSearch = async (query: string) => {
    if (!query.trim()) {
      toast({
        title: 'Enter a search term',
        description: 'Please type what you want to learn about',
        variant: 'destructive',
      })
      return
    }

    setLoading(true)
    setSuggestions([])
    setDirectSearch(null)

    try {
      const response = await fetch('/api/tutorials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Search failed')
      }

      setSuggestions(data.suggestions || [])
      setDirectSearch(data.directSearch || null)
    } catch (error) {
      console.error('Search error:', error)
      toast({
        title: 'Search Error',
        description: 'Failed to generate search links. Please try again.',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleQuickTopic = (topic: QuickTopic) => {
    setSearchQuery(topic.name)
    handleSearch(topic.name)
  }

  const openLink = (url: string) => {
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  if (initialLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <RefreshCw className="h-8 w-8 animate-spin text-orange-500" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Video}
        title="Tech Tutorials"
        description="Find YouTube tutorials for classroom technology tools"
      />

      {/* Search Section */}
      <Card className="bg-white/60 backdrop-blur-sm border-slate-200">
        <CardHeader>
          <CardTitle className="text-slate-900 flex items-center gap-2">
            <Search className="h-5 w-5 text-orange-500" />
            Search for Tutorials
          </CardTitle>
          <CardDescription className="text-slate-600">
            Enter a topic and we'll generate YouTube search links for you
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-3">
            <div className="flex-1">
              <Input
                placeholder="e.g., Google Classroom, Canva, Kahoot..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch(searchQuery)}
                className="bg-white border-slate-200 text-slate-900"
              />
            </div>
            <Button
              onClick={() => handleSearch(searchQuery)}
              disabled={loading || !searchQuery.trim()}
              className="bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white"
            >
              {loading ? (
                <RefreshCw className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  <Search className="h-4 w-4 mr-2" />
                  Search
                </>
              )}
            </Button>
          </div>

          {/* Quick Topics */}
          <div className="space-y-2">
            <p className="text-sm font-medium text-slate-700">Quick Topics:</p>
            <div className="flex flex-wrap gap-2">
              {quickTopics.map((topic) => (
                <Badge
                  key={topic.name}
                  variant="outline"
                  className="cursor-pointer hover:bg-orange-50 hover:border-orange-300 transition-colors text-slate-700"
                  onClick={() => handleQuickTopic(topic)}
                >
                  {topic.name}
                </Badge>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Loading */}
      {loading && (
        <Card className="bg-white/60 backdrop-blur-sm border-slate-200">
          <CardContent className="py-12 text-center">
            <RefreshCw className="h-8 w-8 animate-spin text-orange-500 mx-auto mb-4" />
            <p className="text-slate-600">Generating search links...</p>
          </CardContent>
        </Card>
      )}

      {/* Results */}
      {!loading && suggestions.length > 0 && (
        <div className="space-y-4">
          {/* Direct Search Button */}
          {directSearch && (
            <Button
              onClick={() => openLink(directSearch.url)}
              size="lg"
              className="w-full bg-red-600 hover:bg-red-700 text-white py-6 text-lg"
            >
              <Youtube className="h-6 w-6 mr-3" />
              {directSearch.title}
              <ExternalLink className="h-5 w-5 ml-3" />
            </Button>
          )}

          <h2 className="text-lg font-semibold text-slate-900">
            Search Suggestions
          </h2>
          
          <div className="grid gap-3">
            {suggestions.map((suggestion, index) => (
              <Card 
                key={index} 
                className="bg-white border-slate-200 hover:shadow-lg hover:border-orange-300 transition-all cursor-pointer group"
                onClick={() => openLink(suggestion.url)}
              >
                <CardContent className="py-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold text-slate-900 group-hover:text-orange-600 transition-colors">
                        {suggestion.title}
                      </h3>
                      <p className="text-sm text-slate-600 mt-1">
                        {suggestion.description}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 ml-4">
                      <Youtube className="h-5 w-5 text-red-500" />
                      <ExternalLink className="h-4 w-4 text-slate-400 group-hover:text-orange-500" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Empty state */}
      {!loading && suggestions.length === 0 && (
        <Card className="bg-gradient-to-br from-orange-50 to-rose-50 border-orange-200">
          <CardContent className="py-12 text-center">
            <Video className="h-12 w-12 text-orange-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-slate-900 mb-2">
              Find the Perfect Tutorial
            </h3>
            <p className="text-slate-600 max-w-md mx-auto">
              Search for a topic like "Google Classroom" or "Canva" and we'll 
              generate YouTube search links to help you find the best tutorials.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}