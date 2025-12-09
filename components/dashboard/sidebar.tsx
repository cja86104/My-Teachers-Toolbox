'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import {
  BookOpen,
  Calendar,
  Library,
  AlertCircle,
  Users,
  Settings,
  FileText,
  MessageSquare,
  ClipboardList,
  BookMarked,
  BarChart,
  Video,
} from 'lucide-react'

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: BarChart },
  { name: 'Week Planner', href: '/planner', icon: Calendar },
  { name: 'Activity Library', href: '/activities', icon: Library },
  { name: 'Emergency Tools', href: '/emergency', icon: AlertCircle },
  { name: 'Management', href: '/management', icon: ClipboardList },
  { name: 'Communication', href: '/communication', icon: MessageSquare },
  { name: 'Standards', href: '/standards', icon: BookMarked },
  { name: 'Documents', href: '/documents', icon: FileText },
  { name: 'Team', href: '/team', icon: Users },
  { name: 'Tutorials', href: '/tutorials', icon: Video },
  { name: 'Settings', href: '/settings', icon: Settings },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <div className="hidden lg:fixed lg:inset-y-0 lg:z-50 lg:flex lg:w-64 lg:flex-col">
      <div className="flex grow flex-col gap-y-5 overflow-y-auto border-r border-orange-900/30 bg-gradient-to-b from-slate-900 to-slate-950 px-6 pb-4">
        <div className="flex h-16 shrink-0 items-center gap-2">
          <div className="p-2 rounded-lg bg-gradient-to-br from-orange-500 to-purple-600">
            <BookOpen className="h-6 w-6 text-white" />
          </div>
          <span className="font-bold text-lg bg-gradient-to-r from-orange-300 to-purple-300 bg-clip-text text-transparent">
            My Teachers Toolbox
          </span>
        </div>
        <nav className="flex flex-1 flex-col">
          <ul role="list" className="flex flex-1 flex-col gap-y-7">
            <li>
              <ul role="list" className="-mx-2 space-y-1">
                {navigation.map((item) => {
                  const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
                  return (
                    <li key={item.name}>
                      <Link
                        href={item.href}
                        className={cn(
                          'group flex gap-x-3 rounded-md p-2 text-sm leading-6 font-semibold transition-colors',
                          isActive
                            ? 'bg-gradient-to-r from-orange-500/20 to-rose-500/20 text-orange-100 border border-orange-500/30'
                            : 'text-orange-200/60 hover:text-orange-100 hover:bg-orange-900/20'
                        )}
                      >
                        <item.icon
                          className={cn(
                            'h-6 w-6 shrink-0',
                            isActive ? 'text-orange-300' : 'text-orange-200/60 group-hover:text-orange-200'
                          )}
                        />
                        {item.name}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </li>
          </ul>
        </nav>
      </div>
    </div>
  )
}