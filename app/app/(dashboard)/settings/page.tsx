import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { PageHeader } from '@/components/shared/page-header'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Settings, User, Bell, CreditCard, Shield, Users } from 'lucide-react'
import Link from 'next/link'

export default async function SettingsPage() {
  const supabase = await createClient()
  
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  const sections = [
    {
      icon: User,
      title: 'Profile',
      description: 'Update your personal information',
      href: '/settings/profile',
    },
    {
      icon: Bell,
      title: 'Preferences',
      description: 'Customize your teaching preferences',
      href: '/settings/preferences',
    },
    {
      icon: CreditCard,
      title: 'Subscription',
      description: 'Manage your subscription and billing',
      href: '/settings/subscription',
    },
    {
      icon: Users,
      title: 'Parent Portal',
      description: 'Share class info with parents',
      href: '/settings/portal',
    },
    {
      icon: Shield,
      title: 'Privacy & Security',
      description: 'Control your data and account security',
      href: '/settings/privacy',
    },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Settings}
        title="Settings"
        description="Manage your account and preferences"
      />

      <Card className="bg-white/60 backdrop-blur-sm border-orange-300/50">
        <CardHeader>
          <CardTitle className="text-slate-900">Account Overview</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="flex justify-between">
            <span className="text-slate-600">Email</span>
            <span className="font-medium text-slate-900">{user.email}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-600">Name</span>
            <span className="font-medium text-slate-900">{profile?.full_name || 'Not set'}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-600">Grade Level</span>
            <span className="font-medium text-slate-900">
              {profile?.grade_level ? `Grade ${profile.grade_level}` : 'Not set'}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-600">Subscription</span>
            <span className="font-medium capitalize text-slate-900">{profile?.subscription_status || 'Free'}</span>
          </div>
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-2 gap-4">
        {sections.map((section) => (
          <Card key={section.title} className="bg-white/60 backdrop-blur-sm border-orange-300/50">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-gradient-to-br from-orange-100 to-rose-100">
                  <section.icon className="h-5 w-5 text-slate-700" />
                </div>
                <div>
                  <CardTitle className="text-base text-slate-900">{section.title}</CardTitle>
                  <CardDescription className="text-sm text-slate-600">{section.description}</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Button variant="outline" asChild className="w-full bg-white border-slate-300 text-slate-900 hover:bg-slate-100">
                <Link href={section.href}>Manage</Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
