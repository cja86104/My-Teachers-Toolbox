'use client'

import { useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import { PageHeader } from '@/components/shared/page-header'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { DocumentGenerator } from '@/components/documents/document-generator'
import { MyCurriculum } from '@/components/documents/my-curriculum'
import { FileText, Sparkles, Upload } from 'lucide-react'

interface DocumentsClientProps {
  profile: any
}

export function DocumentsClient({ profile }: DocumentsClientProps) {
  const searchParams = useSearchParams()
  const tabParam = searchParams.get('tab')
  const [activeTab, setActiveTab] = useState(tabParam === 'curriculum' ? 'curriculum' : 'generator')

  // Update tab if URL param changes
  useEffect(() => {
    if (tabParam === 'curriculum') {
      setActiveTab('curriculum')
    }
  }, [tabParam])

  return (
    <div className="space-y-6">
      <PageHeader
        icon={FileText}
        title="Documents"
        description="Generate classroom forms and manage curriculum documents"
      />

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-6 bg-slate-100">
          <TabsTrigger 
            value="generator" 
            className="flex items-center gap-2 data-[state=active]:bg-white data-[state=active]:text-orange-600"
          >
            <Sparkles className="h-4 w-4" />
            Document Generator
          </TabsTrigger>
          <TabsTrigger 
            value="curriculum" 
            className="flex items-center gap-2 data-[state=active]:bg-white data-[state=active]:text-orange-600"
          >
            <Upload className="h-4 w-4" />
            My Curriculum
          </TabsTrigger>
        </TabsList>

        <TabsContent value="generator" className="mt-0">
          <DocumentGenerator />
        </TabsContent>

        <TabsContent value="curriculum" className="mt-0">
          <MyCurriculum />
        </TabsContent>
      </Tabs>
    </div>
  )
}
