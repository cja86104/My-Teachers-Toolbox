'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { Badge } from '@/components/ui/badge'
import { Plus, Search, Phone, Mail, Users, MessageSquare, Filter, Trash2, Edit } from 'lucide-react'

interface Log {
  id: string
  student_name: string
  parent_name: string | null
  date: string
  type: string
  subject: string
  notes: string
  follow_up_needed: boolean
  follow_up_date: string | null
  created_at: string
}

interface Student {
  id: string
  student_name: string
}

interface CommunicationLogProps {
  logs: Log[]
  students: Student[]
  userId: string
}

const COMMUNICATION_TYPES = [
  { value: 'email', label: 'Email', icon: Mail },
  { value: 'phone', label: 'Phone Call', icon: Phone },
  { value: 'in_person', label: 'In Person', icon: Users },
  { value: 'conference', label: 'Conference', icon: Users },
  { value: 'note', label: 'Note Home', icon: MessageSquare },
]

export function CommunicationLog({ logs: initialLogs, students, userId }: CommunicationLogProps) {
  const [logs, setLogs] = useState<Log[]>(initialLogs)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterType, setFilterType] = useState<string>('all')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingLog, setEditingLog] = useState<Log | null>(null)
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  // Form state
  const [studentName, setStudentName] = useState('')
  const [parentName, setParentName] = useState('')
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [type, setType] = useState('email')
  const [subject, setSubject] = useState('')
  const [notes, setNotes] = useState('')
  const [followUpNeeded, setFollowUpNeeded] = useState(false)
  const [followUpDate, setFollowUpDate] = useState('')

  const filteredLogs = logs.filter(log => {
    const matchesSearch = 
      log.student_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.notes.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesType = filterType === 'all' || log.type === filterType
    return matchesSearch && matchesType
  })

  const resetForm = () => {
    setStudentName('')
    setParentName('')
    setDate(new Date().toISOString().split('T')[0])
    setType('email')
    setSubject('')
    setNotes('')
    setFollowUpNeeded(false)
    setFollowUpDate('')
    setEditingLog(null)
  }

  const handleOpenDialog = (log?: Log) => {
    if (log) {
      setEditingLog(log)
      setStudentName(log.student_name)
      setParentName(log.parent_name || '')
      setDate(log.date)
      setType(log.type)
      setSubject(log.subject)
      setNotes(log.notes)
      setFollowUpNeeded(log.follow_up_needed)
      setFollowUpDate(log.follow_up_date || '')
    } else {
      resetForm()
    }
    setDialogOpen(true)
  }

  const handleSave = async () => {
    if (!studentName || !subject) {
      toast({
        title: 'Error',
        description: 'Student name and subject are required',
        variant: 'destructive',
      })
      return
    }

    setLoading(true)

    try {
      const logData = {
        student_name: studentName,
        parent_name: parentName || null,
        date,
        type,
        subject,
        notes,
        follow_up_needed: followUpNeeded,
        follow_up_date: followUpDate || null,
        user_id: userId,
      }

      const url = editingLog 
        ? `/api/communication/logs/${editingLog.id}`
        : '/api/communication/logs'
      
      const response = await fetch(url, {
        method: editingLog ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(logData),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to save log')
      }

      if (editingLog) {
        setLogs(logs.map(l => l.id === editingLog.id ? data.log : l))
      } else {
        setLogs([data.log, ...logs])
      }

      setDialogOpen(false)
      resetForm()

      toast({
        title: 'Success!',
        description: editingLog ? 'Log updated' : 'Log added',
      })
    } catch (error) {
      console.error('Error saving log:', error)
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to save log',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this log?')) return

    try {
      const response = await fetch(`/api/communication/logs/${id}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        throw new Error('Failed to delete log')
      }

      setLogs(logs.filter(l => l.id !== id))

      toast({
        title: 'Deleted',
        description: 'Log removed',
      })
    } catch (error) {
      console.error('Error deleting log:', error)
      toast({
        title: 'Error',
        description: 'Failed to delete log',
        variant: 'destructive',
      })
    }
  }

  const getTypeInfo = (typeValue: string) => {
    return COMMUNICATION_TYPES.find(t => t.value === typeValue) || COMMUNICATION_TYPES[0]
  }

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    })
  }

  return (
    <div className="space-y-6">
      {/* Header with Add Button */}
      <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
        <div className="flex flex-col md:flex-row gap-4 flex-1">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Search logs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-white border-slate-200"
            />
          </div>
          <Select value={filterType} onValueChange={setFilterType}>
            <SelectTrigger className="w-[180px] bg-white border-slate-200">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue placeholder="All types" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              {COMMUNICATION_TYPES.map((t) => (
                <SelectItem key={t.value} value={t.value}>
                  {t.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button
          onClick={() => handleOpenDialog()}
          className="bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Log Entry
        </Button>
      </div>

      {/* Follow-up Reminders */}
      {logs.some(l => l.follow_up_needed && l.follow_up_date && new Date(l.follow_up_date) <= new Date()) && (
        <Card className="bg-amber-50 border-amber-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-amber-800 text-lg">⏰ Follow-ups Due</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {logs
                .filter(l => l.follow_up_needed && l.follow_up_date && new Date(l.follow_up_date) <= new Date())
                .map(log => (
                  <div key={log.id} className="flex items-center justify-between p-2 bg-white rounded-lg">
                    <div>
                      <span className="font-medium text-slate-900">{log.student_name}</span>
                      <span className="text-slate-600 mx-2">-</span>
                      <span className="text-slate-600">{log.subject}</span>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleOpenDialog(log)}
                      className="text-amber-700 border-amber-300 hover:bg-amber-100"
                    >
                      Update
                    </Button>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Logs List */}
      <Card className="bg-white/60 backdrop-blur-sm border-slate-200">
        <CardHeader>
          <CardTitle className="text-slate-900">Communication History</CardTitle>
          <CardDescription className="text-slate-600">
            {filteredLogs.length} {filteredLogs.length === 1 ? 'entry' : 'entries'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {filteredLogs.length === 0 ? (
            <div className="text-center py-12 text-slate-500">
              <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No communication logs yet</p>
              <p className="text-sm">Click &quot;Add Log Entry&quot; to start tracking</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredLogs.map((log) => {
                const typeInfo = getTypeInfo(log.type)
                const TypeIcon = typeInfo.icon
                return (
                  <div
                    key={log.id}
                    className="p-4 bg-white rounded-lg border border-slate-200 hover:shadow-sm transition-shadow"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3">
                        <div className="p-2 rounded-lg bg-slate-100">
                          <TypeIcon className="h-4 w-4 text-slate-600" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium text-slate-900">{log.student_name}</span>
                            <Badge variant="secondary" className="text-xs">
                              {typeInfo.label}
                            </Badge>
                            {log.follow_up_needed && (
                              <Badge variant="outline" className="text-xs text-amber-700 border-amber-300">
                                Follow-up {log.follow_up_date ? formatDate(log.follow_up_date) : 'needed'}
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-slate-900 font-medium">{log.subject}</p>
                          {log.notes && (
                            <p className="text-sm text-slate-600 mt-1 line-clamp-2">{log.notes}</p>
                          )}
                          <p className="text-xs text-slate-400 mt-2">{formatDate(log.date)}</p>
                        </div>
                      </div>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleOpenDialog(log)}
                          className="text-slate-600 hover:text-slate-900"
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(log.id)}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-slate-900">
              {editingLog ? 'Edit Log Entry' : 'Add Log Entry'}
            </DialogTitle>
            <DialogDescription className="text-slate-600">
              Record a parent communication
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-slate-700">Student Name *</Label>
                {students.length > 0 ? (
                  <Select value={studentName} onValueChange={setStudentName}>
                    <SelectTrigger className="bg-white border-slate-200">
                      <SelectValue placeholder="Select student..." />
                    </SelectTrigger>
                    <SelectContent>
                      {students.map((s) => (
                        <SelectItem key={s.id} value={s.student_name}>
                          {s.student_name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <Input
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    placeholder="Enter student name"
                    className="bg-white border-slate-200"
                  />
                )}
              </div>
              <div className="space-y-2">
                <Label className="text-slate-700">Parent Name</Label>
                <Input
                  value={parentName}
                  onChange={(e) => setParentName(e.target.value)}
                  placeholder="Optional"
                  className="bg-white border-slate-200"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-slate-700">Date</Label>
                <Input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="bg-white border-slate-200"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-slate-700">Type</Label>
                <Select value={type} onValueChange={setType}>
                  <SelectTrigger className="bg-white border-slate-200">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {COMMUNICATION_TYPES.map((t) => (
                      <SelectItem key={t.value} value={t.value}>
                        {t.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-slate-700">Subject *</Label>
              <Input
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g., Discussed reading progress"
                className="bg-white border-slate-200"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-slate-700">Notes</Label>
              <Textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Details of the conversation..."
                rows={3}
                className="bg-white border-slate-200 text-slate-900"
              />
            </div>

            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={followUpNeeded}
                  onChange={(e) => setFollowUpNeeded(e.target.checked)}
                  className="rounded border-slate-300"
                />
                <span className="text-slate-700">Follow-up needed</span>
              </label>
              {followUpNeeded && (
                <Input
                  type="date"
                  value={followUpDate}
                  onChange={(e) => setFollowUpDate(e.target.value)}
                  className="bg-white border-slate-200 w-auto"
                />
              )}
            </div>

            <div className="flex gap-2 justify-end pt-4">
              <Button
                variant="outline"
                onClick={() => setDialogOpen(false)}
                className="border-slate-200"
              >
                Cancel
              </Button>
              <Button
                onClick={handleSave}
                disabled={loading}
                className="bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white"
              >
                {loading ? 'Saving...' : editingLog ? 'Update' : 'Add Entry'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
