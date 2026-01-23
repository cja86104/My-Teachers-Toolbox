'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useToast } from '@/components/ui/use-toast'
import { Search, Sparkles, RefreshCw, Copy, Check, BookOpen, Lightbulb, AlertCircle, ExternalLink } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

interface Standard {
  code: string
  text: string
  grade: string
  subject: string
  category?: string
  kid_friendly?: string
  teaching_tips?: string[]
}

interface SearchResult {
  state: string
  framework: string
  standards: Standard[]
  notes?: string
  source_info?: string
  usage?: {
    input_tokens: number
    output_tokens: number
    processing_time_ms: number
  }
}

interface StateInfo {
  value: string
  label: string
  framework: string
  abbreviation: string
}

const GRADE_LEVELS = [
  { value: 'K', label: 'Kindergarten' },
  { value: '1', label: '1st Grade' },
  { value: '2', label: '2nd Grade' },
  { value: '3', label: '3rd Grade' },
  { value: '4', label: '4th Grade' },
  { value: '5', label: '5th Grade' },
]

const SUBJECTS = [
  { value: 'math', label: 'Mathematics' },
  { value: 'reading', label: 'Reading / English Language Arts' },
  { value: 'writing', label: 'Writing' },
  { value: 'science', label: 'Science' },
  { value: 'social_studies', label: 'Social Studies / History' },
]

interface StandardsSearchProps {
  defaultState?: string
  defaultGradeLevel?: string
}

export function StandardsSearch({ defaultState, defaultGradeLevel }: StandardsSearchProps) {
  const [states, setStates] = useState<StateInfo[]>([])
  const [selectedState, setSelectedState] = useState(defaultState || '')
  const [selectedGrade, setSelectedGrade] = useState(defaultGradeLevel || 'all')
  const [selectedSubject, setSelectedSubject] = useState('all')
  const [topic, setTopic] = useState('')
  const [specificRequest, setSpecificRequest] = useState('')
  const [loading, setLoading] = useState(false)
  const [loadingStates, setLoadingStates] = useState(true)
  const [result, setResult] = useState<SearchResult | null>(null)
  const [copiedCode, setCopiedCode] = useState<string | null>(null)
  const { toast } = useToast()

  // Load states list
  useEffect(() => {
    async function loadStates() {
      try {
        const response = await fetch('/api/standards/search')
        const data = await response.json()
        setStates(data.states || [])
      } catch (error) {
        console.error('Error loading states:', error)
      } finally {
        setLoadingStates(false)
      }
    }
    loadStates()
  }, [])

  const selectedStateInfo = states.find(s => s.value === selectedState)

  const handleSearch = async () => {
    if (!selectedState) {
      toast({
        title: 'State Required',
        description: 'Please select your state to search for accurate standards',
        variant: 'destructive',
      })
      return
    }

    setLoading(true)
    setResult(null)

    try {
      const response = await fetch('/api/standards/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          state: selectedState,
          grade_level: selectedGrade !== 'all' ? selectedGrade : undefined,
          subject: selectedSubject !== 'all' ? selectedSubject : undefined,
          topic: topic || undefined,
          specific_request: specificRequest || undefined,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to search standards')
      }

      setResult(data)
      toast({
        title: 'Standards Found',
        description: `Found ${data.standards?.length || 0} ${data.framework} standards`,
      })
    } catch (error) {
      console.error('Error searching standards:', error)
      toast({
        title: 'Search Error',
        description: error instanceof Error ? error.message : 'Failed to search standards',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleCopy = (standard: Standard) => {
    const text = `${standard.code}: ${standard.text}`
    navigator.clipboard.writeText(text)
    setCopiedCode(standard.code)
    toast({
      title: 'Copied!',
      description: 'Standard copied to clipboard',
    })
    setTimeout(() => setCopiedCode(null), 2000)
  }

  const handleCopyAll = () => {
    if (!result?.standards) return
    const text = result.standards
      .map(s => `${s.code}: ${s.text}`)
      .join('\n\n')
    navigator.clipboard.writeText(text)
    toast({
      title: 'All Standards Copied!',
      description: `${result.standards.length} standards copied to clipboard`,
    })
  }

  return (
    <div className="space-y-6">
      {/* Search Form */}
      <Card className="bg-white/60 backdrop-blur-sm border-slate-200">
        <CardHeader>
          <CardTitle className="text-slate-900 flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-orange-500" />
            AI Standards Search
          </CardTitle>
          <CardDescription className="text-slate-600">
            Search for accurate, up-to-date educational standards for your state
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* State Selection - REQUIRED */}
          <div className="space-y-2">
            <Label className="text-slate-700 font-medium">
              State <span className="text-red-500">*</span>
            </Label>
            <Select value={selectedState} onValueChange={setSelectedState} disabled={loadingStates}>
              <SelectTrigger aria-label="Filter" className="bg-white border-slate-200 text-slate-900">
                <SelectValue placeholder={loadingStates ? "Loading states..." : "Select your state"} />
              </SelectTrigger>
              <SelectContent className="max-h-[300px]">
                {states.map((state) => (
                  <SelectItem key={state.value} value={state.value}>
                    {state.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {selectedStateInfo && (
              <p className="text-sm text-slate-500">
                Framework: <span className="font-medium text-slate-700">{selectedStateInfo.framework}</span>
              </p>
            )}
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {/* Grade Level */}
            <div className="space-y-2">
              <Label className="text-slate-700">Grade Level</Label>
              <Select value={selectedGrade} onValueChange={setSelectedGrade}>
                <SelectTrigger aria-label="Filter" className="bg-white border-slate-200 text-slate-900">
                  <SelectValue placeholder="All grades" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All grades (K-5)</SelectItem>
                  {GRADE_LEVELS.map((grade) => (
                    <SelectItem key={grade.value} value={grade.value}>
                      {grade.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Subject */}
            <div className="space-y-2">
              <Label className="text-slate-700">Subject</Label>
              <Select value={selectedSubject} onValueChange={setSelectedSubject}>
                <SelectTrigger aria-label="Filter" className="bg-white border-slate-200 text-slate-900">
                  <SelectValue placeholder="All subjects" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All subjects</SelectItem>
                  {SUBJECTS.map((subject) => (
                    <SelectItem key={subject.value} value={subject.value}>
                      {subject.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Topic/Concept */}
          <div className="space-y-2">
            <Label className="text-slate-700">Topic or Concept (optional)</Label>
            <Input
              placeholder="e.g., fractions, main idea, water cycle, American Revolution"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="bg-white border-slate-200 text-slate-900"
            />
          </div>

          {/* Specific Request */}
          <div className="space-y-2">
            <Label className="text-slate-700">Additional Details (optional)</Label>
            <Textarea
              placeholder="e.g., I need standards for a unit on multiplication with arrays, or standards that cover both reading comprehension and writing"
              value={specificRequest}
              onChange={(e) => setSpecificRequest(e.target.value)}
              rows={2}
              className="bg-white border-slate-200 text-slate-900"
            />
          </div>

          <Button
            onClick={handleSearch}
            disabled={loading || !selectedState}
            className="w-full bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white"
          >
            {loading ? (
              <>
                <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                Searching Standards...
              </>
            ) : (
              <>
                <Search className="mr-2 h-4 w-4" />
                Search {selectedStateInfo?.abbreviation || ''} Standards
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Results */}
      {result && (
        <div className="space-y-4">
          {/* Results Header */}
          <Card className="bg-gradient-to-r from-orange-50 to-rose-50 border-orange-200">
            <CardContent className="py-4">
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div>
                  <h3 className="font-semibold text-slate-900">{result.framework}</h3>
                  <p className="text-sm text-slate-600">
                    Found {result.standards?.length || 0} standards for {result.state}
                  </p>
                </div>
                {result.standards && result.standards.length > 0 && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleCopyAll}
                    className="border-orange-300 text-orange-700 hover:bg-orange-100"
                  >
                    <Copy className="h-4 w-4 mr-2" />
                    Copy All
                  </Button>
                )}
              </div>
              {result.source_info && (
                <p className="text-xs text-slate-500 mt-2 flex items-center gap-1">
                  <ExternalLink className="h-3 w-3" />
                  {result.source_info}
                </p>
              )}
            </CardContent>
          </Card>

          {/* Notes */}
          {result.notes && (
            <Card className="bg-amber-50 border-amber-200">
              <CardContent className="py-3">
                <div className="flex items-start gap-2">
                  <AlertCircle className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
                  <p className="text-sm text-amber-800">{result.notes}</p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Standards List */}
          {result.standards && result.standards.length > 0 ? (
            <div className="space-y-3">
              {result.standards.map((standard, index) => (
                <Card key={index} className="bg-white/60 backdrop-blur-sm border-slate-200 hover:shadow-md transition-shadow">
                  <CardContent className="py-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-2 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold text-slate-900 text-lg">{standard.code}</span>
                          {standard.grade && (
                            <Badge variant="outline" className="text-xs border-slate-300">
                              Grade {standard.grade}
                            </Badge>
                          )}
                          {standard.subject && (
                            <Badge className="text-xs bg-blue-100 text-blue-700 border-blue-200 border">
                              {standard.subject}
                            </Badge>
                          )}
                          {standard.category && (
                            <Badge variant="secondary" className="text-xs bg-slate-100 text-slate-600">
                              {standard.category}
                            </Badge>
                          )}
                        </div>
                        <p className="text-slate-700 leading-relaxed">{standard.text}</p>
                        
                        {/* Kid Friendly Version */}
                        {standard.kid_friendly && (
                          <div className="mt-3 bg-orange-50 rounded-lg p-3 border border-orange-100">
                            <div className="flex items-center gap-2 mb-1">
                              <BookOpen className="h-4 w-4 text-orange-500" />
                              <span className="text-sm font-medium text-orange-800">Kid-Friendly Version</span>
                            </div>
                            <p className="text-sm text-slate-700 italic">&ldquo;{standard.kid_friendly}&rdquo;</p>
                          </div>
                        )}

                        {/* Teaching Tips */}
                        {standard.teaching_tips && standard.teaching_tips.length > 0 && (
                          <div className="mt-3 bg-amber-50 rounded-lg p-3 border border-amber-100">
                            <div className="flex items-center gap-2 mb-2">
                              <Lightbulb className="h-4 w-4 text-amber-500" />
                              <span className="text-sm font-medium text-amber-800">Teaching Tips</span>
                            </div>
                            <ul className="space-y-1">
                              {standard.teaching_tips.map((tip, tipIndex) => (
                                <li key={tipIndex} className="text-sm text-slate-700 flex items-start gap-2">
                                  <span className="text-amber-500 mt-0.5">•</span>
                                  <span>{tip}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                      
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleCopy(standard)}
                        className="text-slate-500 hover:text-slate-700 hover:bg-slate-100 shrink-0"
                      >
                        {copiedCode === standard.code ? (
                          <Check className="h-4 w-4 text-green-600" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="bg-white/60 backdrop-blur-sm border-slate-200">
              <CardContent className="py-12 text-center">
                <Search className="h-12 w-12 mx-auto mb-4 text-slate-300" />
                <p className="text-slate-600">No standards found for your search criteria.</p>
                <p className="text-sm text-slate-500">Try adjusting your filters or topic.</p>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Empty State */}
      {!result && !loading && (
        <Card className="bg-white/60 backdrop-blur-sm border-slate-200">
          <CardContent className="py-12 text-center">
            <BookOpen className="h-12 w-12 mx-auto mb-4 text-slate-300" />
            <h3 className="text-lg font-medium text-slate-700 mb-2">Search for Standards</h3>
            <p className="text-slate-500 max-w-md mx-auto">
              Select your state and search criteria above to find accurate, up-to-date educational standards specific to your state&apos;s framework.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
