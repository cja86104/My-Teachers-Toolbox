'use client'



import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'

import { Button } from '@/components/ui/button'

import { Calendar, Target, Clock, Copy, Loader2, Zap, BookOpen, Package } from 'lucide-react'

import { PacingGuide } from './pacing-guide'

import { PriorityPlanner } from './priority-planner'

import { readSSEStream, parseStreamedJSON } from '@/lib/ai/stream-client'

interface QuickPlanLesson {
  subject: string
  objective: string
  duration: string
  instructions: string
  materials?: string
}

interface QuickPlan {
  lessonPlans?: QuickPlanLesson[]
}


import { PacingTriage } from './pacing-triage'

import { StandardsFiller } from './standards-filler'

import { SubBundleGenerator } from './sub-bundle-generator'

import { useState } from 'react'

import { useToast } from '@/components/ui/use-toast'

import { Label } from '@/components/ui/label'

import { Textarea } from '@/components/ui/textarea'

import {

  Select,

  SelectContent,

  SelectItem,

  SelectTrigger,

  SelectValue,

} from '@/components/ui/select'



interface Profile {

  id: string

  grade_level: string | null

}



export function PlanningClient({ profile }: { profile: Profile }) {

  const { toast } = useToast()

  const [loading, setLoading] = useState(false)

  const [subject, setSubject] = useState('')

  const [duration, setDuration] = useState('30')

  const [objective, setObjective] = useState('')

  const [quickPlan, setQuickPlan] = useState<QuickPlan | null>(null)



  const handleGenerateQuickPlan = async () => {

    if (!subject || !objective) {

      toast({

        title: 'Missing Information',

        description: 'Please select a subject and enter an objective',

        variant: 'destructive',

      })

      return

    }



    setLoading(true)

    setQuickPlan(null)



    try {

      const response = await fetch('/api/emergency/sub-plans', {

        method: 'POST',

        headers: { 'Content-Type': 'application/json' },

        body: JSON.stringify({

          grade_level: profile.grade_level || 'Elementary',

          subjects: subject,

          notes: `Quick ${duration}-minute lesson. Objective: ${objective}`,

        }),

      })



      if (!response.ok) throw new Error('Failed to generate')

      const text = await readSSEStream(response)
      const plans = parseStreamedJSON<QuickPlan>(text)
      setQuickPlan(plans)



      toast({

        title: 'Quick Plan Generated!',

        description: 'Your emergency lesson plan is ready',

      })

    } catch (error) {

      toast({

        title: 'Error',

        description: 'Failed to generate quick plan. Please try again.',

        variant: 'destructive',

      })

    } finally {

      setLoading(false)

    }

  }



  const quickPlanTemplates = [

    {

      title: "Review Game",

      duration: "20-30 min",

      description: "Turn any content into a quick review game. Students love competition!",

      steps: [

        "Write 10-15 review questions on the board or have them ready",

        "Divide class into 2-4 teams",

        "Ask questions, award points for correct answers",

        "Bonus points for explaining WHY an answer is correct",

        "Winning team gets small prize or privilege"

      ]

    },

    {

      title: "Gallery Walk",

      duration: "25-35 min",

      description: "Get students moving while reviewing content",

      steps: [

        "Post 4-6 questions or topics around the room",

        "Put students in small groups",

        "Groups rotate to each station (3-5 min each)",

        "Groups discuss and write responses at each station",

        "Debrief as whole class"

      ]

    },

    {

      title: "Think-Pair-Share",

      duration: "15-20 min",

      description: "Simple but effective discussion structure",

      steps: [

        "Pose a thought-provoking question",

        "THINK: Students think independently (2 min)",

        "PAIR: Students discuss with partner (3-5 min)",

        "SHARE: Pairs share with whole class",

        "Teacher summarizes key points"

      ]

    },

    {

      title: "Exit Ticket Lesson",

      duration: "15-20 min",

      description: "Quick check for understanding",

      steps: [

        "Brief review of concept (5 min)",

        "Students complete 3-question exit ticket",

        "Questions: 1 easy, 1 medium, 1 challenging",

        "Collect and quickly sort into 3 piles",

        "Use data to plan tomorrow's instruction"

      ]

    }

  ]



  return (

    <div className="space-y-6 max-w-7xl mx-auto">

      <div>

        <h1 className="text-4xl font-bold text-slate-900">Planning Triage</h1>

        <p className="text-slate-900 mt-2 text-lg">

          Get back on track when you're behind on planning

        </p>

      </div>



      <Tabs defaultValue="priority" className="space-y-6">

        <TabsList className="grid w-full grid-cols-3 bg-white/60 backdrop-blur-sm border border-slate-200/50 p-1 rounded-lg">

          <TabsTrigger value="priority" className="text-slate-700 data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-sm">

            <Target className="h-4 w-4 mr-2" />

            Priority Planner

          </TabsTrigger>

          <TabsTrigger value="pacing" className="text-slate-700 data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-sm">

            <Calendar className="h-4 w-4 mr-2" />

            Pacing Guide

          </TabsTrigger>

          <TabsTrigger value="quickplan" className="text-slate-700 data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-sm">

            <Clock className="h-4 w-4 mr-2" />

            Quick Plans

          </TabsTrigger>

          <TabsTrigger value="pacing-triage" className="text-slate-700 data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-sm">

            <Zap className="h-4 w-4 mr-2" />

            Pacing Triage

          </TabsTrigger>

          <TabsTrigger value="standards-filler" className="text-slate-700 data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-sm">

            <BookOpen className="h-4 w-4 mr-2" />

            Standards Filler

          </TabsTrigger>

          <TabsTrigger value="sub-bundle" className="text-slate-700 data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-sm">

            <Package className="h-4 w-4 mr-2" />

            Sub Bundle

          </TabsTrigger>

        </TabsList>



        <TabsContent value="priority">

          <PriorityPlanner profile={profile} />

        </TabsContent>



        <TabsContent value="pacing">

          <PacingGuide profile={profile} />

        </TabsContent>



        <TabsContent value="quickplan">

          <div className="space-y-6">

            <Card className="bg-white/60 backdrop-blur-sm border-blue-300/50">

              <CardHeader>

                <CardTitle className="text-slate-900">AI Quick Plan Generator</CardTitle>

                <CardDescription className="text-slate-600">

                  Generate an emergency lesson plan in seconds

                </CardDescription>

              </CardHeader>

              <CardContent className="space-y-4">

                <div className="grid md:grid-cols-3 gap-4">

                  <div className="space-y-2">

                    <Label className="text-slate-900">Subject *</Label>

                    <Select value={subject} onValueChange={setSubject}>

                      <SelectTrigger aria-label="Subject" className="bg-white/60 border-blue-300/50 text-slate-900">
<SelectValue placeholder="Select subject" />

                      </SelectTrigger>

                      <SelectContent>

                        <SelectItem value="math">Math</SelectItem>

                        <SelectItem value="ela">ELA / Reading</SelectItem>

                        <SelectItem value="science">Science</SelectItem>

                        <SelectItem value="social_studies">Social Studies</SelectItem>

                        <SelectItem value="writing">Writing</SelectItem>

                      </SelectContent>

                    </Select>

                  </div>



                  <div className="space-y-2">

                    <Label className="text-slate-900">Duration *</Label>

                    <Select value={duration} onValueChange={setDuration}>

                      <SelectTrigger aria-label="Selection" className="bg-white/60 border-blue-300/50 text-slate-900">

                        <SelectValue />

                      </SelectTrigger>

                      <SelectContent>

                        <SelectItem value="15">15 minutes</SelectItem>

                        <SelectItem value="30">30 minutes</SelectItem>

                        <SelectItem value="45">45 minutes</SelectItem>

                        <SelectItem value="60">60 minutes</SelectItem>

                      </SelectContent>

                    </Select>

                  </div>

                </div>



                <div className="space-y-2">

                  <Label className="text-slate-900">Learning Objective *</Label>

                  <Textarea

                    value={objective}

                    onChange={(e) => setObjective(e.target.value)}

                    placeholder="What should students learn or be able to do? e.g., 'Students will identify the main idea of a text'"

                    rows={2}

                    className="bg-white/60 border-blue-300/50 text-slate-900"

                  />

                </div>



                <Button

                  onClick={handleGenerateQuickPlan}

                  disabled={loading}

                  className="w-full bg-gradient-to-r from-blue-500 to-sky-500 hover:from-blue-600 hover:to-sky-600 text-white"

                >

                  {loading ? (

                    <>

                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />

                      Generating Quick Plan...

                    </>

                  ) : (

                    <>

                      <Clock className="h-4 w-4 mr-2" />

                      Generate Quick Plan

                    </>

                  )}

                </Button>

              </CardContent>

            </Card>



            {quickPlan && (

              <Card className="bg-white/60 backdrop-blur-sm border-green-300">

                <CardHeader>

                  <CardTitle className="text-slate-900">Your Quick Plan</CardTitle>

                </CardHeader>

                <CardContent>

                  {quickPlan.lessonPlans && quickPlan.lessonPlans.map((lesson: QuickPlanLesson, index: number) => (

                    <div key={index} className="space-y-4">

                      <div className="p-4 bg-green-50 rounded-lg border border-green-200">

                        <h4 className="font-semibold text-slate-900">{lesson.subject}</h4>

                        <p className="text-sm text-slate-900 mt-1"><strong>Objective:</strong> {lesson.objective}</p>

                        <p className="text-sm text-slate-900 mt-1"><strong>Duration:</strong> {lesson.duration}</p>

                      </div>

                      <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">

                        <h4 className="font-semibold text-slate-900 mb-2">Instructions:</h4>

                        <p className="text-sm text-slate-900 whitespace-pre-line">{lesson.instructions}</p>

                      </div>

                      <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">

                        <h4 className="font-semibold text-slate-900 mb-2">Materials:</h4>

                        <p className="text-sm text-slate-900">{lesson.materials}</p>

                      </div>

                    </div>

                  ))}

                </CardContent>

              </Card>

            )}



            <Card className="bg-white/60 backdrop-blur-sm border-slate-200">

              <CardHeader>

                <CardTitle className="text-slate-900">Quick Plan Templates</CardTitle>

                <CardDescription className="text-slate-600">

                  No-prep activities you can use with any content

                </CardDescription>

              </CardHeader>

              <CardContent>

                <div className="grid md:grid-cols-2 gap-4">

                  {quickPlanTemplates.map((template, index) => (

                    <Card key={index} className="bg-gradient-to-br from-blue-50 to-sky-50 border-blue-200">

                      <CardHeader>

                        <div className="flex justify-between items-start">

                          <CardTitle className="text-slate-900 text-lg">{template.title}</CardTitle>

                          <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs font-semibold rounded">

                            {template.duration}

                          </span>

                        </div>

                        <CardDescription className="text-slate-600">

                          {template.description}

                        </CardDescription>

                      </CardHeader>

                      <CardContent>

                        <ol className="space-y-1">

                          {template.steps.map((step, stepIndex) => (

                            <li key={stepIndex} className="text-sm text-slate-900 flex items-start gap-2">

                              <span className="bg-blue-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs flex-shrink-0">

                                {stepIndex + 1}

                              </span>

                              {step}

                            </li>

                          ))}

                        </ol>

                      </CardContent>

                    </Card>

                  ))}

                </div>

              </CardContent>

            </Card>

          </div>

        </TabsContent>

        <TabsContent value="pacing-triage">

          <PacingTriage profile={profile} />

        </TabsContent>

        <TabsContent value="standards-filler">

          <StandardsFiller profile={profile} />

        </TabsContent>

        <TabsContent value="sub-bundle">

          <SubBundleGenerator profile={profile} />

        </TabsContent>

      </Tabs>

    </div>

  )

}