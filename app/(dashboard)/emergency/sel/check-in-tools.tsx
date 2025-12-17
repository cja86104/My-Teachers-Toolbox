'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/use-toast'
import { Download, Smile, Meh, Frown, Heart } from 'lucide-react'

interface Profile {
  grade_level: string | null
}

export function CheckInTools({ profile }: { profile: Profile }) {
  const { toast } = useToast()
  const [selectedMood, setSelectedMood] = useState<string | null>(null)

  const moodOptions = [
    { emoji: '😊', label: 'Great', color: 'bg-green-100 border-green-300 hover:bg-green-200', icon: Smile },
    { emoji: '🙂', label: 'Good', color: 'bg-blue-100 border-blue-300 hover:bg-blue-200', icon: Smile },
    { emoji: '😐', label: 'Okay', color: 'bg-yellow-100 border-yellow-300 hover:bg-yellow-200', icon: Meh },
    { emoji: '😟', label: 'Not Great', color: 'bg-orange-100 border-orange-300 hover:bg-orange-200', icon: Frown },
    { emoji: '😢', label: 'Struggling', color: 'bg-red-100 border-red-300 hover:bg-red-200', icon: Frown },
  ]

  const checkInQuestions = [
    { question: 'How are you feeling today?', type: 'mood' },
    { question: 'Are you ready to learn?', type: 'readiness' },
    { question: 'Do you need help with anything?', type: 'support' },
    { question: 'How is your energy level?', type: 'energy' },
  ]

  const handleDownloadCheckin = () => {
    toast({
      title: 'Download Started',
      description: 'Check-in sheet downloading as PDF',
    })
  }

  return (
    <div className="space-y-6">
      <Card className="bg-white/60 backdrop-blur-sm border-pink-300/50">
        <CardHeader>
          <CardTitle className="text-slate-900">Daily Mood Check-In</CardTitle>
          <CardDescription>
            Quick emotional check-in tool for morning meetings or any time
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <p className="text-slate-700 mb-4 font-medium">How are you feeling today?</p>
            <div className="grid grid-cols-5 gap-3">
              {moodOptions.map((mood) => (
                <button
                  key={mood.label}
                  onClick={() => setSelectedMood(mood.label)}
                  className={`${mood.color} border-2 rounded-xl p-4 text-center transition-all ${
                    selectedMood === mood.label ? 'ring-4 ring-pink-400 scale-105' : ''
                  }`}
                >
                  <div className="text-5xl mb-2">{mood.emoji}</div>
                  <p className="text-sm font-semibold text-slate-700">{mood.label}</p>
                </button>
              ))}
            </div>
          </div>

          {selectedMood && (
            <Card className="bg-pink-50 border-pink-200">
              <CardContent className="pt-6">
                <p className="text-slate-800">
                  <strong>You selected: {selectedMood}</strong>
                </p>
                {selectedMood === 'Struggling' || selectedMood === 'Not Great' ? (
                  <p className="text-sm text-slate-600 mt-2">
                    💙 Remember: It's okay to not feel okay. Would you like to talk to someone or use a calming strategy?
                  </p>
                ) : (
                  <p className="text-sm text-slate-600 mt-2">
                    ✨ Great! Let's have a wonderful day of learning!
                  </p>
                )}
              </CardContent>
            </Card>
          )}
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-2 gap-6">
        <Card className="bg-white/60 backdrop-blur-sm border-purple-300/50">
          <CardHeader>
            <CardTitle className="text-slate-900">Check-In Questions</CardTitle>
            <CardDescription>
              Ready-to-use check-in prompts for students
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {checkInQuestions.map((item, index) => (
                <div key={index} className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                  <p className="font-medium text-slate-800">{item.question}</p>
                  <p className="text-xs text-slate-500 mt-1">{item.type}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/60 backdrop-blur-sm border-blue-300/50">
          <CardHeader>
            <CardTitle className="text-slate-900">Feelings Wheel</CardTitle>
            <CardDescription>
              Help students identify and name their emotions
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-red-50 rounded-lg border border-red-200">
                  <p className="font-semibold text-red-700 mb-1">Mad</p>
                  <p className="text-xs text-slate-600">frustrated, angry, annoyed</p>
                </div>
                <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                  <p className="font-semibold text-blue-700 mb-1">Sad</p>
                  <p className="text-xs text-slate-600">disappointed, lonely, hurt</p>
                </div>
                <div className="p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                  <p className="font-semibold text-yellow-700 mb-1">Scared</p>
                  <p className="text-xs text-slate-600">worried, nervous, anxious</p>
                </div>
                <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                  <p className="font-semibold text-green-700 mb-1">Happy</p>
                  <p className="text-xs text-slate-600">joyful, excited, proud</p>
                </div>
              </div>
              <Button onClick={handleDownloadCheckin} variant="outline" className="w-full">
                <Download className="h-4 w-4 mr-2" />
                Download Full Feelings Wheel
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-white/60 backdrop-blur-sm border-slate-200">
        <CardHeader>
          <CardTitle className="text-slate-900">
            <Heart className="h-5 w-5 inline mr-2 text-pink-500" />
            SEL Check-In Sentence Starters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <h4 className="font-semibold text-slate-900 text-sm">Morning Check-In</h4>
              <ul className="space-y-1 text-sm text-slate-700">
                <li>• I feel _____ today because _____</li>
                <li>• One thing I'm looking forward to is _____</li>
                <li>• Today I need _____</li>
                <li>• My energy level is _____</li>
              </ul>
            </div>
            <div className="space-y-2">
              <h4 className="font-semibold text-slate-900 text-sm">Mid-Day Check</h4>
              <ul className="space-y-1 text-sm text-slate-700">
                <li>• Right now I feel _____</li>
                <li>• Something that helped me today was _____</li>
                <li>• I'm struggling with _____</li>
                <li>• One thing going well is _____</li>
              </ul>
            </div>
            <div className="space-y-2">
              <h4 className="font-semibold text-slate-900 text-sm">End of Day</h4>
              <ul className="space-y-1 text-sm text-slate-700">
                <li>• Today I felt _____</li>
                <li>• I'm proud that I _____</li>
                <li>• Tomorrow I will _____</li>
                <li>• One thing I learned about myself is _____</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}