'use client'

import { useState, useEffect } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { UserCheck, Calendar, ClipboardList, Copy, Save, Plus, Trash2, Loader2, Edit2, Check, X } from 'lucide-react'
import { CoverageRequest } from './coverage-request'
import { useToast } from '@/components/ui/use-toast'

interface Profile {
  id: string
  grade_level: string | null
}

interface ScheduleItem {
  time: string
  subject: string
}

interface DutyItem {
  day: string
  duty: string
  time: string
  location: string
}

const DEFAULT_SCHEDULE: ScheduleItem[] = [
  { time: "8:00 - 8:30", subject: "Morning Meeting / SEL" },
  { time: "8:30 - 9:30", subject: "ELA Block 1" },
  { time: "9:30 - 10:15", subject: "ELA Block 2" },
  { time: "10:15 - 10:30", subject: "Snack / Brain Break" },
  { time: "10:30 - 11:30", subject: "Math" },
  { time: "11:30 - 12:00", subject: "Lunch" },
  { time: "12:00 - 12:30", subject: "Recess" },
  { time: "12:30 - 1:15", subject: "Science / Social Studies" },
  { time: "1:15 - 2:00", subject: "Specials (Art/Music/PE)" },
  { time: "2:00 - 2:30", subject: "Independent Reading / Centers" },
  { time: "2:30 - 2:45", subject: "Pack Up / Dismissal" },
]

const DEFAULT_DUTIES: DutyItem[] = [
  { day: "Monday", duty: "Morning Bus Duty", time: "7:45 - 8:00 AM", location: "Front entrance" },
  { day: "Tuesday", duty: "Lunch Duty", time: "11:30 AM - 12:00 PM", location: "Cafeteria" },
  { day: "Wednesday", duty: "Recess Duty", time: "12:00 - 12:30 PM", location: "Playground" },
  { day: "Thursday", duty: "No Duty", time: "-", location: "-" },
  { day: "Friday", duty: "Dismissal Duty", time: "2:30 - 2:45 PM", location: "Car line" },
]

export function CoverageClient({ profile }: { profile: Profile }) {
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  
  // Start empty — load from DB on mount; user can apply the template if starting fresh
  const [schedule, setSchedule] = useState<ScheduleItem[]>([])
  const [duties, setDuties] = useState<DutyItem[]>([])
  
  // Edit mode tracking for schedule
  const [editingSchedule, setEditingSchedule] = useState<{index: number, field: 'time' | 'subject'} | null>(null)
  const [editValue, setEditValue] = useState('')

  // Load saved data on mount
  useEffect(() => {
    loadSavedData()
  }, [])

  const loadSavedData = async () => {
    try {
      const response = await fetch('/api/emergency/coverage-settings')
      if (response.ok) {
        const data = await response.json()
        if (data.schedule && Array.isArray(data.schedule) && data.schedule.length > 0) {
          setSchedule(data.schedule)
        }
        if (data.duties && Array.isArray(data.duties) && data.duties.length > 0) {
          setDuties(data.duties)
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
      const response = await fetch('/api/emergency/coverage-settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ schedule, duties })
      })
      
      if (!response.ok) throw new Error('Failed to save')
      
      toast({ title: 'Saved!', description: 'Your schedule and duties have been saved' })
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to save changes', variant: 'destructive' })
    } finally {
      setSaving(false)
    }
  }

  // Schedule editing functions
  const startEditSchedule = (index: number, field: 'time' | 'subject', value: string) => {
    setEditingSchedule({ index, field })
    setEditValue(value)
  }

  const saveEditSchedule = () => {
    if (!editingSchedule) return
    const { index, field } = editingSchedule
    setSchedule(prev => prev.map((item, i) => 
      i === index ? { ...item, [field]: editValue } : item
    ))
    setEditingSchedule(null)
    setEditValue('')
  }

  const cancelEditSchedule = () => {
    setEditingSchedule(null)
    setEditValue('')
  }

  const addScheduleItem = () => {
    setSchedule(prev => [...prev, { time: "0:00 - 0:00", subject: "New Period - click to edit" }])
  }

  const deleteScheduleItem = (index: number) => {
    setSchedule(prev => prev.filter((_, i) => i !== index))
  }

  // Duty editing functions
  const updateDuty = (index: number, field: keyof DutyItem, value: string) => {
    setDuties(prev => prev.map((duty, i) => 
      i === index ? { ...duty, [field]: value } : duty
    ))
  }

  const addDuty = () => {
    setDuties(prev => [...prev, { day: "Day", duty: "New Duty", time: "0:00 AM", location: "Location" }])
  }

  const deleteDuty = (index: number) => {
    setDuties(prev => prev.filter((_, i) => i !== index))
  }

  const copySchedule = () => {
    const text = "DAILY SCHEDULE\n\n" + schedule.map(item => `${item.time}: ${item.subject}`).join('\n')
    navigator.clipboard.writeText(text)
    toast({ title: 'Copied!', description: 'Schedule copied to clipboard' })
  }

  const copyDuties = () => {
    const text = "DUTY SCHEDULE\n\n" + duties.map(d => `${d.day}: ${d.duty} (${d.time}) - ${d.location}`).join('\n')
    navigator.clipboard.writeText(text)
    toast({ title: 'Copied!', description: 'Duty schedule copied to clipboard' })
  }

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
        <h1 className="text-4xl font-bold text-slate-900">Coverage & Schedule</h1>
        <p className="text-slate-600 mt-2 text-lg">
          Request coverage and manage scheduling needs
        </p>
      </div>

      <Tabs defaultValue="request" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3 bg-white/60 backdrop-blur-sm border border-slate-200/50 p-1 rounded-lg">
          <TabsTrigger value="request" className="text-slate-700 data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-sm">
            <UserCheck className="h-4 w-4 mr-2" />
            Coverage Request
          </TabsTrigger>
          <TabsTrigger value="schedule" className="text-slate-700 data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-sm">
            <Calendar className="h-4 w-4 mr-2" />
            My Schedule
          </TabsTrigger>
          <TabsTrigger value="duties" className="text-slate-700 data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-sm">
            <ClipboardList className="h-4 w-4 mr-2" />
            Duty Schedule
          </TabsTrigger>
        </TabsList>

        <TabsContent value="request">
          <CoverageRequest profile={profile} />
        </TabsContent>

        <TabsContent value="schedule">
          <div className="space-y-6">
            <Card className="bg-white/60 backdrop-blur-sm border-blue-300/50">
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle className="text-slate-900">📅 Daily Schedule Template</CardTitle>
                    <CardDescription className="text-slate-600">
                      Click any field to edit • Add or remove periods as needed
                    </CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" onClick={copySchedule} className="bg-white border-orange-300 text-slate-700 hover:bg-orange-50">
                      <Copy className="h-4 w-4 mr-2" />
                      Copy
                    </Button>
                    <Button variant="outline" onClick={addScheduleItem} className="bg-white border-orange-300 text-slate-700 hover:bg-orange-50">
                      <Plus className="h-4 w-4 mr-2" />
                      Add Period
                    </Button>
                    <Button onClick={saveData} disabled={saving} className="bg-orange-500 hover:bg-orange-600 text-white">
                      {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
                      Save Changes
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {schedule.length === 0 && (
                    <div className="text-center py-8 text-slate-500">
                      <Calendar className="h-10 w-10 mx-auto mb-3 opacity-40" />
                      <p className="font-medium text-slate-700 mb-1">No schedule saved yet</p>
                      <p className="text-sm mb-4">Add periods manually or start with a sample template</p>
                      <Button
                        variant="outline"
                        onClick={() => setSchedule(DEFAULT_SCHEDULE)}
                        className="bg-white border-orange-300 text-slate-700 hover:bg-orange-50"
                      >
                        Load Sample Template
                      </Button>
                    </div>
                  )}
                  {schedule.map((item, index) => (
                    <div key={index} className="flex items-center gap-4 p-3 bg-slate-50 rounded-lg border border-slate-200 group">
                      {/* Time Field */}
                      {editingSchedule?.index === index && editingSchedule?.field === 'time' ? (
                        <div className="flex gap-1 w-36">
                          <Input
                            value={editValue}
                            onChange={(e) => setEditValue(e.target.value)}
                            className="flex-1 h-8 text-sm bg-white font-mono"
                            autoFocus
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') saveEditSchedule()
                              if (e.key === 'Escape') cancelEditSchedule()
                            }}
                          />
                          <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-green-600" onClick={saveEditSchedule}>
                            <Check className="h-4 w-4" />
                          </Button>
                          <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-red-600" onClick={cancelEditSchedule}>
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ) : (
                        <span 
                          className="font-mono text-sm text-slate-900 w-36 cursor-pointer hover:text-orange-600 flex items-center gap-1"
                          onClick={() => startEditSchedule(index, 'time', item.time)}
                        >
                          {item.time}
                          <Edit2 className="h-3 w-3 opacity-0 group-hover:opacity-50" />
                        </span>
                      )}

                      {/* Subject Field */}
                      {editingSchedule?.index === index && editingSchedule?.field === 'subject' ? (
                        <div className="flex gap-1 flex-1">
                          <Input
                            value={editValue}
                            onChange={(e) => setEditValue(e.target.value)}
                            className="flex-1 h-8 text-sm bg-white"
                            autoFocus
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') saveEditSchedule()
                              if (e.key === 'Escape') cancelEditSchedule()
                            }}
                          />
                          <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-green-600" onClick={saveEditSchedule}>
                            <Check className="h-4 w-4" />
                          </Button>
                          <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-red-600" onClick={cancelEditSchedule}>
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ) : (
                        <div className="flex-1 flex items-center justify-between">
                          <span 
                            className="text-slate-900 font-medium cursor-pointer hover:text-orange-600 flex items-center gap-1"
                            onClick={() => startEditSchedule(index, 'subject', item.subject)}
                          >
                            {item.subject}
                            <Edit2 className="h-3 w-3 opacity-0 group-hover:opacity-50" />
                          </span>
                          <Button 
                            size="sm" 
                            variant="ghost" 
                            className="h-7 w-7 p-0 opacity-0 group-hover:opacity-100 text-red-500 hover:text-red-700"
                            onClick={() => deleteScheduleItem(index)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="duties">
          <div className="space-y-6">
            <Card className="bg-white/60 backdrop-blur-sm border-green-300/50">
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle className="text-slate-900">📋 Weekly Duty Schedule</CardTitle>
                    <CardDescription className="text-slate-600">
                      Edit your assigned duties for the week • Click any field to modify
                    </CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" onClick={copyDuties} className="bg-white border-orange-300 text-slate-700 hover:bg-orange-50">
                      <Copy className="h-4 w-4 mr-2" />
                      Copy
                    </Button>
                    <Button variant="outline" onClick={addDuty} className="bg-white border-orange-300 text-slate-700 hover:bg-orange-50">
                      <Plus className="h-4 w-4 mr-2" />
                      Add Duty
                    </Button>
                    <Button onClick={saveData} disabled={saving} className="bg-orange-500 hover:bg-orange-600 text-white">
                      {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
                      Save Changes
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  {duties.length === 0 && (
                    <div className="text-center py-8 text-slate-500">
                      <ClipboardList className="h-10 w-10 mx-auto mb-3 opacity-40" />
                      <p className="font-medium text-slate-700 mb-1">No duties saved yet</p>
                      <p className="text-sm mb-4">Add duties manually or start with a sample template</p>
                      <Button
                        variant="outline"
                        onClick={() => setDuties(DEFAULT_DUTIES)}
                        className="bg-white border-orange-300 text-slate-700 hover:bg-orange-50"
                      >
                        Load Sample Template
                      </Button>
                    </div>
                  )}
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-slate-200">
                        <th className="text-left p-3 text-slate-900 font-semibold">Day</th>
                        <th className="text-left p-3 text-slate-900 font-semibold">Duty</th>
                        <th className="text-left p-3 text-slate-900 font-semibold">Time</th>
                        <th className="text-left p-3 text-slate-900 font-semibold">Location</th>
                        <th className="w-10"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {duties.map((duty, index) => (
                        <tr key={index} className="border-b border-slate-100 group">
                          <td className="p-2">
                            <Input
                              value={duty.day}
                              onChange={(e) => updateDuty(index, 'day', e.target.value)}
                              className="h-9 text-sm bg-white border-slate-200 text-slate-900 font-medium"
                            />
                          </td>
                          <td className="p-2">
                            <Input
                              value={duty.duty}
                              onChange={(e) => updateDuty(index, 'duty', e.target.value)}
                              className="h-9 text-sm bg-white border-slate-200 text-slate-900"
                            />
                          </td>
                          <td className="p-2">
                            <Input
                              value={duty.time}
                              onChange={(e) => updateDuty(index, 'time', e.target.value)}
                              className="h-9 text-sm bg-white border-slate-200 text-slate-900"
                            />
                          </td>
                          <td className="p-2">
                            <Input
                              value={duty.location}
                              onChange={(e) => updateDuty(index, 'location', e.target.value)}
                              className="h-9 text-sm bg-white border-slate-200 text-slate-900"
                            />
                          </td>
                          <td className="p-2">
                            <Button 
                              size="sm" 
                              variant="ghost" 
                              className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 text-red-500 hover:text-red-700"
                              onClick={() => deleteDuty(index)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-yellow-50 border-yellow-300">
              <CardContent className="pt-6">
                <p className="text-slate-900">
                  <strong>Note:</strong> If you need to swap a duty, contact the office or use the Coverage Request form above to find a replacement.
                </p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
