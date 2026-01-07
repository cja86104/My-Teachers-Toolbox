'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/components/ui/use-toast'
import { Trophy, Clock, Sparkles, Check, ChevronRight } from 'lucide-react'

interface Profile {
  id: string
  grade_level: string | null
}

interface QuickWin {
  id: string
  title: string
  description: string
  timeEstimate: string
  impact: 'high' | 'medium' | 'low'
  category: string
}

const QUICK_WINS: QuickWin[] = [
  {
    id: '1',
    title: 'Set Up Tomorrow\'s Materials',
    description: 'Organize papers, supplies, and technology for tomorrow\'s lessons',
    timeEstimate: '10 min',
    impact: 'high',
    category: 'Preparation',
  },
  {
    id: '2',
    title: 'Send One Parent Positive Note',
    description: 'Quick email or note celebrating a student\'s recent success',
    timeEstimate: '5 min',
    impact: 'high',
    category: 'Communication',
  },
  {
    id: '3',
    title: 'Update Classroom Display',
    description: 'Swap out one bulletin board item or add student work',
    timeEstimate: '10 min',
    impact: 'medium',
    category: 'Environment',
  },
  {
    id: '4',
    title: 'Grade 5 Quick Assignments',
    description: 'Tackle a small batch of simple assignments',
    timeEstimate: '15 min',
    impact: 'medium',
    category: 'Assessment',
  },
  {
    id: '5',
    title: 'Plan One Brain Break',
    description: 'Find and prep a new energizer activity for class',
    timeEstimate: '5 min',
    impact: 'medium',
    category: 'Engagement',
  },
  {
    id: '6',
    title: 'Tidy Teacher Desk',
    description: 'Quick organization of your workspace',
    timeEstimate: '10 min',
    impact: 'low',
    category: 'Organization',
  },
  {
    id: '7',
    title: 'Review Tomorrow\'s Schedule',
    description: 'Check for any schedule changes or special events',
    timeEstimate: '5 min',
    impact: 'high',
    category: 'Planning',
  },
  {
    id: '8',
    title: 'Prep Exit Tickets',
    description: 'Create or print quick assessment for end of lesson',
    timeEstimate: '10 min',
    impact: 'medium',
    category: 'Assessment',
  },
]

const getImpactColor = (impact: string) => {
  switch (impact) {
    case 'high':
      return 'bg-green-100 text-green-800'
    case 'medium':
      return 'bg-yellow-100 text-yellow-800'
    case 'low':
      return 'bg-slate-100 text-slate-800'
    default:
      return 'bg-slate-100 text-slate-800'
  }
}

export function QuickWins({ profile }: { profile: Profile }) {
  const [completedWins, setCompletedWins] = useState<Set<string>>(new Set())
  const { toast } = useToast()

  const toggleComplete = (id: string) => {
    const newCompleted = new Set(completedWins)
    if (newCompleted.has(id)) {
      newCompleted.delete(id)
    } else {
      newCompleted.add(id)
      toast({
        title: 'Nice work! 🎉',
        description: 'Quick win completed!',
      })
    }
    setCompletedWins(newCompleted)
  }

  const completedCount = completedWins.size
  const totalTime = QUICK_WINS.filter(w => completedWins.has(w.id))
    .reduce((acc, w) => acc + parseInt(w.timeEstimate), 0)

  return (
    <div className="space-y-6">
      <Card className="bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-300/50">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-yellow-600" />
              <CardTitle className="text-slate-900">Quick Wins</CardTitle>
            </div>
            <div className="flex items-center gap-4 text-sm">
              <span className="text-slate-600">
                <Check className="h-4 w-4 inline mr-1" />
                {completedCount}/{QUICK_WINS.length} done
              </span>
              <span className="text-slate-600">
                <Clock className="h-4 w-4 inline mr-1" />
                {totalTime} min saved
              </span>
            </div>
          </div>
          <CardDescription className="text-slate-600">
            Small tasks with big impact - knock these out in spare moments
          </CardDescription>
        </CardHeader>
      </Card>

      <div className="grid gap-3">
        {QUICK_WINS.map((win) => {
          const isCompleted = completedWins.has(win.id)
          return (
            <Card
              key={win.id}
              className={`bg-white/60 backdrop-blur-sm border-slate-200 transition-all cursor-pointer hover:shadow-md ${
                isCompleted ? 'opacity-60' : ''
              }`}
              onClick={() => toggleComplete(win.id)}
            >
              <CardContent className="p-4">
                <div className="flex items-center gap-4">
                  <div
                    className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                      isCompleted
                        ? 'bg-green-500 border-green-500'
                        : 'border-slate-300'
                    }`}
                  >
                    {isCompleted && <Check className="h-4 w-4 text-white" />}
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className={`font-medium ${isCompleted ? 'line-through text-slate-500' : 'text-slate-900'}`}>
                        {win.title}
                      </h3>
                      <Badge variant="outline" className="text-xs">
                        {win.category}
                      </Badge>
                    </div>
                    <p className="text-sm text-slate-600">{win.description}</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <Badge className={getImpactColor(win.impact)}>
                      {win.impact} impact
                    </Badge>
                    <span className="text-sm text-slate-500 flex items-center">
                      <Clock className="h-3 w-3 mr-1" />
                      {win.timeEstimate}
                    </span>
                    <ChevronRight className="h-4 w-4 text-slate-400" />
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {completedCount === QUICK_WINS.length && (
        <Card className="bg-gradient-to-r from-green-50 to-emerald-50 border-green-300">
          <CardContent className="p-6 text-center">
            <Sparkles className="h-8 w-8 text-green-600 mx-auto mb-2" />
            <h3 className="font-bold text-green-900 text-lg">All Quick Wins Complete!</h3>
            <p className="text-green-700">Amazing work! You&apos;ve saved {totalTime} minutes today.</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
