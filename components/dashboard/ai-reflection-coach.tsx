'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/use-toast';
import { readSSEStream } from '@/lib/ai/stream-client';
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
  /**
   * Whether this teacher is subscribed (or trialing) at all. There is one
   * plan, so this is never a question of tier — monthly and yearly customers
   * both get the coach.
   */
  hasAccess: boolean;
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

// Helper to safely convert string or array to array (handles both old and new data formats)
function toArray(input: string | string[] | undefined | null): string[] {
  if (!input) return [];
  if (Array.isArray(input)) return input;
  if (typeof input !== 'string') return [];
  // Split by bullet points (•), dashes, or newlines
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

// Typed helpers to access stats regardless of snake_case vs camelCase key
function getNumberStat(stats: ReflectionStats | null, snakeKey: 'total_reflections' | 'avg_per_week', camelKey: 'totalReflections' | 'avgPerWeek'): number {
  if (!stats) return 0;
  return (stats[snakeKey] ?? stats[camelKey] ?? 0) as number;
}
function getTagsStat(stats: ReflectionStats | null): string[] {
  if (!stats) return [];
  return (stats.common_tags ?? stats.commonTags ?? []) as string[];
}

export function AIReflectionCoach({ hasAccess, userId }: AIReflectionCoachProps) {
  const { toast } = useToast();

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
    if (hasAccess) {
      fetchGoals();
      fetchInsights();
    }
  }, [hasAccess]);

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
        const text = await readSSEStream(response);
        const data = JSON.parse(text);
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

      toast({ title: 'Recording started - speak your reflection' });
    } catch (error) {
      console.error('Failed to start recording:', error);
      toast({ title: 'Could not access microphone. Please check permissions.', variant: 'destructive' });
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

      toast({ title: 'Recording stopped' });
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
      toast({ title: 'No recording to transcribe', variant: 'destructive' });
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
      toast({ title: 'Transcription complete!' });
      
      processReflection(data.transcript);
    } catch (error) {
      console.error('Transcription error:', error);
      toast({ title: 'Failed to transcribe audio. Please try again.', variant: 'destructive' });
    } finally {
      setIsTranscribing(false);
    }
  };

  // Process reflection with AI
  const processReflection = async (text: string) => {
    if (!text.trim()) {
      toast({ title: 'No text to process', variant: 'destructive' });
      return;
    }

    setIsProcessing(true);
    try {
      const response = await fetch('/api/ai/reflection', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transcript: text,
          subject: subject || undefined,
          className: className || undefined,
          mood: mood || undefined,
          goalId: selectedGoal || undefined,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Processing failed');
      }

      const streamedText = await readSSEStream(response);
      const data = JSON.parse(streamedText);
      setReflection(data.reflection);
      toast({ title: 'Reflection processed!' });
      
      // Refresh insights after new reflection
      fetchInsights();
    } catch (error) {
      console.error('Processing error:', error);
      toast({ title: 'Failed to process reflection. Please try again.', variant: 'destructive' });
    } finally {
      setIsProcessing(false);
    }
  };

  // Handle text submission
  const handleTextSubmit = () => {
    if (!textInput.trim()) {
      toast({ title: 'Please enter your reflection first', variant: 'destructive' });
      return;
    }
    setTranscript(textInput);
    processReflection(textInput);
  };

  // Search reflections
  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      toast({ title: 'Please enter a search query', variant: 'destructive' });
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

      const text = await readSSEStream(response);
      const data = JSON.parse(text);
      setSearchResults(data.results || data.matches || []);
      setSearchAnswer(data.answer || '');
    } catch (error) {
      console.error('Search error:', error);
      toast({ title: 'Search failed. Please try again.', variant: 'destructive' });
    } finally {
      setIsSearching(false);
    }
  };

  // Not subscribed (and not trialing) — show the subscribe prompt.
  if (!hasAccess) {
    return (
      <Card className="bg-white">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-slate-900">
            <Sparkles className="h-5 w-5 text-blue-500" />
            AI Reflection Coach
            <Badge variant="secondary" className="ml-2 bg-blue-100 text-blue-700">
              <Lock className="h-3 w-3 mr-1" />
              Locked
            </Badge>
          </CardTitle>
          <CardDescription className="text-slate-700">
            Voice-powered daily reflections with AI insights
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <p className="text-sm text-slate-600">
              Subscribe to unlock AI-powered reflection coaching:
            </p>
            <ul className="text-sm text-slate-600 space-y-2">
              <li className="flex items-center gap-2">
                <Mic className="h-4 w-4 text-blue-500" />
                Voice recording & transcription
              </li>
              <li className="flex items-center gap-2">
                <Target className="h-4 w-4 text-blue-500" />
                AI-extracted wins, challenges, and next steps
              </li>
              <li className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-blue-500" />
                Pattern analysis across your teaching journey
              </li>
              <li className="flex items-center gap-2">
                <Search className="h-4 w-4 text-blue-500" />
                Search your reflection history
              </li>
            </ul>
            <Link href="/settings/subscription" className="block">
              <Button className="w-full bg-gradient-to-r from-blue-500 to-sky-500 hover:from-blue-600 hover:to-sky-600">
                See subscription options
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Get stats values safely (handles both snake_case and camelCase)
  const totalReflections = getNumberStat(stats, 'total_reflections', 'totalReflections');
  const avgPerWeek = getNumberStat(stats, 'avg_per_week', 'avgPerWeek');
  const commonTags = getTagsStat(stats);

  return (
    <div className="space-y-6">
      {/* Main Recording Card */}
      <Card className="bg-white">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-1.5 text-[13px] font-semibold text-slate-900">
            <Sparkles className="h-3.5 w-3.5 text-blue-500" />
            AI Reflection Coach
          </CardTitle>
          <CardDescription className="text-[11px] text-slate-700">
            Record or type your daily teaching reflection
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2.5 pt-0">
          {/* Input Mode Toggle */}
          <div className="flex gap-1.5">
            <Button
              size="sm"
              variant={inputMode === 'voice' ? 'default' : 'outline'}
              onClick={() => setInputMode('voice')}
              className={`h-7 text-xs px-2.5 ${inputMode === 'voice' ? 'bg-blue-500 hover:bg-blue-600 text-white' : 'bg-white border-blue-300 text-slate-700 hover:bg-blue-50'}`}
            >
              <Volume2 className="h-3 w-3 mr-1.5" />
              Voice
            </Button>
            <Button
              size="sm"
              variant={inputMode === 'text' ? 'default' : 'outline'}
              onClick={() => setInputMode('text')}
              className={`h-7 text-xs px-2.5 ${inputMode === 'text' ? 'bg-blue-500 hover:bg-blue-600 text-white' : 'bg-white border-blue-300 text-slate-700 hover:bg-blue-50'}`}
            >
              <Keyboard className="h-3 w-3 mr-1.5" />
              Type
            </Button>
          </div>

          {/* Voice Recording Mode */}
          {inputMode === 'voice' && !reflection && (
            <div className="space-y-2">
              {!audioBlob && !isRecording && (
                <Button
                  onClick={startRecording}
                  className="w-full h-9 text-sm bg-[#1e3a5f] hover:bg-[#2a4f7a]"
                >
                  <Mic className="h-3.5 w-3.5 mr-2" />
                  Start Recording
                </Button>
              )}

              {isRecording && (
                <div className="space-y-2">
                  <div className="flex items-center justify-center gap-3 p-3 bg-red-50 rounded-lg border border-red-200">
                    <div className="animate-pulse">
                      <MicOff className="h-4 w-4 text-red-500" />
                    </div>
                    <div className="text-center">
                      <p className="text-base font-bold text-red-600">{formatTime(recordingTime)}</p>
                      <p className="text-xs text-red-500">Recording...</p>
                    </div>
                  </div>
                  <Button
                    onClick={stopRecording}
                    variant="destructive"
                    size="sm"
                    className="w-full h-8 text-xs"
                  >
                    <Square className="h-3 w-3 mr-1.5" />
                    Stop Recording
                  </Button>
                </div>
              )}

              {audioBlob && !isRecording && !transcript && (
                <div className="space-y-2">
                  <div className="p-2.5 bg-green-50 rounded-lg border border-green-200">
                    <p className="text-xs text-green-700 font-medium">Recording saved ({formatTime(recordingTime)})</p>
                  </div>
                  <div className="flex gap-1.5">
                    <Button
                      onClick={transcribeAudio}
                      disabled={isTranscribing}
                      size="sm"
                      className="flex-1 h-8 text-xs bg-[#1e3a5f] hover:bg-[#2a4f7a]"
                    >
                      {isTranscribing ? (
                        <>
                          <Loader2 className="h-3 w-3 mr-1.5 animate-spin" />
                          Transcribing...
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-3 w-3 mr-1.5" />
                          Process Reflection
                        </>
                      )}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setAudioBlob(null);
                        setRecordingTime(0);
                      }}
                      className="h-8 text-xs bg-white border-blue-300 text-slate-700 hover:bg-blue-50"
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
            <div className="space-y-2">
              <Textarea
                placeholder="How did your teaching day go? What worked well? What challenges did you face?"
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                className="min-h-[72px] text-sm bg-white border-blue-200 text-slate-900 placeholder:text-slate-400"
              />
              <Button
                onClick={handleTextSubmit}
                disabled={isProcessing || !textInput.trim()}
                size="sm"
                className="w-full h-8 text-xs bg-[#1e3a5f] hover:bg-[#2a4f7a]"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="h-3 w-3 mr-1.5 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3 w-3 mr-1.5" />
                    Process Reflection
                  </>
                )}
              </Button>
            </div>
          )}

          {/* Optional Metadata */}
          {!reflection && (
            <div className="pt-0">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowMetadata(!showMetadata)}
                className="h-7 text-xs text-slate-500 hover:text-slate-900 hover:bg-blue-100 px-1"
              >
                {showMetadata ? <ChevronUp className="h-3 w-3 mr-1" /> : <ChevronDown className="h-3 w-3 mr-1" />}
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
                      className="bg-white border-blue-200 text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="text-sm text-slate-600">Class</label>
                    <Input
                      placeholder="e.g., 3rd Grade"
                      value={className}
                      onChange={(e) => setClassName(e.target.value)}
                      className="bg-white border-blue-200 text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="text-sm text-slate-600">Mood</label>
                    <Select value={mood} onValueChange={setMood}>
                      <SelectTrigger aria-label="Selection" className="bg-white border-blue-200 text-slate-900">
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
                        <SelectTrigger aria-label="Selection" className="bg-white border-blue-200 text-slate-900">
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
        <Card className="bg-blue-50">
          <CardContent className="py-8">
            <div className="flex flex-col items-center gap-4">
              <Loader2 className="h-8 w-8 text-blue-500 animate-spin" />
              <p className="text-blue-700 font-medium">Analyzing your reflection...</p>
              <p className="text-sm text-blue-600">Finding wins, challenges, and next steps</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Processed Reflection Results */}
      {reflection && (
        <Card className="bg-white/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-slate-900">
              <MessageSquare className="h-5 w-5 text-blue-500" />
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
                  <Badge key={i} variant="secondary" className="bg-blue-100 text-blue-700">
                    {tag}
                  </Badge>
                ))}
              </div>
            )}

            {/* Follow-up Questions */}
            {reflection.follow_up_questions && reflection.follow_up_questions.length > 0 && (
              <div className="p-4 bg-blue-50 rounded-lg">
                <h4 className="font-medium text-blue-700 mb-3">Questions to Consider</h4>
                <ul className="space-y-2">
                  {reflection.follow_up_questions.map((q, i) => (
                    <li key={i} className="text-blue-700 text-sm">• {q}</li>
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
              className="w-full bg-white border-blue-300 text-slate-700 hover:bg-blue-50"
            >
              <Mic className="h-4 w-4 mr-2" />
              Record Another Reflection
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Insights Card */}
      <Card className="bg-white/80 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-slate-900">
            <TrendingUp className="h-5 w-5 text-blue-500" />
            Your Teaching Journey
          </CardTitle>
          <CardDescription className="text-slate-600">Patterns and insights from your reflections</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoadingInsights ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-blue-500" />
            </div>
          ) : stats ? (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">{totalReflections}</div>
                  <div className="text-xs text-gray-500">Total Reflections</div>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">
                    {typeof avgPerWeek === 'number' ? avgPerWeek.toFixed(1) : '0.0'}
                  </div>
                  <div className="text-xs text-gray-500">Per Week (avg)</div>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">{commonTags.length}</div>
                  <div className="text-xs text-gray-500">Topics Tracked</div>
                </div>
              </div>

              {commonTags.length > 0 && (
                <div>
                  <p className="text-sm text-gray-500 mb-2">Common themes:</p>
                  <div className="flex flex-wrap gap-2">
                    {commonTags.slice(0, 8).map((tag: string, i: number) => (
                      <Badge key={i} variant="outline" className="border-blue-300 text-slate-700">{tag}</Badge>
                    ))}
                  </div>
                </div>
              )}

              {insights && (
                <div className="p-4 bg-blue-50 rounded-lg">
                  <p className="text-sm text-blue-800">{insights}</p>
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
      <Card className="bg-white/80 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-slate-900">
            <Search className="h-5 w-5 text-blue-500" />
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
              className="bg-white border-blue-200 text-slate-900 placeholder:text-slate-400"
            />
            <Button 
              onClick={handleSearch} 
              disabled={isSearching}
              className="bg-blue-500 hover:bg-blue-600"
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
