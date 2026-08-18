'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'
import { cn } from '@/lib/utils/cn'
import { useDemoGate } from '@/components/demo/demo-locked-provider'
import { DEMO_HUB_PATH, getDemoSection } from '@/lib/demo/sections'
import {
  BookOpen,
  Calendar,
  Library,
  AlertCircle,
  Users,
  Settings,
  FileText,
  MessageSquare,
  BookMarked,
  BarChart,
  Video,
  Menu,
  Map,
} from 'lucide-react'

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: BarChart },
  { name: 'Week Planner', href: '/planner', icon: Calendar },
  { name: 'Curriculum Map', href: '/curriculum', icon: Map },
  { name: 'Activity Generator', href: '/activities', icon: Library },
  { name: 'Emergency Tools', href: '/emergency', icon: AlertCircle },
  { name: 'Communication', href: '/communication', icon: MessageSquare },
  { name: 'Standards', href: '/standards', icon: BookMarked },
  { name: 'Documents', href: '/documents', icon: FileText },
  { name: 'Team', href: '/team', icon: Users },
  { name: 'Tutorials', href: '/tutorials', icon: Video },
  { name: 'Settings', href: '/settings', icon: Settings },
]

/**
 * Demo-session nav, mirroring components/dashboard/sidebar.tsx.
 *
 * This list has to exist separately because mobile-nav keeps its own copy of
 * the navigation array — but the hrefs are read from lib/demo/sections.ts, so
 * the two cannot disagree about where a demo section lives. Presentation only;
 * lib/demo/policy.ts is what actually refuses the hidden paths.
 */
const DEMO_NAV_SLUGS: readonly string[] = [
  'planner',
  'activities',
  'standards',
  'sub-readiness',
  'communication',
  'planning',
  'coverage',
  'sel',
  'management',
  'assessment',
]

const DEMO_NAV_ICONS: Record<string, React.ElementType> = {
  planner: Calendar,
  activities: Library,
  standards: BookMarked,
  'sub-readiness': FileText,
  communication: MessageSquare,
  planning: Map,
  coverage: Calendar,
  sel: Users,
  management: AlertCircle,
  assessment: BookMarked,
}

function buildDemoNavigation() {
  const items: Array<{ name: string; href: string; icon: React.ElementType }> = [
    { name: 'All tools', href: DEMO_HUB_PATH, icon: BarChart },
  ]

  for (const slug of DEMO_NAV_SLUGS) {
    const section = getDemoSection(slug)
    if (!section) continue
    items.push({
      name: section.title,
      href: section.path,
      icon: DEMO_NAV_ICONS[slug] ?? AlertCircle,
    })
  }

  return items
}

export function MobileNav() {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  const { isDemo } = useDemoGate()
  const items = isDemo ? buildDemoNavigation() : navigation

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="lg:hidden">
          <Menu className="h-6 w-6" />
          <span className="sr-only">Open navigation menu</span>
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-64 p-0 bg-gradient-to-b from-sky-50 to-blue-100 border-r border-sky-300/50">
        <div className="flex flex-col h-full">
          <div className="flex items-center gap-2 p-6 border-b border-sky-300/50">
            <div className="p-2 rounded-lg bg-gradient-to-br from-sky-500 to-blue-600">
              <BookOpen className="h-6 w-6 text-slate-900" />
            </div>
            <span className="font-bold text-lg bg-gradient-to-r from-sky-600 to-blue-700 bg-clip-text text-transparent">
              My Teachers Toolbox
            </span>
          </div>
          <nav className="flex-1 overflow-y-auto px-4 py-4">
            <ul className="space-y-1">
              {items.map((item) => {
                const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
                return (
                  <li key={item.name}>
                    <Link
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className={cn(
                        'group flex gap-x-3 rounded-md p-2 text-sm leading-6 font-semibold transition-colors',
                        isActive
                          ? 'bg-gradient-to-r from-sky-300 to-blue-300 text-slate-900 shadow-sm'
                          : 'text-slate-900 hover:text-slate-900 hover:bg-sky-200/50'
                      )}
                    >
                      <item.icon
                        className={cn(
                          'h-6 w-6 shrink-0',
                          isActive ? 'text-slate-900' : 'text-slate-900 group-hover:text-slate-900'
                        )}
                      />
                      {item.name}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>
        </div>
      </SheetContent>
    </Sheet>
  )
}