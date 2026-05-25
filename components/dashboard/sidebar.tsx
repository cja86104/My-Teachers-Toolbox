'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import {
  BookOpen,
  CalendarDays,
  Library,
  AlertTriangle,
  Users,
  Settings,
  FileText,
  MessageSquare,
  BookMarked,
  LayoutDashboard,
  Video,
  Map,
} from 'lucide-react'
import type { User } from '@supabase/supabase-js'

interface NavItem {
  name: string
  href: string
  icon: React.ElementType
}

interface NavGroup {
  label: string
  items: NavItem[]
}

const navGroups: NavGroup[] = [
  {
    label: 'Workspace',
    items: [
      { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
      { name: 'Week Planner', href: '/planner', icon: CalendarDays },
      { name: 'Curriculum Map', href: '/curriculum', icon: Map },
      { name: 'Activity Library', href: '/activities', icon: Library },
    ],
  },
  {
    label: 'Tools',
    items: [
      { name: 'Emergency Tools', href: '/emergency', icon: AlertTriangle },
      { name: 'Communication', href: '/communication', icon: MessageSquare },
      { name: 'Standards', href: '/standards', icon: BookMarked },
      { name: 'Documents', href: '/documents', icon: FileText },
    ],
  },
  {
    label: 'School',
    items: [
      { name: 'Team', href: '/team', icon: Users },
      { name: 'Tutorials', href: '/tutorials', icon: Video },
      { name: 'Settings', href: '/settings', icon: Settings },
    ],
  },
]

interface UserProfile {
  full_name: string | null
  grade_level: string | null
  subscription_tier: string | null
}

interface SidebarProps {
  user?: User
  profile?: UserProfile | null
}

export function Sidebar({ user, profile }: SidebarProps) {
  const pathname = usePathname()

  const initials =
    profile?.full_name
      ?.split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2) ??
    user?.email?.[0].toUpperCase() ??
    '?'

  const displayName = profile?.full_name ?? user?.email ?? 'Teacher'

  const gradeLabel = profile?.grade_level ? `Grade ${profile.grade_level}` : 'Teacher'
  const tierLabel =
    profile?.subscription_tier === 'professional'
      ? 'Pro'
      : profile?.subscription_tier === 'free'
        ? 'Free'
        : ''
  const footerMeta = [gradeLabel, tierLabel].filter(Boolean).join(' · ')

  return (
    <div className="hidden lg:fixed lg:inset-y-0 lg:z-50 lg:flex lg:w-64 lg:flex-col">
      <div className="flex grow flex-col overflow-y-auto bg-[#1e3a5f]">
        {/* Logo */}
        <div className="flex h-16 shrink-0 items-center gap-3 border-b border-white/10 px-5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-500">
            <BookOpen className="h-4 w-4 text-white" />
          </div>
          <div className="leading-tight">
            <p className="text-sm font-medium text-white">My Teachers</p>
            <p className="text-xs text-white/50">Toolbox</p>
          </div>
        </div>

        {/* Nav groups */}
        <nav className="flex flex-1 flex-col px-3 py-3">
          {navGroups.map((group) => (
            <div key={group.label} className="mb-4">
              <p className="mb-1.5 px-2 text-[10px] font-medium uppercase tracking-widest text-white/40">
                {group.label}
              </p>
              <ul role="list" className="space-y-0.5">
                {group.items.map((item) => {
                  const isActive =
                    pathname === item.href || pathname.startsWith(item.href + '/')
                  return (
                    <li key={item.name}>
                      <Link
                        href={item.href}
                        className={cn(
                          'group flex items-center gap-x-2.5 rounded-md px-2.5 py-2 text-sm font-medium transition-colors',
                          isActive
                            ? 'bg-blue-500 text-white'
                            : 'text-white/65 hover:bg-white/[0.08] hover:text-white'
                        )}
                      >
                        <item.icon className="h-4 w-4 shrink-0" />
                        {item.name}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* User footer */}
        <div className="shrink-0 border-t border-white/10 p-3">
          <Link
            href="/settings/profile"
            className="flex items-center gap-2.5 rounded-md px-2 py-2 transition-colors hover:bg-white/[0.08]"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-500 text-xs font-medium text-white">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-white">{displayName}</p>
              {footerMeta && (
                <p className="truncate text-xs text-white/50">{footerMeta}</p>
              )}
            </div>
          </Link>
        </div>
      </div>
    </div>
  )
}
