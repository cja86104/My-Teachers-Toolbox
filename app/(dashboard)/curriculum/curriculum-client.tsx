'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/components/ui/use-toast'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import {
  Plus,
  Map,
  Trash2,
  Edit2,
  ChevronRight,
  Loader2,
  Calendar,
  BookOpen,
  Target,
} from 'lucide-react'

interface CurriculumUnit {
  id: string
  name: string
  description: string | null
  start_week: number
  end_week: number
  standards: string[]
  essential_questions: string[]
  resources: string[]
  sort_order: number
  color: string
}

interface CurriculumMap {
  id: string
  name: string
  description: string | null
  grade_level: string
  subject: string
  school_year: string
  is_shared: boolean
  created_at: string
  curriculum_units?: CurriculumUnit[]
}

const GRADE_LEVELS = ['K', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12']
const SUBJECTS = ['Math', 'ELA', 'Science', 'Social Studies', 'Art', 'Music', 'PE', 'Other']
const SCHOOL_YEARS = ['2024-2025', '2025-2026', '2026-2027']
const UNIT_COLORS = [
  '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6',
  '#ec4899', '#06b6d4', '#84cc16', '#f97316', '#6366f1',
]

export function CurriculumClient({ userId, defaultGrade }: { userId: string; defaultGrade: string }) {
  const { toast } = useToast()
  const [maps, setMaps] = useState<CurriculumMap[]>([])
  const [selectedMap, setSelectedMap] = useState<CurriculumMap | null>(null)
  const [loading, setLoading] = useState(true)

  const [createDialogOpen, setCreateDialogOpen] = useState(false)
  const [unitDialogOpen, setUnitDialogOpen] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [mapToDelete, setMapToDelete] = useState<string | null>(null)

  // Create map form
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [gradeLevel, setGradeLevel] = useState(defaultGrade)
  const [subject, setSubject] = useState('')
  const [schoolYear, setSchoolYear] = useState('2024-2025')
  const [saving, setSaving] = useState(false)

  // Create unit form
  const [unitName, setUnitName] = useState('')
  const [unitDescription, setUnitDescription] = useState('')
  const [unitStartWeek, setUnitStartWeek] = useState(1)
  const [unitEndWeek, setUnitEndWeek] = useState(4)
  const [unitStandards, setUnitStandards] = useState('')
  const [unitQuestions, setUnitQuestions] = useState('')
  const [unitColor, setUnitColor] = useState('#3b82f6')
  const [editingUnit, setEditingUnit] = useState<CurriculumUnit | null>(null)

  useEffect(() => {
    loadMaps()
  }, [])

  const loadMaps = async () => {
    try {
      const response = await fetch('/api/curriculum')
      const data = await response.json()
      setMaps(Array.isArray(data) ? data : [])
    } catch (error) {
      console.error('Failed to load curriculum maps:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadMapDetails = async (mapId: string) => {
    try {
      const response = await fetch(`/api/curriculum/${mapId}`)
      const data = await response.json()
      setSelectedMap(data)
    } catch (error) {
      console.error('Failed to load map details:', error)
    }
  }

  const handleCreateMap = async () => {
    if (!name || !gradeLevel || !subject || !schoolYear) {
      toast({ title: 'Missing Information', description: 'Please fill all required fields', variant: 'destructive' })
      return
    }

    setSaving(true)
    try {
      const response = await fetch('/api/curriculum', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, description, grade_level: gradeLevel, subject, school_year: schoolYear }),
      })

      if (!response.ok) throw new Error('Failed to create curriculum map')

      toast({ title: 'Curriculum Map Created', description: 'Start adding your units' })
      setCreateDialogOpen(false)
      resetMapForm()
      loadMaps()
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to create curriculum map', variant: 'destructive' })
    } finally {
      setSaving(false)
    }
  }

  const handleAddUnit = async () => {
    if (!selectedMap || !unitName || unitStartWeek > unitEndWeek) {
      toast({ title: 'Invalid Input', description: 'Check unit name and weeks', variant: 'destructive' })
      return
    }

    setSaving(true)
    try {
      const response = await fetch(`/api/curriculum/${selectedMap.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: editingUnit ? 'update_unit' : 'add_unit',
          unitId: editingUnit?.id,
          unit: {
            name: unitName,
            description: unitDescription,
            start_week: unitStartWeek,
            end_week: unitEndWeek,
            standards: unitStandards.split('\n').filter(Boolean),
            essential_questions: unitQuestions.split('\n').filter(Boolean),
            color: unitColor,
            sort_order: editingUnit?.sort_order || (selectedMap.curriculum_units?.length || 0),
          },
          updates: editingUnit ? {
            name: unitName,
            description: unitDescription,
            start_week: unitStartWeek,
            end_week: unitEndWeek,
            standards: unitStandards.split('\n').filter(Boolean),
            essential_questions: unitQuestions.split('\n').filter(Boolean),
            color: unitColor,
          } : undefined,
        }),
      })

      if (!response.ok) throw new Error('Failed to save unit')

      toast({ title: editingUnit ? 'Unit Updated' : 'Unit Added' })
      setUnitDialogOpen(false)
      resetUnitForm()
      loadMapDetails(selectedMap.id)
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to save unit', variant: 'destructive' })
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteUnit = async (unitId: string) => {
    if (!selectedMap) return

    try {
      const response = await fetch(`/api/curriculum/${selectedMap.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'delete_unit', unitId }),
      })

      if (!response.ok) throw new Error('Failed to delete unit')

      toast({ title: 'Unit Deleted' })
      loadMapDetails(selectedMap.id)
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to delete unit', variant: 'destructive' })
    }
  }

  const handleDeleteMap = async () => {
    if (!mapToDelete) return

    try {
      const response = await fetch(`/api/curriculum/${mapToDelete}`, { method: 'DELETE' })
      if (!response.ok) throw new Error('Failed to delete map')

      toast({ title: 'Curriculum Map Deleted' })
      setDeleteDialogOpen(false)
      setMapToDelete(null)
      if (selectedMap?.id === mapToDelete) setSelectedMap(null)
      loadMaps()
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to delete map', variant: 'destructive' })
    }
  }

  const resetMapForm = () => {
    setName('')
    setDescription('')
    setGradeLevel(defaultGrade)
    setSubject('')
    setSchoolYear('2024-2025')
  }

  const resetUnitForm = () => {
    setUnitName('')
    setUnitDescription('')
    setUnitStartWeek(1)
    setUnitEndWeek(4)
    setUnitStandards('')
    setUnitQuestions('')
    setUnitColor('#3b82f6')
    setEditingUnit(null)
  }

  const openEditUnit = (unit: CurriculumUnit) => {
    setEditingUnit(unit)
    setUnitName(unit.name)
    setUnitDescription(unit.description || '')
    setUnitStartWeek(unit.start_week)
    setUnitEndWeek(unit.end_week)
    setUnitStandards(unit.standards.join('\n'))
    setUnitQuestions(unit.essential_questions.join('\n'))
    setUnitColor(unit.color)
    setUnitDialogOpen(true)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-orange-500" />
      </div>
    )
  }

  // Detail view
  if (selectedMap) {
    const weeks = Array.from({ length: 40 }, (_, i) => i + 1)

    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Button variant="ghost" onClick={() => setSelectedMap(null)} className="text-slate-700 hover:text-slate-900 hover:bg-orange-50">
            ← Back to Maps
          </Button>
          <Dialog open={unitDialogOpen} onOpenChange={(open) => { setUnitDialogOpen(open); if (!open) resetUnitForm(); }}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white">
                <Plus className="h-4 w-4 mr-2" />
                Add Unit
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle className="text-slate-900">{editingUnit ? 'Edit Unit' : 'Add Unit'}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-slate-700">Unit Name *</Label>
                  <Input value={unitName} onChange={(e) => setUnitName(e.target.value)} placeholder="e.g., Fractions" className="bg-white border-slate-300 text-slate-900" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-slate-700">Start Week</Label>
                    <Input type="number" min={1} max={40} value={unitStartWeek} onChange={(e) => setUnitStartWeek(parseInt(e.target.value))} className="bg-white border-slate-300 text-slate-900" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-slate-700">End Week</Label>
                    <Input type="number" min={1} max={40} value={unitEndWeek} onChange={(e) => setUnitEndWeek(parseInt(e.target.value))} className="bg-white border-slate-300 text-slate-900" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-slate-700">Color</Label>
                  <div className="flex gap-2 flex-wrap">
                    {UNIT_COLORS.map(c => (
                      <button
                        key={c}
                        onClick={() => setUnitColor(c)}
                        className={`w-8 h-8 rounded-full border-2 ${unitColor === c ? 'border-slate-900' : 'border-transparent'}`}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-slate-700">Standards (one per line)</Label>
                  <Textarea value={unitStandards} onChange={(e) => setUnitStandards(e.target.value)} placeholder="3.NF.1&#10;3.NF.2" rows={3} className="bg-white border-slate-300 text-slate-900" />
                </div>
                <div className="space-y-2">
                  <Label className="text-slate-700">Essential Questions (one per line)</Label>
                  <Textarea value={unitQuestions} onChange={(e) => setUnitQuestions(e.target.value)} placeholder="What is a fraction?" rows={3} className="bg-white border-slate-300 text-slate-900" />
                </div>
                <Button onClick={handleAddUnit} className="w-full bg-orange-500 hover:bg-orange-600 text-white" disabled={saving}>
                  {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  {editingUnit ? 'Update Unit' : 'Add Unit'}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <Card className="bg-white/80 backdrop-blur-sm border-orange-200">
          <CardHeader>
            <CardTitle className="text-slate-900">{selectedMap.name}</CardTitle>
            <CardDescription className="text-slate-600">
              Grade {selectedMap.grade_level} • {selectedMap.subject} • {selectedMap.school_year}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {/* Timeline View */}
            <div className="overflow-x-auto">
              <div className="min-w-[1200px]">
                {/* Week headers */}
                <div className="flex border-b-2 border-slate-400 pb-2 mb-4">
                  <div className="w-32 flex-shrink-0 font-semibold text-slate-800">Unit</div>
                  <div className="flex-1 flex">
                    {weeks.map(w => (
                      <div key={w} className="flex-1 text-center text-xs font-medium text-slate-700 min-w-[28px]">
                        {w}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Units */}
                {selectedMap.curriculum_units?.length === 0 ? (
                  <div className="text-center py-8 text-slate-600">
                    <Calendar className="h-12 w-12 mx-auto mb-2 text-slate-400" />
                    <p>No units yet. Add your first unit to start mapping!</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {selectedMap.curriculum_units?.map(unit => (
                      <div key={unit.id} className="flex items-center group">
                        <div className="w-32 flex-shrink-0 pr-2">
                          <button
                            onClick={() => openEditUnit(unit)}
                            className="text-left hover:text-orange-600 transition-colors"
                          >
                            <p className="font-medium text-sm truncate text-slate-800">{unit.name}</p>
                            <p className="text-xs text-slate-500">Wk {unit.start_week}-{unit.end_week}</p>
                          </button>
                        </div>
                        <div className="flex-1 flex relative h-8">
                          {weeks.map(w => (
                            <div key={w} className="flex-1 border-l border-slate-400 min-w-[28px]" />
                          ))}
                          <div
                            className="absolute h-6 top-1 rounded-full flex items-center justify-center text-white text-xs font-medium cursor-pointer hover:opacity-80 shadow-sm"
                            style={{
                              left: `${((unit.start_week - 1) / 40) * 100}%`,
                              width: `${((unit.end_week - unit.start_week + 1) / 40) * 100}%`,
                              backgroundColor: unit.color,
                            }}
                            onClick={() => openEditUnit(unit)}
                          >
                            {unit.standards.length > 0 && (
                              <span className="truncate px-2">{unit.standards.length} standards</span>
                            )}
                          </div>
                        </div>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDeleteUnit(unit.id)}
                          className="opacity-0 group-hover:opacity-100 text-red-600 hover:text-red-700 hover:bg-red-50 ml-2"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Standards Coverage */}
        {selectedMap.curriculum_units && selectedMap.curriculum_units.length > 0 && (
          <Card className="bg-white/80 backdrop-blur-sm border-orange-200">
            <CardHeader>
              <CardTitle className="text-lg text-slate-900 flex items-center gap-2">
                <Target className="h-5 w-5 text-orange-500" />
                Standards Coverage
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {Array.from(new Set(selectedMap.curriculum_units.flatMap(u => u.standards))).map(standard => (
                  <Badge key={standard} variant="secondary" className="bg-orange-100 text-orange-800 border-orange-200">
                    {standard}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    )
  }

  // List view
  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white">
              <Plus className="h-4 w-4 mr-2" />
              New Curriculum Map
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="text-slate-900">Create Curriculum Map</DialogTitle>
              <DialogDescription className="text-slate-600">Plan your year with standards-aligned units</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-slate-700">Map Name *</Label>
                <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g., 3rd Grade Math" className="bg-white border-slate-300 text-slate-900" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-slate-700">Grade Level *</Label>
                  <Select value={gradeLevel} onValueChange={setGradeLevel}>
                    <SelectTrigger aria-label="Selection" className="bg-white border-slate-300 text-slate-900">
<SelectValue placeholder="Select" /></SelectTrigger>
                    <SelectContent>
                      {GRADE_LEVELS.map(g => <SelectItem key={g} value={g}>Grade {g}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-slate-700">Subject *</Label>
                  <Select value={subject} onValueChange={setSubject}>
                    <SelectTrigger aria-label="Selection" className="bg-white border-slate-300 text-slate-900">
<SelectValue placeholder="Select" /></SelectTrigger>
                    <SelectContent>
                      {SUBJECTS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-slate-700">School Year *</Label>
                <Select value={schoolYear} onValueChange={setSchoolYear}>
                  <SelectTrigger aria-label="Selection" className="bg-white border-slate-300 text-slate-900"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {SCHOOL_YEARS.map(y => <SelectItem key={y} value={y}>{y}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-slate-700">Description</Label>
                <Textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Optional description" rows={2} className="bg-white border-slate-300 text-slate-900" />
              </div>
              <Button onClick={handleCreateMap} className="w-full bg-orange-500 hover:bg-orange-600 text-white" disabled={saving}>
                {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Create Map
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {maps.length === 0 ? (
        <Card className="bg-white/80 backdrop-blur-sm border-orange-200">
          <CardContent className="py-12 text-center">
            <Map className="h-12 w-12 text-slate-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-slate-900 mb-2">No Curriculum Maps Yet</h3>
            <p className="text-slate-600 mb-4">Create your first curriculum map to plan your year</p>
            <Button onClick={() => setCreateDialogOpen(true)} className="bg-orange-500 hover:bg-orange-600 text-white">
              <Plus className="h-4 w-4 mr-2" />
              Create Your First Map
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {maps.map(map => (
            <Card
              key={map.id}
              className="bg-white/80 backdrop-blur-sm border-orange-200 hover:shadow-lg transition-all cursor-pointer group"
              onClick={() => loadMapDetails(map.id)}
            >
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant="outline" className="border-orange-300 text-slate-700">Grade {map.grade_level}</Badge>
                      <Badge variant="outline" className="border-orange-300 text-slate-700">{map.subject}</Badge>
                    </div>
                    <CardTitle className="text-lg text-slate-900">{map.name}</CardTitle>
                    <CardDescription className="text-slate-600">{map.school_year}</CardDescription>
                  </div>
                  <ChevronRight className="h-5 w-5 text-slate-400 group-hover:text-orange-500 transition-colors" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">
                    <BookOpen className="h-4 w-4 inline mr-1 text-orange-500" />
                    {(map as CurriculumMap & { curriculum_units?: { count: number }[] }).curriculum_units?.[0]?.count || 0} units
                  </span>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={(e) => {
                      e.stopPropagation()
                      setMapToDelete(map.id)
                      setDeleteDialogOpen(true)
                    }}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50 opacity-0 group-hover:opacity-100"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-slate-900">Delete Curriculum Map?</AlertDialogTitle>
            <AlertDialogDescription className="text-slate-600">
              This will delete the map and all its units. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="text-slate-700">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteMap} className="bg-red-600 hover:bg-red-700 text-white">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
