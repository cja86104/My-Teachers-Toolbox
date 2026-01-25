'use client'

import { useState, useEffect } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { FileText, ClipboardList, BookOpen, Copy, Save, Plus, Trash2, Loader2, Edit2, Check, X } from 'lucide-react'
import { SubPlansGenerator } from './sub-plans-generator'
import { useToast } from '@/components/ui/use-toast'

interface Profile {
  id: string
  grade_level: string | null
}

interface EmergencyActivity {
  title: string
  duration: string
  materials: string
  instructions: string
}

const DEFAULT_PROCEDURES = {
  arrival: [
    "Students line up outside classroom door",
    "Greet each student at the door",
    "Students unpack backpacks and put away materials",
    "Students turn in homework to designated basket",
    "Students begin morning work on their desks",
    "Take attendance during morning work time"
  ],
  transitions: [
    "Give 2-minute warning before transitions",
    "Use attention signal (clap pattern, chime, or call-and-response)",
    "Students freeze and make eye contact",
    "Give clear, step-by-step directions",
    "Dismiss by table/row when ready",
    "Acknowledge tables following directions"
  ],
  dismissal: [
    "Begin pack-up 10 minutes before dismissal",
    "Students clean area around desks",
    "Check that chairs are pushed in",
    "Call students by dismissal type (bus, car, walker)",
    "Students line up quietly at door",
    "Walk students to designated dismissal areas"
  ],
  bathroom: [
    "Students use hand signal to request bathroom",
    "Only one student out at a time per gender",
    "Students take hall pass from designated spot",
    "5-minute maximum bathroom time",
    "Students return pass to designated spot",
    "No bathroom during first/last 10 minutes of class"
  ]
}

const DEFAULT_ACTIVITIES: EmergencyActivity[] = [
  {
    title: "Silent Reading",
    duration: "15-30 min",
    materials: "Classroom library books",
    instructions: "Students select a book and read quietly at their seats. Can include reading response journal."
  },
  {
    title: "Math Fact Practice",
    duration: "15-20 min", 
    materials: "Flashcards or worksheets in sub folder",
    instructions: "Students practice math facts independently or with a partner using inside voices."
  },
  {
    title: "Journal Writing",
    duration: "20-30 min",
    materials: "Notebooks and pencils",
    instructions: "Write prompt on board. Students write in journals. Prompts in sub folder."
  },
  {
    title: "Educational Video",
    duration: "20-45 min",
    materials: "Computer/projector",
    instructions: "Approved videos bookmarked on computer desktop in 'Sub Videos' folder."
  },
  {
    title: "Coloring/Art",
    duration: "20-30 min",
    materials: "Coloring sheets in sub folder, crayons in supply area",
    instructions: "Distribute coloring sheets. Students color quietly at seats."
  },
  {
    title: "Board Games/Puzzles",
    duration: "20-30 min",
    materials: "Games cabinet in back of room",
    instructions: "Groups of 2-4 play quietly. Students responsible for cleanup."
  }
]

export function SubReadinessClient({ profile }: { profile: Profile }) {
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  
  // Editable procedures state
  const [procedures, setProcedures] = useState(DEFAULT_PROCEDURES)
  const [activities, setActivities] = useState<EmergencyActivity[]>(DEFAULT_ACTIVITIES)
  
  // Edit mode tracking
  const [editingProcedure, setEditingProcedure] = useState<{category: string, index: number} | null>(null)
  const [editingActivity, setEditingActivity] = useState<number | null>(null)
  const [editValue, setEditValue] = useState('')

  // Load saved data on mount
  useEffect(() => {
    loadSavedData()
  }, [])

  const loadSavedData = async () => {
    try {
      const response = await fetch('/api/sub-readiness')
      if (response.ok) {
        const data = await response.json()
        if (data.procedures) {
          setProcedures(data.procedures)
        }
        if (data.activities) {
          setActivities(data.activities)
        }
      }
    } catch (error) {
      console.error('Failed to load saved data:', error)
    } finally {
      setLoading(false)
    }
  }

  const saveData = async () => {
    setSaving(true)
    try {
      const response = await fetch('/api/sub-readiness', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ procedures, activities })
      })
      
      if (!response.ok) throw new Error('Failed to save')
      
      toast({ title: 'Saved!', description: 'Your procedures and activities have been saved' })
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to save changes', variant: 'destructive' })
    } finally {
      setSaving(false)
    }
  }

  // Procedure editing functions
  const startEditProcedure = (category: string, index: number, value: string) => {
    setEditingProcedure({ category, index })
    setEditValue(value)
  }

  const saveEditProcedure = () => {
    if (!editingProcedure) return
    const { category, index } = editingProcedure
    setProcedures(prev => ({
      ...prev,
      [category]: prev[category as keyof typeof prev].map((item, i) => i === index ? editValue : item)
    }))
    setEditingProcedure(null)
    setEditValue('')
  }

  const cancelEditProcedure = () => {
    setEditingProcedure(null)
    setEditValue('')
  }

  const addProcedureStep = (category: string) => {
    setProcedures(prev => ({
      ...prev,
      [category]: [...prev[category as keyof typeof prev], 'New step - click to edit']
    }))
  }

  const deleteProcedureStep = (category: string, index: number) => {
    setProcedures(prev => ({
      ...prev,
      [category]: prev[category as keyof typeof prev].filter((_, i) => i !== index)
    }))
  }

  // Activity editing functions
  const updateActivity = (index: number, field: keyof EmergencyActivity, value: string) => {
    setActivities(prev => prev.map((activity, i) => 
      i === index ? { ...activity, [field]: value } : activity
    ))
  }

  const addActivity = () => {
    setActivities(prev => [...prev, {
      title: "New Activity",
      duration: "15-20 min",
      materials: "Materials needed",
      instructions: "Instructions for the activity"
    }])
  }

  const deleteActivity = (index: number) => {
    setActivities(prev => prev.filter((_, i) => i !== index))
  }

  const copyProcedures = (category: string, items: string[]) => {
    const text = `${category.toUpperCase()} PROCEDURES:\n\n${items.map((item, i) => `${i + 1}. ${item}`).join('\n')}`
    navigator.clipboard.writeText(text)
    toast({ title: 'Copied!', description: 'Procedures copied to clipboard' })
  }

  const copyAllProcedures = () => {
    let text = "CLASSROOM PROCEDURES FOR SUBSTITUTE\n\n"
    text += "ARRIVAL:\n" + procedures.arrival.map((item, i) => `${i + 1}. ${item}`).join('\n') + "\n\n"
    text += "TRANSITIONS:\n" + procedures.transitions.map((item, i) => `${i + 1}. ${item}`).join('\n') + "\n\n"
    text += "DISMISSAL:\n" + procedures.dismissal.map((item, i) => `${i + 1}. ${item}`).join('\n') + "\n\n"
    text += "BATHROOM:\n" + procedures.bathroom.map((item, i) => `${i + 1}. ${item}`).join('\n')
    navigator.clipboard.writeText(text)
    toast({ title: 'Copied!', description: 'All procedures copied to clipboard' })
  }

  const renderProcedureCard = (
    category: keyof typeof procedures,
    title: string,
    emoji: string,
    colorClasses: { bg: string, border: string, badge: string }
  ) => (
    <Card className={`${colorClasses.bg} ${colorClasses.border}`}>
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle className="text-slate-900">{emoji} {title}</CardTitle>
          <div className="flex gap-1">
            <Button size="sm" variant="ghost" onClick={() => copyProcedures(title, procedures[category])}>
              <Copy className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <ol className="space-y-2">
          {procedures[category].map((item, index) => (
            <li key={index} className="text-slate-800 text-sm flex items-start gap-2 group">
              <span className={`${colorClasses.badge} text-white rounded-full w-5 h-5 flex items-center justify-center text-xs flex-shrink-0 mt-0.5`}>
                {index + 1}
              </span>
              {editingProcedure?.category === category && editingProcedure?.index === index ? (
                <div className="flex-1 flex gap-1">
                  <Input
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    className="flex-1 h-7 text-sm bg-white"
                    autoFocus
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') saveEditProcedure()
                      if (e.key === 'Escape') cancelEditProcedure()
                    }}
                  />
                  <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-green-600" onClick={saveEditProcedure}>
                    <Check className="h-4 w-4" />
                  </Button>
                  <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-red-600" onClick={cancelEditProcedure}>
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <div className="flex-1 flex items-center justify-between">
                  <span 
                    className="cursor-pointer hover:text-orange-600 flex-1"
                    onClick={() => startEditProcedure(category, index, item)}
                  >
                    {item}
                  </span>
                  <div className="opacity-0 group-hover:opacity-100 flex gap-1 ml-2">
                    <Button 
                      size="sm" 
                      variant="ghost" 
                      className="h-6 w-6 p-0 text-slate-500 hover:text-orange-600"
                      onClick={() => startEditProcedure(category, index, item)}
                    >
                      <Edit2 className="h-3 w-3" />
                    </Button>
                    <Button 
                      size="sm" 
                      variant="ghost" 
                      className="h-6 w-6 p-0 text-slate-500 hover:text-red-600"
                      onClick={() => deleteProcedureStep(category, index)}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ol>
        <Button 
          size="sm" 
          variant="ghost" 
          className="mt-3 text-slate-600 hover:text-orange-600"
          onClick={() => addProcedureStep(category)}
        >
          <Plus className="h-4 w-4 mr-1" />
          Add Step
        </Button>
      </CardContent>
    </Card>
  )

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-orange-500" />
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-4xl font-bold text-slate-900">Sub Readiness</h1>
        <p className="text-slate-600 mt-2 text-lg">
          Everything you need to prepare for a substitute teacher
        </p>
      </div>

      <Tabs defaultValue="subplans" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3 bg-white/60 backdrop-blur-sm border border-slate-200/50 p-1 rounded-lg">
          <TabsTrigger value="subplans" className="text-slate-700 data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-sm">
            <FileText className="h-4 w-4 mr-2" />
            Sub Plans
          </TabsTrigger>
          <TabsTrigger value="procedures" className="text-slate-700 data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-sm">
            <ClipboardList className="h-4 w-4 mr-2" />
            Procedures
          </TabsTrigger>
          <TabsTrigger value="activities" className="text-slate-700 data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-sm">
            <BookOpen className="h-4 w-4 mr-2" />
            Emergency Activities
          </TabsTrigger>
        </TabsList>

        <TabsContent value="subplans">
          <SubPlansGenerator profile={profile} />
        </TabsContent>

        <TabsContent value="procedures">
          <div className="space-y-6">
            <Card className="bg-white/60 backdrop-blur-sm border-blue-300/50">
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle className="text-slate-900">Classroom Procedures</CardTitle>
                    <CardDescription className="text-slate-600">
                      Click any step to edit • Changes auto-save when you click Save
                    </CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" onClick={copyAllProcedures} className="bg-white border-orange-300 text-slate-700 hover:bg-orange-50">
                      <Copy className="h-4 w-4 mr-2" />
                      Copy All
                    </Button>
                    <Button onClick={saveData} disabled={saving} className="bg-orange-500 hover:bg-orange-600 text-white">
                      {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
                      Save Changes
                    </Button>
                  </div>
                </div>
              </CardHeader>
            </Card>

            <div className="grid md:grid-cols-2 gap-6">
              {renderProcedureCard('arrival', 'Arrival Procedures', '🌅', {
                bg: 'bg-gradient-to-br from-green-50 to-emerald-50',
                border: 'border-green-200',
                badge: 'bg-green-500'
              })}
              
              {renderProcedureCard('transitions', 'Transition Procedures', '🔄', {
                bg: 'bg-gradient-to-br from-blue-50 to-cyan-50',
                border: 'border-blue-200',
                badge: 'bg-blue-500'
              })}
              
              {renderProcedureCard('dismissal', 'Dismissal Procedures', '🌇', {
                bg: 'bg-gradient-to-br from-orange-50 to-amber-50',
                border: 'border-orange-200',
                badge: 'bg-orange-500'
              })}
              
              {renderProcedureCard('bathroom', 'Bathroom Procedures', '🚻', {
                bg: 'bg-gradient-to-br from-purple-50 to-pink-50',
                border: 'border-purple-200',
                badge: 'bg-purple-500'
              })}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="activities">
          <div className="space-y-6">
            <Card className="bg-white/60 backdrop-blur-sm border-green-300/50">
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle className="text-slate-900">Emergency Activities</CardTitle>
                    <CardDescription className="text-slate-600">
                      Ready-to-use activities when plans fall through • Click fields to edit
                    </CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" onClick={addActivity} className="bg-white border-orange-300 text-slate-700 hover:bg-orange-50">
                      <Plus className="h-4 w-4 mr-2" />
                      Add Activity
                    </Button>
                    <Button onClick={saveData} disabled={saving} className="bg-orange-500 hover:bg-orange-600 text-white">
                      {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
                      Save Changes
                    </Button>
                  </div>
                </div>
              </CardHeader>
            </Card>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {activities.map((activity, index) => (
                <Card key={index} className="bg-white/60 backdrop-blur-sm border-slate-200 group">
                  <CardHeader className="pb-2">
                    <div className="flex justify-between items-start">
                      <Input
                        value={activity.title}
                        onChange={(e) => updateActivity(index, 'title', e.target.value)}
                        className="text-lg font-semibold text-slate-900 border-0 p-0 h-auto focus-visible:ring-0 focus-visible:ring-offset-0 bg-transparent"
                      />
                      <div className="flex items-center gap-2">
                        <Input
                          value={activity.duration}
                          onChange={(e) => updateActivity(index, 'duration', e.target.value)}
                          className="w-24 px-2 py-1 bg-blue-100 text-blue-800 text-xs font-semibold rounded border-0 text-center"
                        />
                        <Button 
                          size="sm" 
                          variant="ghost" 
                          className="h-7 w-7 p-0 opacity-0 group-hover:opacity-100 text-red-500 hover:text-red-700"
                          onClick={() => deleteActivity(index)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <p className="text-xs font-semibold text-slate-500 uppercase mb-1">Materials:</p>
                      <Input
                        value={activity.materials}
                        onChange={(e) => updateActivity(index, 'materials', e.target.value)}
                        className="text-sm text-slate-800 bg-white/50 border-slate-200"
                      />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-500 uppercase mb-1">Instructions:</p>
                      <Textarea
                        value={activity.instructions}
                        onChange={(e) => updateActivity(index, 'instructions', e.target.value)}
                        className="text-sm text-slate-800 bg-white/50 border-slate-200 min-h-[80px]"
                      />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
