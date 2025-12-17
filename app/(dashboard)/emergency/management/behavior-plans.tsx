'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/components/ui/use-toast'
import { FileText } from 'lucide-react'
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

interface BehaviorPlan {
  targetBehavior: string
  replacement: string
  triggers: string
  strategies: string[]
  rewards: string
  consequences: string
  dataTracking: string
}

export function BehaviorPlans({ profile }: { profile: Profile }) {
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [studentName, setStudentName] = useState('')
  const [behavior, setBehavior] = useState('talking')
  const [context, setContext] = useState('')
  const [plan, setPlan] = useState<BehaviorPlan | null>(null)

  const handleGenerate = async () => {
    if (!studentName || !context) {
      toast({
        title: 'Missing Information',
        description: 'Please provide student name and context',
        variant: 'destructive',
      })
      return
    }

    setLoading(true)
    setPlan(null)

    try {
      const response = await fetch('/api/emergency/behavior-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          grade_level: profile.grade_level,
          student_name: studentName,
          behavior,
          context,
        }),
      })

      if (!response.ok) throw new Error('Failed to generate')

      const data = await response.json()
      setPlan(data.plan)

      toast({
        title: 'Behavior Plan Created!',
        description: 'Review and customize as needed',
      })
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to create behavior plan',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card className="bg-white/60 backdrop-blur-sm border-blue-300/50">
        <CardHeader>
          <CardTitle className="text-slate-900">Individual Behavior Plan</CardTitle>
          <CardDescription>
            Create a targeted intervention plan for a specific student behavior
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-slate-900">Student Name (or initials)</Label>
              <Input
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="e.g., Student A, JD"
                className="bg-white/60 border-blue-300/50"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-slate-900">Primary Behavior</Label>
              <Select value={behavior} onValueChange={setBehavior}>
                <SelectTrigger className="bg-white/60 border-blue-300/50">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="talking">Excessive talking</SelectItem>
                  <SelectItem value="disruption">Disruption/attention seeking</SelectItem>
                  <SelectItem value="noncompliance">Non-compliance</SelectItem>
                  <SelectItem value="aggression">Aggression/physical</SelectItem>
                  <SelectItem value="offtask">Off-task behavior</SelectItem>
                  <SelectItem value="outofarea">Out of seat/area</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-slate-900">Context & Details</Label>
            <Textarea
              value={context}
              onChange={(e) => setContext(e.target.value)}
              placeholder="When does this happen? What triggers it? What have you tried?"
              rows={4}
              className="bg-white/60 border-blue-300/50"
            />
          </div>

          <Button
            onClick={handleGenerate}
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white"
          >
            {loading ? (
              <>Creating Plan...</>
            ) : (
              <>
                <FileText className="h-4 w-4 mr-2" />
                Generate Behavior Plan
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {plan && (
        <Card className="bg-white/60 backdrop-blur-sm border-slate-200">
          <CardHeader>
            <CardTitle className="text-slate-900">Behavior Intervention Plan: {studentName}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h3 className="font-semibold text-slate-900 mb-2">🎯 Target Behavior</h3>
              <p className="text-slate-800">{plan.targetBehavior}</p>
            </div>

            <div>
              <h3 className="font-semibold text-slate-900 mb-2">✅ Replacement Behavior</h3>
              <p className="text-slate-800">{plan.replacement}</p>
            </div>

            <div>
              <h3 className="font-semibold text-slate-900 mb-2">⚠️ Triggers & Antecedents</h3>
              <p className="text-slate-800">{plan.triggers}</p>
            </div>

            <div>
              <h3 className="font-semibold text-slate-900 mb-2">🛠️ Teaching Strategies</h3>
              <ul className="space-y-2">
                {plan.strategies.map((strategy, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <span className="text-blue-600 font-bold">•</span>
                    <span className="text-slate-800">{strategy}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <h3 className="font-semibold text-slate-900 mb-2">🌟 Reinforcement</h3>
                <p className="text-slate-800">{plan.rewards}</p>
              </div>

              <div>
                <h3 className="font-semibold text-slate-900 mb-2">⚖️ Consequences</h3>
                <p className="text-slate-800">{plan.consequences}</p>
              </div>
            </div>

            <div>
              <h3 className="font-semibold text-slate-900 mb-2">📊 Data Collection</h3>
              <p className="text-slate-800">{plan.dataTracking}</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}