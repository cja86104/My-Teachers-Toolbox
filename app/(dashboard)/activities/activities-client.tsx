'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/components/ui/use-toast'
import { Sparkles, Save, Star, Copy, Trash2, Undo2, Eye, X } from 'lucide-react'
import { readSSEStream, parseStreamedJSON } from '@/lib/ai/stream-client'
import { RefineToolbar } from '@/components/ai/refine-toolbar'
import { DocumentSaveMenu } from '@/components/export/document-save-menu'
import { activityToDocument } from '@/lib/export/activity-document'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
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
  school_name: string | null
}

interface Activity {
  id?: string
  title: string
  subject: string
  duration: string
  activity_type: string
  instructions: string
  materials: string
  assessment: string
  differentiation: string
  is_favorite?: boolean
  created_at?: string
}

export function ActivitiesClient({ profile }: { profile: Profile | null }) {
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [savedActivities, setSavedActivities] = useState<Activity[]>([])
  const [viewingActivity, setViewingActivity] = useState<Activity | null>(null)
  
  const [subject, setSubject] = useState('math')
  const [duration, setDuration] = useState('30')
  const [activityType, setActivityType] = useState('individual')
  const [materials, setMaterials] = useState('basic')
  const [topic, setTopic] = useState('')
  
  const [generatedActivity, setGeneratedActivity] = useState<Activity | null>(null)
  const [originalActivity, setOriginalActivity] = useState<Activity | null>(null)

  useEffect(() => {
    loadSavedActivities()
  }, [])

  const loadSavedActivities = async () => {
    try {
      const response = await fetch('/api/activities')
      if (!response.ok) {
        console.error('Failed to fetch activities')
        setSavedActivities([])
        return
      }
      const data = await response.json()
      setSavedActivities(Array.isArray(data) ? data : [])
    } catch (error) {
      console.error('Failed to load activities:', error)
      setSavedActivities([])
    }
  }

  const handleGenerate = async () => {
    setLoading(true)
    setGeneratedActivity(null)

    try {
      const response = await fetch('/api/activities/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          grade_level: profile?.grade_level || 'Elementary',
          subject,
          duration,
          activity_type: activityType,
          materials,
          topic,
        }),
      })

      if (!response.ok) throw new Error('Failed to generate')

      const text = await readSSEStream(response)
      const activity = parseStreamedJSON<Activity>(text)
      setGeneratedActivity(activity)
      setOriginalActivity(activity)

      toast({
        title: 'Activity Generated!',
        description: 'Review your custom activity below',
      })
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to generate activity',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    if (!generatedActivity) return

    try {
      const response = await fetch('/api/activities', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(generatedActivity),
      })

      if (!response.ok) throw new Error('Failed to save')

      toast({
        title: 'Activity Saved!',
        description: 'Added to your library',
      })

      loadSavedActivities()
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to save activity',
        variant: 'destructive',
      })
    }
  }

  const handleDelete = async (id: string) => {
    try {
      const response = await fetch(`/api/activities/${id}`, {
        method: 'DELETE',
      })

      if (!response.ok) throw new Error('Failed to delete')

      toast({
        title: 'Activity Deleted',
        description: 'Removed from your library',
      })

      loadSavedActivities()
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete activity',
        variant: 'destructive',
      })
    }
  }

  const handleGenerateSimilar = () => {
    if (generatedActivity) {
      setSubject(generatedActivity.subject)
      setDuration(generatedActivity.duration)
      setActivityType(generatedActivity.activity_type)
      handleGenerate()
    }
  }

  const updateActivityField = (field: keyof Activity, value: string) => {
    if (generatedActivity) {
      setGeneratedActivity({ ...generatedActivity, [field]: value })
    }
  }

  const handleRevert = () => {
    if (originalActivity) {
      setGeneratedActivity(originalActivity)
      toast({
        title: 'Reverted',
        description: 'Activity restored to original version',
      })
    }
  }

  const hasChanges = generatedActivity && originalActivity && 
    JSON.stringify(generatedActivity) !== JSON.stringify(originalActivity)

  return (
    <>
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-4xl font-bold text-slate-900">Activity Generator</h1>
        <p className="text-slate-900 mt-2 text-lg">
          AI-powered custom activities for any subject, any time
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <Card className="bg-white/60 backdrop-blur-sm sticky top-6 text-slate-900">
            <CardHeader>
              <CardTitle className="text-slate-900">Activity Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label className="text-slate-600">Subject *</Label>
                <Select value={subject} onValueChange={setSubject}>
                  <SelectTrigger aria-label="Filter" className="bg-white/60 border-blue-300/50 text-slate-900">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="math">Math</SelectItem>
                    <SelectItem value="reading">Reading/ELA</SelectItem>
                    <SelectItem value="science">Science</SelectItem>
                    <SelectItem value="social_studies">Social Studies</SelectItem>
                    <SelectItem value="art">Art</SelectItem>
                    <SelectItem value="pe">PE/Movement</SelectItem>
                    <SelectItem value="music">Music</SelectItem>
                    <SelectItem value="sel">SEL/Character Ed</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-slate-600">Duration *</Label>
                <Select value={duration} onValueChange={setDuration}>
                  <SelectTrigger aria-label="Filter" className="bg-white/60 border-blue-300/50 text-slate-900">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="10">10 minutes</SelectItem>
                    <SelectItem value="15">15 minutes</SelectItem>
                    <SelectItem value="20">20 minutes</SelectItem>
                    <SelectItem value="30">30 minutes</SelectItem>
                    <SelectItem value="45">45 minutes</SelectItem>
                    <SelectItem value="60">60 minutes</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-slate-600">Activity Type *</Label>
                <Select value={activityType} onValueChange={setActivityType}>
                  <SelectTrigger aria-label="Filter" className="bg-white/60 border-blue-300/50 text-slate-900">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="individual">Individual Work</SelectItem>
                    <SelectItem value="partner">Partner Work</SelectItem>
                    <SelectItem value="small_group">Small Group</SelectItem>
                    <SelectItem value="whole_class">Whole Class</SelectItem>
                    <SelectItem value="centers">Centers/Stations</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-slate-600">Materials Available *</Label>
                <Select value={materials} onValueChange={setMaterials}>
                  <SelectTrigger aria-label="Filter" className="bg-white/60 border-blue-300/50 text-slate-900">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None (No prep)</SelectItem>
                    <SelectItem value="basic">Basic supplies</SelectItem>
                    <SelectItem value="manipulatives">Manipulatives</SelectItem>
                    <SelectItem value="technology">Technology</SelectItem>
                    <SelectItem value="any">Any materials</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-slate-600">Topic/Standard (Optional)</Label>
                <Textarea
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g., Fractions, Main idea, States of matter"
                  rows={3}
                  className="bg-white/60 border-blue-300/50 text-slate-900 text-slate-900"
                />
              </div>

              <Button
                onClick={handleGenerate}
                disabled={loading}
                className="w-full bg-gradient-to-r from-blue-500 to-sky-500 hover:from-blue-600 hover:to-sky-600 text-white"
              >
                {loading ? (
                  <>Generating...</>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 mr-2" />
                    Generate Activity
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2 space-y-6">
          {generatedActivity && (
            <Card className="bg-white/60 backdrop-blur-sm text-slate-900">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-2xl text-slate-900">{generatedActivity.title}</CardTitle>
                    <div className="flex gap-2 mt-2">
                      <span className="px-2 py-1 bg-purple-100 text-purple-800 text-xs font-semibold rounded">
                        {generatedActivity.subject}
                      </span>
                      <span className="px-2 py-1 bg-pink-100 text-pink-800 text-xs font-semibold rounded">
                        {generatedActivity.duration}
                      </span>
                      <span className="px-2 py-1 bg-slate-100 text-slate-800 text-xs font-semibold rounded text-slate-900">
                        {generatedActivity.activity_type}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      onClick={handleSave}
                      className="bg-gradient-to-r from-blue-500 to-sky-500 hover:from-blue-600 hover:to-sky-600 text-white"
                      size="sm"
                    >
                      <Save className="h-4 w-4 mr-1" />
                      Save
                    </Button>
                    <Button
                      onClick={handleGenerateSimilar}
                      size="sm"
                      variant="outline"
                    >
                      <Copy className="h-4 w-4 mr-1" />
                      Similar
                    </Button>
                  </div>
                </div>

                {/* Print / PDF / Word / HTML / Google Drive. The same menu the
                    saved-activity dialog and the rest of the app use, built
                    from the shared document shape. */}
                <div className="flex justify-end pt-3">
                  <DocumentSaveMenu
                    document={activityToDocument(generatedActivity)}
                    noun="activity"
                    size="sm"
                  />
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Revert button if changes made */}
                {hasChanges && (
                  <Button
                    onClick={handleRevert}
                    size="sm"
                    variant="ghost"
                    className="text-slate-600"
                  >
                    <Undo2 className="h-4 w-4 mr-2" />
                    Revert to Original
                  </Button>
                )}

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold text-slate-900">📝 Instructions:</h3>
                    <RefineToolbar
                      content={generatedActivity.instructions}
                      onContentUpdate={(newContent) => updateActivityField('instructions', newContent)}
                      contentType="activity"
                      compact
                    />
                  </div>
                  <p className="text-slate-800 whitespace-pre-line">{generatedActivity.instructions}</p>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold text-slate-900">📦 Materials:</h3>
                    <RefineToolbar
                      content={generatedActivity.materials}
                      onContentUpdate={(newContent) => updateActivityField('materials', newContent)}
                      contentType="activity"
                      compact
                    />
                  </div>
                  <p className="text-slate-800 whitespace-pre-line">{generatedActivity.materials}</p>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold text-slate-900">✅ Assessment:</h3>
                    <RefineToolbar
                      content={generatedActivity.assessment}
                      onContentUpdate={(newContent) => updateActivityField('assessment', newContent)}
                      contentType="activity"
                      compact
                    />
                  </div>
                  <p className="text-slate-800 whitespace-pre-line">{generatedActivity.assessment}</p>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold text-slate-900">🎯 Differentiation:</h3>
                    <RefineToolbar
                      content={generatedActivity.differentiation}
                      onContentUpdate={(newContent) => updateActivityField('differentiation', newContent)}
                      contentType="activity"
                      compact
                    />
                  </div>
                  <p className="text-slate-800 whitespace-pre-line">{generatedActivity.differentiation}</p>
                </div>
              </CardContent>
            </Card>
          )}

          <div>
            <h2 className="text-2xl font-bold text-slate-900 mb-4">📚 Saved Activities</h2>
            {!Array.isArray(savedActivities) || savedActivities.length === 0 ? (
              <Card className="bg-white/60 backdrop-blur-sm text-slate-900">
                <CardContent className="py-12 text-center">
                  <Star className="h-12 w-12 text-slate-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-slate-900 mb-2">No Saved Activities Yet</h3>
                  <p className="text-slate-900">
                    Generate activities and save your favorites to build your personal library
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {savedActivities.map((activity) => (
                  <Card key={activity.id} className="bg-white/60 backdrop-blur-sm hover:shadow-lg transition-shadow text-slate-900">
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle className="text-lg text-slate-900">{activity.title}</CardTitle>
                          <div className="flex gap-2 mt-2">
                            <span className="px-2 py-1 bg-purple-100 text-purple-800 text-xs font-semibold rounded">
                              {activity.subject}
                            </span>
                            <span className="px-2 py-1 bg-pink-100 text-pink-800 text-xs font-semibold rounded">
                              {activity.duration}
                            </span>
                          </div>
                        </div>
                        <div className="flex gap-1">
                          <Button
                            onClick={() => setViewingActivity(activity)}
                            size="sm"
                            variant="ghost"
                            className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            onClick={() => activity.id && handleDelete(activity.id)}
                            size="sm"
                            variant="ghost"
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-slate-800 line-clamp-3">{activity.instructions}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>

    {/* View Saved Activity Modal */}
    <Dialog open={!!viewingActivity} onOpenChange={(open) => !open && setViewingActivity(null)}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto bg-white text-slate-900">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-slate-900">{viewingActivity?.title}</DialogTitle>
          <div className="flex gap-2 pt-1">
            <span className="px-2 py-1 bg-purple-100 text-purple-800 text-xs font-semibold rounded">
              {viewingActivity?.subject}
            </span>
            <span className="px-2 py-1 bg-pink-100 text-pink-800 text-xs font-semibold rounded">
              {viewingActivity?.duration}
            </span>
            <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs font-semibold rounded">
              {viewingActivity?.activity_type}
            </span>
          </div>
        </DialogHeader>
        <div className="space-y-4 pt-2">
          {viewingActivity?.instructions && (
            <div>
              <h4 className="font-semibold text-slate-900 mb-1">📋 Instructions</h4>
              <p className="text-sm text-slate-700 whitespace-pre-line">{viewingActivity.instructions}</p>
            </div>
          )}
          {viewingActivity?.materials && (
            <div>
              <h4 className="font-semibold text-slate-900 mb-1">🧰 Materials</h4>
              <p className="text-sm text-slate-700 whitespace-pre-line">{viewingActivity.materials}</p>
            </div>
          )}
          {viewingActivity?.assessment && (
            <div>
              <h4 className="font-semibold text-slate-900 mb-1">✅ Assessment</h4>
              <p className="text-sm text-slate-700 whitespace-pre-line">{viewingActivity.assessment}</p>
            </div>
          )}
          {viewingActivity?.differentiation && (
            <div>
              <h4 className="font-semibold text-slate-900 mb-1">🌟 Differentiation</h4>
              <p className="text-sm text-slate-700 whitespace-pre-line">{viewingActivity.differentiation}</p>
            </div>
          )}

          {viewingActivity && (
            <div className="flex justify-end border-t pt-4">
              <DocumentSaveMenu
                document={activityToDocument(viewingActivity)}
                noun="activity"
                size="sm"
              />
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
    </>
  )
}
