'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { 
  Mic, 
  MicOff, 
  Square, 
  Loader2, 
  Lock, 
  Sparkles, 
  Target, 
  TrendingUp, 
  Search,
  ChevronDown,
  ChevronUp,
  MessageSquare,
  Trophy,
  AlertCircle,
  ArrowRight,
  Calendar,
  Keyboard,
  Volume2
} from 'lucide-react';

interface AIReflectionCoachProps {
  isPro: boolean;
  userId: string;
}

interface Goal {
  id: string;
  title: string;
  status: string;
}

interface ProcessedReflection {
  summary: string;
  wins: string[] | string;
  challenges: string[] | string;
  next_steps: string[] | string;
  tags: string[];
  follow_up_questions: string[];
}

// Helper to safely convert string or array to array (handles JSON, bullet points, and arrays)
function toArray(input: string | string[] | undefined | null): string[] {
  if (!input) return [];
  if (Array.isArray(input)) return input;
  if (typeof input !== 'string') return [];
  
  // Try to parse as JSON first (new format)
  try {
    const parsed = JSON.parse(input);
    if (Array.isArray(parsed)) return parsed;
  } catch {
    // Not JSON, continue with bullet point parsing
  }
  
  // Split by bullet points (•), dashes, or newlines (legacy format)
  return input
    .split(/[•\-\n]/)
    .map(s => s.trim())
    .filter(s => s.length > 0);
}

// Support both snake_case and camelCase from API
interface ReflectionStats {
  total_reflections?: number;
  totalReflections?: number;
  avg_per_week?: number;
  avgPerWeek?: number;
  common_tags?: string[];
  commonTags?: string[];
  mood_distribution?: Record<string, number>;
  moodDistribution?: Record<string, number>;
}

interface SearchResult {
  id: string;
  summary: string;
  created_at: string;
  similarity: number;
}

// Helper to safely get stats values regardless of case
function getStatsValue(stats: ReflectionStats | null, snakeKey: keyof ReflectionStats, camelKey: keyof ReflectionStats): any {
  if (!stats) return undefined;
  return stats[snakeKey] ?? stats[camelKey];
}

export function AIReflectionCoach({ isPro, userId }: AIReflectionCoachProps) {
  // Recording state
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Input mode
  const [inputMode, setInputMode] = useState<'voice' | 'text'>('voice');
  const [textInput, setTextInput] = useState('');

  // Processing state
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [transcript, setTranscript] = useState('');

  // Metadata
  const [subject, setSubject] = useState('');
  const [className, setClassName] = useState('');
  const [mood, setMood] = useState('');
  const [selectedGoal, setSelectedGoal] = useState('');
  const [goals, setGoals] = useState<Goal[]>([]);

  // Results
  const [reflection, setReflection] = useState<ProcessedReflection | null>(null);
  const [showMetadata, setShowMetadata] = useState(false);

  // Insights
  const [stats, setStats] = useState<ReflectionStats | null>(null);
  const [insights, setInsights] = useState('');
  const [isLoadingInsights, setIsLoadingInsights] = useState(false);

  // Search
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [searchAnswer, setSearchAnswer] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  // Load goals on mount
  useEffect(() => {
    if (isPro) {
      fetchGoals();
      fetchInsights();
    }
  }, [isPro]);

  const fetchGoals = async () => {
    try {
      const response = await fetch('/api/goals?status=active');
      if (response.ok) {
        const data = await response.json();
        setGoals(data.goals || []);
      }
    } catch (error) {
      console.error('Failed to fetch goals:', error);
    }
  };

  const fetchInsights = async () => {
    setIsLoadingInsights(true);
    try {
      const response = await fetch('/api/ai/reflection-insights?period=30');
      if (response.ok) {
        const data = await response.json();
        setStats(data.stats || null);
        setInsights(data.insights || data.insightsSummary || '');
      }
    } catch (error) {
      console.error('Failed to fetch insights:', error);
    } finally {
      setIsLoadingInsights(false);
    }
  };

  // Voice recording functions
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : 'audio/mp4'
      });
      
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mediaRecorder.mimeType });
        setAudioBlob(blob);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start(1000);
      setIsRecording(true);
      setRecordingTime(0);
      setTranscript('');
      setReflection(null);

      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);

      toast.success('Recording started - speak your reflection');
    } catch (error) {
      console.error('Failed to start recording:', error);
      toast.error('Could not access microphone. Please check permissions.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }

      toast.success('Recording stopped');
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Transcribe audio
  const transcribeAudio = async () => {
    if (!audioBlob) {
      toast.error('No recording to transcribe');
      return;
    }

    setIsTranscribing(true);
    try {
      const formData = new FormData();
      formData.append('audio', audioBlob, 'reflection.webm');

      const response = await fetch('/api/ai/transcribe', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Transcription failed');
      }

      const data = await response.json();
      setTranscript(data.transcript);
      toast.success('Transcription complete!');
      
      processReflection(data.transcript);
    } catch (error) {
      console.error('Transcription error:', error);
      toast.error('Failed to transcribe audio. Please try again.');
    } finally {
      setIsTranscribing(false);
    }
  };

  // Process reflection with AI
  const processReflection = async (text: string) => {
    if (!text.trim()) {
      toast.error('No text to process');
      return;
    }

    setIsProcessing(true);
    try {
      const response = await fetch('/api/ai/reflection', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transcript: text,
          metadata: {
            subject: subject || undefined,
            class_name: className || undefined,
            mood: mood || undefined,
            goal_id: selectedGoal || undefined,
          },
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Processing failed');
      }

      const data = await response.json();
      setReflection(data.reflection);
      toast.success('Reflection processed!');
      
      // Refresh insights after new reflection
      fetchInsights();
    } catch (error) {
      console.error('Processing error:', error);
      toast.error('Failed to process reflection. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  // Handle text submission
  const handleTextSubmit = () => {
    if (!textInput.trim()) {
      toast.error('Please enter your reflection first');
      return;
    }
    setTranscript(textInput);
    processReflection(textInput);
  };

  // Search reflections
  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      toast.error('Please enter a search query');
      return;
    }

    setIsSearching(true);
    setSearchResults([]);
    setSearchAnswer('');

    try {
      const response = await fetch('/api/ai/reflection-insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: searchQuery }),
      });

      if (!response.ok) {
        throw new Error('Search failed');
      }

      const data = await response.json();
      setSearchResults(data.results || data.matches || []);
      setSearchAnswer(data.answer || '');
    } catch (error) {
      console.error('Search error:', error);
      toast.error('Search failed. Please try again.');
    } finally {
      setIsSearching(false);
    }
  };

  // If not pro, show upgrade prompt
  if (!isPro) {
    return (
      <Card className="bg-gradient-to-br from-orange-50 to-rose-50 border-orange-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-slate-900">
            <Sparkles className="h-5 w-5 text-orange-500" />
            AI Reflection Coach
            <Badge variant="secondary" className="ml-2 bg-orange-100 text-orange-700">
              <Lock className="h-3 w-3 mr-1" />
              Pro
            </Badge>
          </CardTitle>
          <CardDescription className="text-slate-700">
            Voice-powered daily reflections with AI insights
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <p className="text-sm text-slate-600">
              Upgrade to Pro to unlock AI-powered reflection coaching:
            </p>
            <ul className="text-sm text-slate-600 space-y-2">
              <li className="flex items-center gap-2">
                <Mic className="h-4 w-4 text-orange-500" />
                Voice recording & transcription
              </li>
              <li className="flex items-center gap-2">
                <Target className="h-4 w-4 text-orange-500" />
                AI-extracted wins, challenges, and next steps
              </li>
              <li className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-orange-500" />
                Pattern analysis across your teaching journey
              </li>
              <li className="flex items-center gap-2">
                <Search className="h-4 w-4 text-orange-500" />
                Search your reflection history
              </li>
            </ul>
            <Link href="/settings/subscription" className="block">
              <Button className="w-full bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600">
                Upgrade to Pro
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Get stats values safely (handles both snake_case and camelCase)
  const totalReflections = getStatsValue(stats, 'total_reflections', 'totalReflections') ?? 0;
  const avgPerWeek = getStatsValue(stats, 'avg_per_week', 'avgPerWeek') ?? 0;
  const commonTags = getStatsValue(stats, 'common_tags', 'commonTags') ?? [];

  return (
    <div className="space-y-6">
      {/* Main Recording Card */}
      <Card className="bg-gradient-to-br from-orange-50 to-rose-50 border-orange-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-slate-900">
            <Sparkles className="h-5 w-5 text-orange-500" />
            AI Reflection Coach
          </CardTitle>
          <CardDescription className="text-slate-700">
            Record or type your daily teaching reflection
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Input Mode Toggle */}
          <div className="flex gap-2">
            <Button
              variant={inputMode === 'voice' ? 'default' : 'outline'}
              onClick={() => setInputMode('voice')}
              className={inputMode === 'voice' ? 'bg-orange-500 hover:bg-orange-600 text-white' : 'bg-white border-orange-300 text-slate-700 hover:bg-orange-50'}
            >
              <Volume2 className="h-4 w-4 mr-2" />
              Voice
            </Button>
            <Button
              variant={inputMode === 'text' ? 'default' : 'outline'}
              onClick={() => setInputMode('text')}
              className={inputMode === 'text' ? 'bg-orange-500 hover:bg-orange-600 text-white' : 'bg-white border-orange-300 text-slate-700 hover:bg-orange-50'}
            >
              <Keyboard className="h-4 w-4 mr-2" />
              Type
            </Button>
          </div>

          {/* Voice Recording Mode */}
          {inputMode === 'voice' && !reflection && (
            <div className="space-y-4">
              {!audioBlob && !isRecording && (
                <Button
                  onClick={startRecording}
                  className="w-full h-24 bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600"
                >
                  <Mic className="h-8 w-8 mr-3" />
                  <span className="text-lg">Start Recording</span>
                </Button>
              )}

              {isRecording && (
                <div className="space-y-4">
                  <div className="flex items-center justify-center gap-4 p-6 bg-red-50 rounded-lg border border-red-200">
                    <div className="animate-pulse">
                      <MicOff className="h-8 w-8 text-red-500" />
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-red-600">{formatTime(recordingTime)}</p>
                      <p className="text-sm text-red-500">Recording...</p>
                    </div>
                  </div>
                  <Button
                    onClick={stopRecording}
                    variant="destructive"
                    className="w-full"
                  >
                    <Square className="h-4 w-4 mr-2" />
                    Stop Recording
                  </Button>
                </div>
              )}

              {audioBlob && !isRecording && !transcript && (
                <div className="space-y-4">
                  <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                    <p className="text-green-700 font-medium">Recording saved ({formatTime(recordingTime)})</p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      onClick={transcribeAudio}
                      disabled={isTranscribing}
                      className="flex-1 bg-orange-500 hover:bg-orange-600"
                    >
                      {isTranscribing ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Transcribing...
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-4 w-4 mr-2" />
                          Process Reflection
                        </>
                      )}
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        setAudioBlob(null);
                        setRecordingTime(0);
                      }}
                      className="bg-white border-orange-300 text-slate-700 hover:bg-orange-50"
                    >
                      Re-record
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Text Input Mode */}
          {inputMode === 'text' && !reflection && (
            <div className="space-y-4">
              <Textarea
                placeholder="How did your teaching day go? What worked well? What challenges did you face?"
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                className="min-h-[150px] bg-white border-orange-200 text-slate-900 placeholder:text-slate-400"
              />
              <Button
                onClick={handleTextSubmit}
                disabled={isProcessing || !textInput.trim()}
                className="w-full bg-orange-500 hover:bg-orange-600"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 mr-2" />
                    Process Reflection
                  </>
                )}
              </Button>
            </div>
          )}

          {/* Optional Metadata */}
          {!reflection && (
            <div className="pt-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowMetadata(!showMetadata)}
                className="text-slate-600 hover:text-slate-900 hover:bg-orange-100"
              >
                {showMetadata ? <ChevronUp className="h-4 w-4 mr-2" /> : <ChevronDown className="h-4 w-4 mr-2" />}
                Add context (optional)
              </Button>
              
              {showMetadata && (
                <div className="grid grid-cols-2 gap-4 mt-4">
                  <div>
                    <label className="text-sm text-slate-600">Subject</label>
                    <Input
                      placeholder="e.g., Math"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="bg-white border-orange-200 text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="text-sm text-slate-600">Class</label>
                    <Input
                      placeholder="e.g., 3rd Grade"
                      value={className}
                      onChange={(e) => setClassName(e.target.value)}
                      className="bg-white border-orange-200 text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="text-sm text-slate-600">Mood</label>
                    <Select value={mood} onValueChange={setMood}>
                      <SelectTrigger aria-label="Selection" className="bg-white border-orange-200 text-slate-900">
                        <SelectValue placeholder="How do you feel?" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="great">😊 Great</SelectItem>
                        <SelectItem value="good">🙂 Good</SelectItem>
                        <SelectItem value="okay">😐 Okay</SelectItem>
                        <SelectItem value="challenging">😓 Challenging</SelectItem>
                        <SelectItem value="difficult">😫 Difficult</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  {goals.length > 0 && (
                    <div>
                      <label className="text-sm text-slate-600">Related Goal</label>
                      <Select value={selectedGoal} onValueChange={setSelectedGoal}>
                        <SelectTrigger aria-label="Selection" className="bg-white border-orange-200 text-slate-900">
                          <SelectValue placeholder="Link to goal" />
                        </SelectTrigger>
                        <SelectContent>
                          {goals.map((goal) => (
                            <SelectItem key={goal.id} value={goal.id}>
                              {goal.title}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Processing Indicator */}
      {isProcessing && (
        <Card className="bg-orange-50 border-orange-200">
          <CardContent className="py-8">
            <div className="flex flex-col items-center gap-4">
              <Loader2 className="h-8 w-8 text-orange-500 animate-spin" />
              <p className="text-orange-700 font-medium">Analyzing your reflection...</p>
              <p className="text-sm text-orange-600">Finding wins, challenges, and next steps</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Processed Reflection Results */}
      {reflection && (
        <Card className="bg-white/80 backdrop-blur-sm border-orange-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-slate-900">
              <MessageSquare className="h-5 w-5 text-orange-500" />
              Today's Reflection
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Summary */}
            <div>
              <h4 className="font-medium text-gray-700 mb-2">Summary</h4>
              <p className="text-gray-600">{reflection.summary}</p>
            </div>

            {/* Wins */}
            {reflection.wins && toArray(reflection.wins).length > 0 && (
              <div>
                <h4 className="font-medium text-green-700 mb-2 flex items-center gap-2">
                  <Trophy className="h-4 w-4" />
                  Wins
                </h4>
                <ul className="space-y-2">
                  {toArray(reflection.wins).map((win, i) => (
                    <li key={i} className="flex items-start gap-2 text-gray-600">
                      <span className="text-green-500 mt-1">✓</span>
                      {win}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Challenges */}
            {reflection.challenges && toArray(reflection.challenges).length > 0 && (
              <div>
                <h4 className="font-medium text-amber-700 mb-2 flex items-center gap-2">
                  <AlertCircle className="h-4 w-4" />
                  Challenges
                </h4>
                <ul className="space-y-2">
                  {toArray(reflection.challenges).map((challenge, i) => (
                    <li key={i} className="flex items-start gap-2 text-gray-600">
                      <span className="text-amber-500 mt-1">•</span>
                      {challenge}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Next Steps */}
            {reflection.next_steps && toArray(reflection.next_steps).length > 0 && (
              <div>
                <h4 className="font-medium text-blue-700 mb-2 flex items-center gap-2">
                  <ArrowRight className="h-4 w-4" />
                  Next Steps
                </h4>
                <ul className="space-y-2">
                  {toArray(reflection.next_steps).map((step, i) => (
                    <li key={i} className="flex items-start gap-2 text-gray-600">
                      <span className="text-blue-500 mt-1">→</span>
                      {step}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Tags */}
            {reflection.tags && reflection.tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {reflection.tags.map((tag, i) => (
                  <Badge key={i} variant="secondary" className="bg-orange-100 text-orange-700">
                    {tag}
                  </Badge>
                ))}
              </div>
            )}

            {/* Follow-up Questions */}
            {reflection.follow_up_questions && reflection.follow_up_questions.length > 0 && (
              <div className="p-4 bg-purple-50 rounded-lg">
                <h4 className="font-medium text-purple-700 mb-3">Questions to Consider</h4>
                <ul className="space-y-2">
                  {reflection.follow_up_questions.map((q, i) => (
                    <li key={i} className="text-purple-600 text-sm">• {q}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* New Reflection Button */}
            <Button
              variant="outline"
              onClick={() => {
                setReflection(null);
                setTranscript('');
                setTextInput('');
                setAudioBlob(null);
                setRecordingTime(0);
              }}
              className="w-full bg-white border-orange-300 text-slate-700 hover:bg-orange-50"
            >
              <Mic className="h-4 w-4 mr-2" />
              Record Another Reflection
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Insights Card */}
      <Card className="bg-white/80 backdrop-blur-sm border-orange-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-slate-900">
            <TrendingUp className="h-5 w-5 text-orange-500" />
            Your Teaching Journey
          </CardTitle>
          <CardDescription className="text-slate-600">Patterns and insights from your reflections</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoadingInsights ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-orange-500" />
            </div>
          ) : stats ? (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <div className="text-2xl font-bold text-orange-600">{totalReflections}</div>
                  <div className="text-xs text-gray-500">Total Reflections</div>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <div className="text-2xl font-bold text-orange-600">
                    {typeof avgPerWeek === 'number' ? avgPerWeek.toFixed(1) : '0.0'}
                  </div>
                  <div className="text-xs text-gray-500">Per Week (avg)</div>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <div className="text-2xl font-bold text-orange-600">{commonTags.length}</div>
                  <div className="text-xs text-gray-500">Topics Tracked</div>
                </div>
              </div>

              {commonTags.length > 0 && (
                <div>
                  <p className="text-sm text-gray-500 mb-2">Common themes:</p>
                  <div className="flex flex-wrap gap-2">
                    {commonTags.slice(0, 8).map((tag: string, i: number) => (
                      <Badge key={i} variant="outline" className="border-orange-300 text-slate-700">{tag}</Badge>
                    ))}
                  </div>
                </div>
              )}

              {insights && (
                <div className="p-4 bg-orange-50 rounded-lg">
                  <p className="text-sm text-orange-800">{insights}</p>
                </div>
              )}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-4">
              Start recording reflections to see your insights here
            </p>
          )}
        </CardContent>
      </Card>

      {/* Search Card */}
      <Card className="bg-white/80 backdrop-blur-sm border-orange-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-slate-900">
            <Search className="h-5 w-5 text-orange-500" />
            Search Your Journey
          </CardTitle>
          <CardDescription className="text-slate-600">
            Ask questions about your past reflections
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input
              placeholder="e.g., When did I start struggling with reading groups?"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              className="bg-white border-orange-200 text-slate-900 placeholder:text-slate-400"
            />
            <Button 
              onClick={handleSearch} 
              disabled={isSearching}
              className="bg-orange-500 hover:bg-orange-600"
            >
              {isSearching ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
            </Button>
          </div>

          {searchAnswer && (
            <div className="p-4 bg-blue-50 rounded-lg">
              <p className="text-blue-800">{searchAnswer}</p>
            </div>
          )}

          {searchResults.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm text-gray-500">Related reflections:</p>
              {searchResults.map((result) => (
                <div key={result.id} className="p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-2 text-xs text-gray-400 mb-1">
                    <Calendar className="h-3 w-3" />
                    {new Date(result.created_at).toLocaleDateString()}
                  </div>
                  <p className="text-sm text-gray-600">{result.summary}</p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
