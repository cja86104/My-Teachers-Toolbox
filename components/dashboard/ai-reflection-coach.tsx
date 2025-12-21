'use client';

import { useState, useRef, useEffect } from 'react';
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
  wins: string[];
  challenges: string[];
  next_steps: string[];
  tags: string[];
  follow_up_questions: string[];
}

interface ReflectionStats {
  total_reflections: number;
  avg_per_week: number;
  common_tags: string[];
  mood_distribution: Record<string, number>;
}

interface SearchResult {
  id: string;
  summary: string;
  created_at: string;
  similarity: number;
}

export default function AIReflectionCoach({ isPro, userId }: AIReflectionCoachProps) {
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
      const response = await fetch('/api/ai/goals?status=active');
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
      const response = await fetch('/api/ai/reflection-insights?days=30');
      if (response.ok) {
        const data = await response.json();
        setStats(data.stats);
        setInsights(data.insights || '');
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

      mediaRecorder.start(1000); // Collect data every second
      setIsRecording(true);
      setRecordingTime(0);
      setTranscript('');
      setReflection(null);

      // Start timer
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
      
      // Auto-process after transcription
      processReflection(data.transcript);
    } catch (error) {
      console.error('Transcription error:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to transcribe');
    } finally {
      setIsTranscribing(false);
    }
  };

  // Process reflection with Claude
  const processReflection = async (text?: string) => {
    const reflectionText = text || transcript || textInput;
    
    if (!reflectionText.trim()) {
      toast.error('No reflection to process');
      return;
    }

    setIsProcessing(true);
    try {
      const response = await fetch('/api/ai/reflection', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transcript: reflectionText,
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

      const data = await response.json();
      setReflection(data.reflection);
      toast.success('Reflection processed and saved!');
      
      // Refresh insights
      fetchInsights();
    } catch (error) {
      console.error('Processing error:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to process');
    } finally {
      setIsProcessing(false);
    }
  };

  // Search reflections
  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      toast.error('Enter a search query');
      return;
    }

    setIsSearching(true);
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
      setSearchResults(data.results || []);
      setSearchAnswer(data.answer || '');
    } catch (error) {
      console.error('Search error:', error);
      toast.error('Failed to search reflections');
    } finally {
      setIsSearching(false);
    }
  };

  // Non-Pro locked state
  if (!isPro) {
    return (
      <Card className="bg-white/60 backdrop-blur-sm border-2 border-dashed border-orange-300">
        <CardHeader className="text-center">
          <div className="mx-auto w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mb-4">
            <Lock className="h-8 w-8 text-orange-600" />
          </div>
          <CardTitle className="text-2xl">AI Reflection Coach</CardTitle>
          <CardDescription className="text-base">
            Your personal AI teaching coach - available with Professional plan
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-start gap-3 p-4 bg-orange-50 rounded-lg">
              <Mic className="h-5 w-5 text-orange-600 mt-0.5" />
              <div>
                <h4 className="font-medium">Voice Reflections</h4>
                <p className="text-sm text-gray-600">Speak your daily reflection - no typing required</p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-4 bg-orange-50 rounded-lg">
              <Sparkles className="h-5 w-5 text-orange-600 mt-0.5" />
              <div>
                <h4 className="font-medium">AI Processing</h4>
                <p className="text-sm text-gray-600">Get structured insights, wins, and next steps</p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-4 bg-orange-50 rounded-lg">
              <TrendingUp className="h-5 w-5 text-orange-600 mt-0.5" />
              <div>
                <h4 className="font-medium">Pattern Recognition</h4>
                <p className="text-sm text-gray-600">AI identifies trends in your teaching journey</p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-4 bg-orange-50 rounded-lg">
              <Search className="h-5 w-5 text-orange-600 mt-0.5" />
              <div>
                <h4 className="font-medium">Smart Search</h4>
                <p className="text-sm text-gray-600">"When did I start struggling with centers?"</p>
              </div>
            </div>
          </div>
          
          <div className="text-center pt-4">
            <Button 
              className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600"
              onClick={() => window.location.href = '/settings/subscription'}
            >
              Upgrade to Professional - $29.99/month
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Full Pro experience
  return (
    <div className="space-y-6">
      {/* Main Recording Card */}
      <Card className="bg-white/80 backdrop-blur-sm">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-orange-500" />
                AI Reflection Coach
              </CardTitle>
              <CardDescription>
                {inputMode === 'voice' 
                  ? 'Tap the microphone and tell me about your day'
                  : 'Type your reflection below'}
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Button
                variant={inputMode === 'voice' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setInputMode('voice')}
                className={inputMode === 'voice' ? 'bg-orange-500 hover:bg-orange-600' : ''}
              >
                <Volume2 className="h-4 w-4 mr-1" />
                Voice
              </Button>
              <Button
                variant={inputMode === 'text' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setInputMode('text')}
                className={inputMode === 'text' ? 'bg-orange-500 hover:bg-orange-600' : ''}
              >
                <Keyboard className="h-4 w-4 mr-1" />
                Type
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Voice Input Mode */}
          {inputMode === 'voice' && (
            <div className="flex flex-col items-center space-y-4">
              {/* Big Microphone Button */}
              <button
                onClick={isRecording ? stopRecording : startRecording}
                disabled={isTranscribing || isProcessing}
                className={`
                  w-32 h-32 rounded-full flex items-center justify-center
                  transition-all duration-300 transform hover:scale-105
                  ${isRecording 
                    ? 'bg-red-500 hover:bg-red-600 animate-pulse' 
                    : 'bg-gradient-to-br from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600'}
                  ${(isTranscribing || isProcessing) ? 'opacity-50 cursor-not-allowed' : ''}
                  shadow-lg hover:shadow-xl
                `}
              >
                {isRecording ? (
                  <Square className="h-12 w-12 text-white" />
                ) : (
                  <Mic className="h-12 w-12 text-white" />
                )}
              </button>

              {/* Recording Status */}
              {isRecording && (
                <div className="text-center">
                  <div className="text-2xl font-mono font-bold text-red-600">
                    {formatTime(recordingTime)}
                  </div>
                  <p className="text-sm text-gray-500">Recording... tap to stop</p>
                </div>
              )}

              {/* Audio recorded - ready to transcribe */}
              {audioBlob && !isRecording && !transcript && (
                <div className="text-center space-y-3">
                  <p className="text-sm text-gray-600">
                    Recording complete ({formatTime(recordingTime)})
                  </p>
                  <Button
                    onClick={transcribeAudio}
                    disabled={isTranscribing}
                    className="bg-orange-500 hover:bg-orange-600"
                  >
                    {isTranscribing ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Transcribing...
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4 mr-2" />
                        Process My Reflection
                      </>
                    )}
                  </Button>
                </div>
              )}

              {/* Transcript Display */}
              {transcript && (
                <div className="w-full p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm font-medium text-gray-700 mb-2">What I heard:</p>
                  <p className="text-gray-600 italic">"{transcript}"</p>
                </div>
              )}
            </div>
          )}

          {/* Text Input Mode */}
          {inputMode === 'text' && (
            <div className="space-y-4">
              <Textarea
                placeholder="Tell me about your day... What went well? What was challenging? What are you thinking about for tomorrow?"
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                rows={6}
                className="resize-none"
              />
              <Button
                onClick={() => processReflection()}
                disabled={!textInput.trim() || isProcessing}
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
                    Process My Reflection
                  </>
                )}
              </Button>
            </div>
          )}

          {/* Optional Metadata */}
          <div className="border-t pt-4">
            <button
              onClick={() => setShowMetadata(!showMetadata)}
              className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-800"
            >
              {showMetadata ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              Add context (optional)
            </button>
            
            {showMetadata && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                <div>
                  <label className="text-xs text-gray-500">Subject</label>
                  <Input
                    placeholder="e.g., Math"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-500">Class</label>
                  <Input
                    placeholder="e.g., 3rd Period"
                    value={className}
                    onChange={(e) => setClassName(e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-500">Mood</label>
                  <Select value={mood} onValueChange={setMood}>
                    <SelectTrigger>
                      <SelectValue placeholder="How are you?" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="energized">😊 Energized</SelectItem>
                      <SelectItem value="satisfied">😌 Satisfied</SelectItem>
                      <SelectItem value="neutral">😐 Neutral</SelectItem>
                      <SelectItem value="tired">😴 Tired</SelectItem>
                      <SelectItem value="frustrated">😤 Frustrated</SelectItem>
                      <SelectItem value="overwhelmed">😰 Overwhelmed</SelectItem>
                      <SelectItem value="hopeful">🌟 Hopeful</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-xs text-gray-500">Link to Goal</label>
                  <Select value={selectedGoal} onValueChange={setSelectedGoal}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select goal" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">No goal</SelectItem>
                      {goals.map((goal) => (
                        <SelectItem key={goal.id} value={goal.id}>
                          {goal.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}
          </div>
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
        <Card className="bg-white/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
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
            {reflection.wins.length > 0 && (
              <div>
                <h4 className="font-medium text-green-700 mb-2 flex items-center gap-2">
                  <Trophy className="h-4 w-4" />
                  Wins
                </h4>
                <ul className="space-y-2">
                  {reflection.wins.map((win, i) => (
                    <li key={i} className="flex items-start gap-2 text-gray-600">
                      <span className="text-green-500 mt-1">✓</span>
                      {win}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Challenges */}
            {reflection.challenges.length > 0 && (
              <div>
                <h4 className="font-medium text-amber-700 mb-2 flex items-center gap-2">
                  <AlertCircle className="h-4 w-4" />
                  Challenges
                </h4>
                <ul className="space-y-2">
                  {reflection.challenges.map((challenge, i) => (
                    <li key={i} className="flex items-start gap-2 text-gray-600">
                      <span className="text-amber-500 mt-1">•</span>
                      {challenge}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Next Steps */}
            {reflection.next_steps.length > 0 && (
              <div>
                <h4 className="font-medium text-blue-700 mb-2 flex items-center gap-2">
                  <ArrowRight className="h-4 w-4" />
                  Next Steps
                </h4>
                <ul className="space-y-2">
                  {reflection.next_steps.map((step, i) => (
                    <li key={i} className="flex items-start gap-2 text-gray-600">
                      <span className="text-blue-500 mt-1">→</span>
                      {step}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Tags */}
            {reflection.tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {reflection.tags.map((tag, i) => (
                  <Badge key={i} variant="secondary" className="bg-orange-100 text-orange-700">
                    {tag}
                  </Badge>
                ))}
              </div>
            )}

            {/* Follow-up Questions */}
            {reflection.follow_up_questions.length > 0 && (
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
              className="w-full"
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
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-orange-500" />
            Your Teaching Journey
          </CardTitle>
          <CardDescription>Patterns and insights from your reflections</CardDescription>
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
                  <div className="text-2xl font-bold text-orange-600">{stats.total_reflections}</div>
                  <div className="text-xs text-gray-500">Total Reflections</div>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <div className="text-2xl font-bold text-orange-600">{stats.avg_per_week.toFixed(1)}</div>
                  <div className="text-xs text-gray-500">Per Week (avg)</div>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <div className="text-2xl font-bold text-orange-600">{stats.common_tags?.length || 0}</div>
                  <div className="text-xs text-gray-500">Topics Tracked</div>
                </div>
              </div>

              {stats.common_tags?.length > 0 && (
                <div>
                  <p className="text-sm text-gray-500 mb-2">Common themes:</p>
                  <div className="flex flex-wrap gap-2">
                    {stats.common_tags.slice(0, 8).map((tag, i) => (
                      <Badge key={i} variant="outline">{tag}</Badge>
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
      <Card className="bg-white/80 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5 text-orange-500" />
            Search Your Journey
          </CardTitle>
          <CardDescription>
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