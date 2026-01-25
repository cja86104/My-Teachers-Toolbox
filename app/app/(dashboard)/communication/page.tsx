import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { PageHeader } from '@/components/shared/page-header'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { MessageSquare, Mail, FileText, Users, Calendar } from 'lucide-react'
import Link from 'next/link'

export default async function CommunicationPage() {
  const supabase = await createClient()
  
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const sections = [
    {
      icon: Mail,
      title: 'Email Templates',
      description: 'AI-powered email templates for common parent situations',
      href: '/communication/templates',
      color: 'text-blue-500',
      bgColor: 'bg-blue-500/10',
    },
    {
      icon: FileText,
      title: 'Newsletter Generator',
      description: 'Create beautiful weekly parent newsletters with AI',
      href: '/communication/newsletters',
      color: 'text-green-500',
      bgColor: 'bg-green-500/10',
    },
    {
      icon: Users,
      title: 'Conference Prep',
      description: 'Prepare talking points and notes for parent conferences',
      href: '/communication/conferences',
      color: 'text-purple-500',
      bgColor: 'bg-purple-500/10',
    },
    {
      icon: Calendar,
      title: 'Communication Log',
      description: 'Track and organize all parent communications',
      href: '/communication/log',
      color: 'text-orange-500',
      bgColor: 'bg-orange-500/10',
    },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        icon={MessageSquare}
        title="Parent Communication"
        description="Tools to communicate effectively with families"
      />

      <div className="grid md:grid-cols-2 gap-6">
        {sections.map((section) => (
          <Card key={section.title} className="hover:shadow-lg transition-shadow bg-white/60 backdrop-blur-sm border-slate-200">
            <CardHeader>
              <div className={`w-12 h-12 rounded-lg ${section.bgColor} flex items-center justify-center mb-4`}>
                <section.icon className={`h-6 w-6 ${section.color}`} />
              </div>
              <CardTitle className="text-slate-900">{section.title}</CardTitle>
              <CardDescription className="text-slate-600">{section.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild className="w-full bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white">
                <Link href={section.href}>Open</Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="bg-white/60 backdrop-blur-sm border-slate-200">
        <CardHeader>
          <CardTitle className="text-slate-900">💡 Parent Communication Best Practices</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="p-4 rounded-lg bg-blue-50 border border-blue-100">
              <h4 className="font-medium text-blue-900">Be Proactive</h4>
              <p className="text-sm text-blue-700 mt-1">
                Reach out with positive updates regularly, not just when there&apos;s a problem
              </p>
            </div>
            <div className="p-4 rounded-lg bg-green-50 border border-green-100">
              <h4 className="font-medium text-green-900">Be Specific</h4>
              <p className="text-sm text-green-700 mt-1">
                Use concrete examples instead of general statements
              </p>
            </div>
            <div className="p-4 rounded-lg bg-purple-50 border border-purple-100">
              <h4 className="font-medium text-purple-900">Be Solution-Focused</h4>
              <p className="text-sm text-purple-700 mt-1">
                Always include next steps or ways parents can help
              </p>
            </div>
            <div className="p-4 rounded-lg bg-orange-50 border border-orange-100">
              <h4 className="font-medium text-orange-900">Document Everything</h4>
              <p className="text-sm text-orange-700 mt-1">
                Keep a log of all communications for your records
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
