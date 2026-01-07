'use client'

import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { useRouter } from 'next/navigation'
import {
  Clipboard,
  Heart,
  Calendar,
  Lightbulb,
  Users,
  ClipboardCheck,
  MessageSquare,
  Smile,
  Package,
  Clock,
} from 'lucide-react'

interface Profile {
  id: string
  grade_level: string | null
}

interface EmergencyClientProps {
  profile: Profile | null
}

const categories = [
  {
    title: 'Sub Readiness',
    description: 'Emergency sub plans, seating charts, and quick lesson templates',
    icon: Clipboard,
    href: '/emergency/sub-readiness',
    color: 'from-blue-500 to-cyan-500',
  },
  {
    title: 'Student Safety & Medical',
    description: 'Incident logs, medical trackers, and emergency protocols',
    icon: Heart,
    href: '/emergency/safety',
    color: 'from-red-500 to-pink-500',
  },
  {
    title: 'Coverage & Schedule',
    description: 'Schedule swaps, coverage tracking, and daily schedules',
    icon: Calendar,
    href: '/emergency/coverage',
    color: 'from-purple-500 to-indigo-500',
  },
  {
    title: 'Planning Triage',
    description: 'Pacing guides, curriculum shortcuts, and priority planners',
    icon: Lightbulb,
    href: '/emergency/planning',
    color: 'from-yellow-500 to-orange-500',
  },
  {
    title: 'Classroom Management',
    description: 'Reset toolkit, behavior plans, and parent contact tracker',
    icon: Users,
    href: '/emergency/management',
    color: 'from-orange-500 to-red-500',
  },
  {
    title: 'Assessment Crunch',
    description: 'Quick rubrics, grade entry, and data meeting prep',
    icon: ClipboardCheck,
    href: '/emergency/assessment',
    color: 'from-green-500 to-teal-500',
  },
  {
    title: 'Parent Communication',
    description: 'Email templates, conference kits, and translation tools',
    icon: MessageSquare,
    href: '/emergency/communication',
    color: 'from-blue-500 to-purple-500',
  },
  {
    title: 'SEL & Student Support',
    description: 'Check-in tools, calming strategies, and referral templates',
    icon: Smile,
    href: '/emergency/sel',
    color: 'from-pink-500 to-rose-500',
  },
  {
    title: 'Logistics & Materials',
    description: 'Supply lists, room reset checklists, and inventory trackers',
    icon: Package,
    href: '/emergency/logistics',
    color: 'from-slate-500 to-gray-500',
  },
  {
    title: 'Time Savers',
    description: 'Automated reminders, batch tasks, and quick win strategies',
    icon: Clock,
    href: '/emergency/timesavers',
    color: 'from-cyan-500 to-blue-500',
  },
]

export function EmergencyClient({ profile }: EmergencyClientProps) {
  const router = useRouter()

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-4xl font-bold text-slate-900">Emergency Tools</h1>
        <p className="text-slate-900 mt-2 text-lg">
          Quick solutions for every &quot;oh no&quot; moment in your teaching day
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {categories.map((category) => {
          const Icon = category.icon
          return (
            <Card
              key={category.href}
              className="cursor-pointer hover:shadow-lg transition-all bg-white/60 backdrop-blur-sm border-slate-200 hover:scale-105 text-slate-900"
              onClick={() => router.push(category.href)}
            >
              <CardHeader>
                <div className={`w-12 h-12 rounded-lg bg-gradient-to-r ${category.color} flex items-center justify-center mb-3`}>
                  <Icon className="h-6 w-6 text-white" />
                </div>
                <CardTitle className="text-slate-900">{category.title}</CardTitle>
                <CardDescription className="text-slate-600">
                  {category.description}
                </CardDescription>
              </CardHeader>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
