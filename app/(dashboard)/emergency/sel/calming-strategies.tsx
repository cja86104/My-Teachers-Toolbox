'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { useToast } from '@/components/ui/use-toast'
import { Wind, Sparkles } from 'lucide-react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface Profile {
  grade_level: string | null
}

interface Strategy {
  title: string
  description: string
  duration: string
}

export function CalmingStrategies({ profile }: { profile: Profile }) {
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [situation, setSituation] = useState('anxiety')
  const [timeAvailable, setTimeAvailable] = useState('5')
  const [strategies, setStrategies] = useState<Strategy[]>([])

  const handleGenerate = async () => {
    setLoading(true)
    setStrategies([])

    try {
      const response = await fetch('/api/emergency/calming-strategies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          grade_level: profile.grade_level,
          situation,
          time_available: timeAvailable,
        }),
      })

      if (!response.ok) throw new Error('Failed to generate')

      const data = await response.json()
      setStrategies(data.strategies)

      toast({
        title: 'Strategies Generated!',
        description: 'Calming techniques ready to use',
      })
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to generate strategies',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card className="bg-white/60 backdrop-blur-sm border-teal-300/50">
        <CardHeader>
          <CardTitle className="text-slate-900">Calming Strategy Generator</CardTitle>
          <CardDescription>
            Get quick, age-appropriate calming techniques for any situation
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-slate-900">Situation</Label>
              <Select value={situation} onValueChange={setSituation}>
                <SelectTrigger className="bg-white/60 border-teal-300/50">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="anxiety">Anxiety/Worry</SelectItem>
                  <SelectItem value="anger">Anger/Frustration</SelectItem>
                  <SelectItem value="overwhelm">Overwhelmed</SelectItem>
                  <SelectItem value="sadness">Sadness</SelectItem>
                  <SelectItem value="hyperactive">High Energy/Hyperactive</SelectItem>
                  <SelectItem value="shutdown">Shutdown/Withdrawn</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-slate-900">Time Available</Label>
              <Select value={timeAvailable} onValueChange={setTimeAvailable}>
                <SelectTrigger className="bg-white/60 border-teal-300/50">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1 minute</SelectItem>
                  <SelectItem value="2">2 minutes</SelectItem>
                  <SelectItem value="5">5 minutes</SelectItem>
                  <SelectItem value="10">10 minutes</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button
            onClick={handleGenerate}
            disabled={loading}
            className="w-full bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600 text-white"
          >
            {loading ? (
              <>Generating Strategies...</>
            ) : (
              <>
                <Sparkles className="h-4 w-4 mr-2" />
                Get Calming Strategies
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {strategies.length > 0 && (
        <div className="grid md:grid-cols-3 gap-6">
          {strategies.map((strategy, index) => (
            <Card key={index} className="bg-white/60 backdrop-blur-sm border-teal-200">
              <CardHeader>
                <CardTitle className="text-slate-900 text-lg flex items-center gap-2">
                  <Wind className="h-5 w-5 text-teal-600" />
                  {strategy.title}
                </CardTitle>
                <p className="text-xs text-teal-600 font-semibold">{strategy.duration}</p>
              </CardHeader>
              <CardContent>
                <p className="text-slate-800 text-sm whitespace-pre-line">
                  {strategy.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Card className="bg-white/60 backdrop-blur-sm border-slate-200">
        <CardHeader>
          <CardTitle className="text-slate-900">Quick Calming Techniques Library</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <h4 className="font-semibold text-slate-900">🌬️ Breathing Exercises</h4>
              <div className="space-y-2">
                <div className="p-3 bg-blue-50 rounded-lg">
                  <p className="font-medium text-slate-800 text-sm">Balloon Breathing</p>
                  <p className="text-xs text-slate-600">Breathe in slowly (inflate balloon), breathe out slowly (deflate). Repeat 5 times.</p>
                </div>
                <div className="p-3 bg-blue-50 rounded-lg">
                  <p className="font-medium text-slate-800 text-sm">Box Breathing</p>
                  <p className="text-xs text-slate-600">In for 4, hold for 4, out for 4, hold for 4. Trace a square while doing it.</p>
                </div>
                <div className="p-3 bg-blue-50 rounded-lg">
                  <p className="font-medium text-slate-800 text-sm">5-4-3-2-1 Grounding</p>
                  <p className="text-xs text-slate-600">Name 5 things you see, 4 you hear, 3 you feel, 2 you smell, 1 you taste.</p>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="font-semibold text-slate-900">🏃 Movement Strategies</h4>
              <div className="space-y-2">
                <div className="p-3 bg-green-50 rounded-lg">
                  <p className="font-medium text-slate-800 text-sm">Wall Push-Ups</p>
                  <p className="text-xs text-slate-600">10 slow push-ups against the wall to release energy and refocus.</p>
                </div>
                <div className="p-3 bg-green-50 rounded-lg">
                  <p className="font-medium text-slate-800 text-sm">Progressive Muscle Relaxation</p>
                  <p className="text-xs text-slate-600">Tense and release muscle groups from toes to head.</p>
                </div>
                <div className="p-3 bg-green-50 rounded-lg">
                  <p className="font-medium text-slate-800 text-sm">Stretches</p>
                  <p className="text-xs text-slate-600">Simple seated or standing stretches for 2 minutes.</p>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="font-semibold text-slate-900">🎨 Sensory Tools</h4>
              <div className="space-y-2">
                <div className="p-3 bg-purple-50 rounded-lg">
                  <p className="font-medium text-slate-800 text-sm">Fidget Tools</p>
                  <p className="text-xs text-slate-600">Stress ball, putty, or quiet fidget to keep hands busy.</p>
                </div>
                <div className="p-3 bg-purple-50 rounded-lg">
                  <p className="font-medium text-slate-800 text-sm">Coloring or Drawing</p>
                  <p className="text-xs text-slate-600">5 minutes of mindful coloring or zentangle patterns.</p>
                </div>
                <div className="p-3 bg-purple-50 rounded-lg">
                  <p className="font-medium text-slate-800 text-sm">Listening to Music</p>
                  <p className="text-xs text-slate-600">Calm instrumental music with headphones for 3-5 minutes.</p>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="font-semibold text-slate-900">💭 Cognitive Strategies</h4>
              <div className="space-y-2">
                <div className="p-3 bg-orange-50 rounded-lg">
                  <p className="font-medium text-slate-800 text-sm">Positive Self-Talk</p>
                  <p className="text-xs text-slate-600">"I can handle this. I am calm. I am safe."</p>
                </div>
                <div className="p-3 bg-orange-50 rounded-lg">
                  <p className="font-medium text-slate-800 text-sm">Count Backwards</p>
                  <p className="text-xs text-slate-600">Count backwards from 100 by 7s or from 50 by 3s.</p>
                </div>
                <div className="p-3 bg-orange-50 rounded-lg">
                  <p className="font-medium text-slate-800 text-sm">Gratitude Practice</p>
                  <p className="text-xs text-slate-600">Think of or write 3 things you're grateful for right now.</p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}