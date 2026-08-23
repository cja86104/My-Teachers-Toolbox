'use client'

import { useState, useEffect, Suspense } from 'react'
import type { Database } from '@/lib/types/database'

type ProfileRow = Database['public']['Tables']['profiles']['Row']
import { useSearchParams } from 'next/navigation'
import { PageHeader } from '@/components/shared/page-header'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { DocumentGenerator } from '@/components/documents/document-generator'
import { MyCurriculum } from '@/components/documents/my-curriculum'
import { FileText, Sparkles, Upload } from 'lucide-react'
import { useToast } from '@/components/ui/use-toast'

interface DocumentsClientProps {
  profile: ProfileRow | null
}

// Isolated component so useSearchParams is wrapped in a Suspense boundary,
// which is required by Next.js App Router for static rendering compatibility.
function TabParamHandler({ setActiveTab }: { setActiveTab: (tab: string) => void }) {
  const searchParams = useSearchParams()

  useEffect(() => {
    if (searchParams.get('tab') === 'curriculum') {
      setActiveTab('curriculum')
    }
  }, [searchParams, setActiveTab])

  return null
}

/**
 * Reports the outcome of a Google Drive connection attempt.
 *
 * /api/google/callback redirects here with ?drive=… rather than rendering its
 * own page, because a teacher arrives back from Google by browser navigation
 * and expects to land where she started. Same Suspense requirement as
 * TabParamHandler above.
 */
function DriveReturnHandler() {
  const searchParams = useSearchParams()
  const { toast } = useToast()

  useEffect(() => {
    const outcome = searchParams.get('drive')
    if (!outcome) return

    const messages: Record<string, { title: string; description: string; destructive?: boolean }> = {
      connected: {
        title: 'Google Drive connected',
        description: 'You can now save documents straight to your Drive.',
      },
      cancelled: {
        title: 'Connection cancelled',
        description: 'Nothing was changed. You can connect any time.',
      },
      scope_denied: {
        title: 'Drive permission was not granted',
        description:
          'We need permission to create files in your Drive. Nothing was saved and no access was kept.',
        destructive: true,
      },
      error: {
        title: 'Could not connect Google Drive',
        description: 'Something went wrong on the way back from Google. Please try again.',
        destructive: true,
      },
    }

    const message = messages[outcome]
    if (!message) return

    toast({
      title: message.title,
      description: message.description,
      variant: message.destructive ? 'destructive' : undefined,
    })
  }, [searchParams, toast])

  return null
}

export function DocumentsClient({ profile }: DocumentsClientProps) {
  const [activeTab, setActiveTab] = useState('generator')

  return (
    <div className="space-y-6">
      {/* TabParamHandler reads useSearchParams — must live inside Suspense */}
      <Suspense fallback={null}>
        <TabParamHandler setActiveTab={setActiveTab} />
      </Suspense>
      <Suspense fallback={null}>
        <DriveReturnHandler />
      </Suspense>

      <PageHeader
        icon={FileText}
        title="Documents"
        description="Generate classroom forms and manage curriculum documents"
      />

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-1 sm:grid-cols-2 mb-6">
          <TabsTrigger
            value="generator"
            className="flex items-center gap-2 data-[state=active]:bg-white data-[state=active]:text-blue-600"
          >
            <Sparkles className="h-4 w-4" />
            Document Generator
          </TabsTrigger>
          <TabsTrigger
            value="curriculum"
            className="flex items-center gap-2 data-[state=active]:bg-white data-[state=active]:text-blue-600"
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
