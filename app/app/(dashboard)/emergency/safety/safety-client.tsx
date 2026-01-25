'use client'

import { useState, useEffect } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { AlertTriangle, Heart, Shield, Copy, Save, Plus, Trash2, Loader2, Edit2, Check, X, Flame, Lock, AlertCircle, FileDown } from 'lucide-react'
import { IncidentReport } from './incident-report'
import { MedicalLog } from './medical-log'
import { useToast } from '@/components/ui/use-toast'

interface Profile {
  id: string
  grade_level: string | null
}

const DEFAULT_PROCEDURES = {
  fire: [
    "Stop all activities immediately",
    "Leave all belongings",
    "Line up quickly and quietly at the door",
    "Take attendance clipboard",
    "Walk quickly to designated exit",
    "Go to assembly point on field",
    "Take attendance immediately",
    "Report any missing students to admin",
    "Wait for all-clear signal"
  ],
  lockdown: [
    "Lock classroom door immediately",
    "Turn off lights",
    "Move students away from doors and windows",
    "Students sit quietly against wall",
    "Take attendance silently",
    "Do not open door for anyone",
    "Wait for official all-clear from admin",
    "Keep students calm and quiet"
  ],
  medical: [
    "Stay calm",
    "Do not move injured student unless danger",
    "Send reliable student to office for help",
    "Call office immediately",
    "Clear area around student",
    "Stay with student until help arrives",
    "Do not give food, water, or medication",
    "Document incident after resolved"
  ],
  allergy: [
    "Call 911 and office immediately",
    "Use student's EpiPen if available (outer thigh)",
    "Have student lie down, elevate feet",
    "Monitor breathing and consciousness",
    "Second dose may be given after 5-10 minutes",
    "Stay with student until paramedics arrive"
  ]
}

const DEFAULT_CONTACTS = [
  { role: "Main Office", extension: "0", name: "" },
  { role: "Nurse", extension: "", name: "" },
  { role: "Principal", extension: "", name: "" },
  { role: "Counselor", extension: "", name: "" },
  { role: "Security", extension: "", name: "" },
]

export function SafetyClient({ profile }: { profile: Profile }) {
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  
  // Editable procedures state
  const [procedures, setProcedures] = useState(DEFAULT_PROCEDURES)
  const [contacts, setContacts] = useState(DEFAULT_CONTACTS)
  
  // Edit mode tracking
  const [editingProcedure, setEditingProcedure] = useState<{category: string, index: number} | null>(null)
  const [editValue, setEditValue] = useState('')

  // Load saved data on mount
  useEffect(() => {
    loadSavedData()
  }, [])

  const loadSavedData = async () => {
    try {
      const response = await fetch('/api/emergency/safety-settings')
      if (response.ok) {
        const data = await response.json()
        if (data.procedures) {
          setProcedures(data.procedures)
        }
        if (data.contacts) {
          setContacts(data.contacts)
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
      const response = await fetch('/api/emergency/safety-settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ procedures, contacts })
      })
      
      if (!response.ok) throw new Error('Failed to save')
      
      toast({ title: 'Saved!', description: 'Your emergency procedures have been saved' })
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

  // Contact editing
  const updateContact = (index: number, field: string, value: string) => {
    setContacts(prev => prev.map((contact, i) => 
      i === index ? { ...contact, [field]: value } : contact
    ))
  }

  const copyProcedures = (category: string, items: string[]) => {
    const text = `${category.toUpperCase()} PROCEDURES:\n\n${items.map((item, i) => `${i + 1}. ${item}`).join('\n')}`
    navigator.clipboard.writeText(text)
    toast({ title: 'Copied!', description: 'Procedures copied to clipboard' })
  }

  const copyAllProcedures = () => {
    let text = "EMERGENCY PROCEDURES\n\n"
    text += "FIRE DRILL:\n" + procedures.fire.map((item, i) => `${i + 1}. ${item}`).join('\n') + "\n\n"
    text += "LOCKDOWN:\n" + procedures.lockdown.map((item, i) => `${i + 1}. ${item}`).join('\n') + "\n\n"
    text += "MEDICAL EMERGENCY:\n" + procedures.medical.map((item, i) => `${i + 1}. ${item}`).join('\n') + "\n\n"
    text += "ALLERGIC REACTION:\n" + procedures.allergy.map((item, i) => `${i + 1}. ${item}`).join('\n')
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
            <Button size="sm" variant="ghost" onClick={() => copyProcedures(title, procedures[category])} className="text-slate-600 hover:text-slate-900">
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
        <h1 className="text-4xl font-bold text-slate-900">Student Safety & Medical</h1>
        <p className="text-slate-600 mt-2 text-lg">
          Document incidents and track student health information
        </p>
      </div>

      <Tabs defaultValue="incident" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3 bg-white/60 backdrop-blur-sm border border-slate-200/50 p-1 rounded-lg">
          <TabsTrigger value="incident" className="text-slate-700 data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-sm">
            <AlertTriangle className="h-4 w-4 mr-2" />
            Incident Report
          </TabsTrigger>
          <TabsTrigger value="medical" className="text-slate-700 data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-sm">
            <Heart className="h-4 w-4 mr-2" />
            Medical Log
          </TabsTrigger>
          <TabsTrigger value="emergency" className="text-slate-700 data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-sm">
            <Shield className="h-4 w-4 mr-2" />
            Emergency Procedures
          </TabsTrigger>
        </TabsList>

        <TabsContent value="incident">
          <IncidentReport profile={profile} />
        </TabsContent>

        <TabsContent value="medical">
          <MedicalLog profile={profile} />
        </TabsContent>

        <TabsContent value="emergency">
          <div className="space-y-6">
            <Card className="bg-white/60 backdrop-blur-sm border-red-300/50">
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle className="text-slate-900">⚠️ Emergency Procedures Quick Reference</CardTitle>
                    <CardDescription className="text-slate-600">
                      Click any step to edit • Changes save when you click Save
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
              {renderProcedureCard('fire', 'Fire Drill / Emergency', '🔥', {
                bg: 'bg-gradient-to-br from-red-50 to-orange-50',
                border: 'border-red-200',
                badge: 'bg-red-500'
              })}
              
              {renderProcedureCard('lockdown', 'Lockdown', '🔒', {
                bg: 'bg-gradient-to-br from-orange-50 to-amber-50',
                border: 'border-orange-200',
                badge: 'bg-orange-500'
              })}
              
              {renderProcedureCard('medical', 'Medical Emergency', '🏥', {
                bg: 'bg-gradient-to-br from-pink-50 to-rose-50',
                border: 'border-pink-200',
                badge: 'bg-pink-500'
              })}
              
              {renderProcedureCard('allergy', 'Allergic Reaction', '⚠️', {
                bg: 'bg-gradient-to-br from-purple-50 to-violet-50',
                border: 'border-purple-200',
                badge: 'bg-purple-500'
              })}
            </div>

            <Card className="bg-blue-50 border-blue-300">
              <CardHeader>
                <CardTitle className="text-slate-900">📞 Important Contacts</CardTitle>
                <CardDescription className="text-slate-600">
                  Fill in your school's specific contact information
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-3 gap-4">
                  {contacts.map((contact, index) => (
                    <div key={index} className="p-3 bg-white rounded-lg border border-blue-200 space-y-2">
                      <p className="font-semibold text-slate-900">{contact.role}</p>
                      <div className="flex gap-2">
                        <Input
                          placeholder="Ext"
                          value={contact.extension}
                          onChange={(e) => updateContact(index, 'extension', e.target.value)}
                          className="w-20 h-8 text-sm bg-white border-slate-300"
                        />
                        <Input
                          placeholder="Name"
                          value={contact.name}
                          onChange={(e) => updateContact(index, 'name', e.target.value)}
                          className="flex-1 h-8 text-sm bg-white border-slate-300"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
