'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { useToast } from '@/components/ui/use-toast'
import { Package, Download, Copy } from 'lucide-react'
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

interface SupplyList {
  category: string
  items: string[]
}

export function SupplyLists({ profile }: { profile: Profile }) {
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [listType, setListType] = useState('classroom')
  const [specificNeed, setSpecificNeed] = useState('general')
  const [supplyList, setSupplyList] = useState<SupplyList[]>([])

  const handleGenerate = async () => {
    setLoading(true)
    setSupplyList([])

    try {
      const response = await fetch('/api/emergency/supply-list', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          grade_level: profile.grade_level,
          list_type: listType,
          specific_need: specificNeed,
        }),
      })

      if (!response.ok) throw new Error('Failed to generate')

      const data = await response.json()
      setSupplyList(data.list)

      toast({
        title: 'Supply List Generated!',
        description: 'Review and customize as needed',
      })
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to generate supply list',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  const copyList = () => {
    const text = supplyList
      .map(category => `${category.category}:\n${category.items.map(item => `- ${item}`).join('\n')}`)
      .join('\n\n')
    navigator.clipboard.writeText(text)
    toast({
      title: 'Copied!',
      description: 'Supply list copied to clipboard',
    })
  }

  return (
    <div className="space-y-6">
      <Card className="bg-white/60 backdrop-blur-sm border-amber-300/50">
        <CardHeader>
          <CardTitle className="text-slate-900">Supply List Generator</CardTitle>
          <CardDescription>
            Create comprehensive supply lists for any need
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-slate-900">List Type</Label>
              <Select value={listType} onValueChange={setListType}>
                <SelectTrigger className="bg-white/60 border-amber-300/50">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="classroom">Classroom Essentials</SelectItem>
                  <SelectItem value="student">Student Supply List</SelectItem>
                  <SelectItem value="art">Art Supplies</SelectItem>
                  <SelectItem value="science">Science Materials</SelectItem>
                  <SelectItem value="math">Math Manipulatives</SelectItem>
                  <SelectItem value="literacy">Literacy Centers</SelectItem>
                  <SelectItem value="emergency">Emergency Kit</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-slate-900">Specific Need</Label>
              <Select value={specificNeed} onValueChange={setSpecificNeed}>
                <SelectTrigger className="bg-white/60 border-amber-300/50">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="general">General Use</SelectItem>
                  <SelectItem value="budget">Budget-Friendly</SelectItem>
                  <SelectItem value="premium">Premium Quality</SelectItem>
                  <SelectItem value="bulk">Bulk Order</SelectItem>
                  <SelectItem value="replacement">Mid-Year Replacement</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button
            onClick={handleGenerate}
            disabled={loading}
            className="w-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white"
          >
            {loading ? (
              <>Generating List...</>
            ) : (
              <>
                <Package className="h-4 w-4 mr-2" />
                Generate Supply List
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {supplyList.length > 0 && (
        <Card className="bg-white/60 backdrop-blur-sm border-slate-200">
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle className="text-slate-900">Your Supply List</CardTitle>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={copyList}>
                  <Copy className="h-4 w-4 mr-1" />
                  Copy
                </Button>
                <Button size="sm" variant="outline">
                  <Download className="h-4 w-4 mr-1" />
                  PDF
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              {supplyList.map((category, index) => (
                <Card key={index} className="border-amber-200">
                  <CardHeader>
                    <CardTitle className="text-lg text-slate-900">{category.category}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {category.items.map((item, itemIndex) => (
                        <li key={itemIndex} className="flex items-start gap-2">
                          <input
                            type="checkbox"
                            className="mt-1 h-4 w-4 rounded border-slate-300"
                          />
                          <span className="text-sm text-slate-800">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="bg-white/60 backdrop-blur-sm border-slate-200">
        <CardHeader>
          <CardTitle className="text-slate-900">Quick Shopping Links</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Button variant="outline" className="h-auto py-4 flex flex-col gap-2">
              <Package className="h-6 w-6 text-blue-600" />
              <span className="text-sm font-semibold">Amazon</span>
              <span className="text-xs text-slate-600">Prime shipping</span>
            </Button>
            <Button variant="outline" className="h-auto py-4 flex flex-col gap-2">
              <Package className="h-6 w-6 text-red-600" />
              <span className="text-sm font-semibold">Target</span>
              <span className="text-xs text-slate-600">Teacher discount</span>
            </Button>
            <Button variant="outline" className="h-auto py-4 flex flex-col gap-2">
              <Package className="h-6 w-6 text-green-600" />
              <span className="text-sm font-semibold">Lakeshore</span>
              <span className="text-xs text-slate-600">Education focus</span>
            </Button>
            <Button variant="outline" className="h-auto py-4 flex flex-col gap-2">
              <Package className="h-6 w-6 text-purple-600" />
              <span className="text-sm font-semibold">Oriental Trading</span>
              <span className="text-xs text-slate-600">Bulk deals</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}