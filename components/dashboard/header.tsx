'use client'

import { User } from '@supabase/supabase-js'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { LogOut, Settings, Search, User as UserIcon } from 'lucide-react'
import { NotificationBell } from '@/components/notifications/notification-bell'
import { MobileNav } from '@/components/dashboard/mobile-nav'

interface UserProfile {
  id: string
  email: string
  full_name: string | null
  grade_level: string | null
  school_name: string | null
  subscription_tier: string | null
  subscription_status: string | null
}

interface HeaderProps {
  user: User
  profile: UserProfile | null
}

interface BreadcrumbEntry {
  href: string
  section: string
  page: string
}

const NAV_CRUMBS: BreadcrumbEntry[] = [
  { href: '/dashboard', section: 'Workspace', page: 'Dashboard' },
  { href: '/planner', section: 'Workspace', page: 'Week Planner' },
  { href: '/curriculum', section: 'Workspace', page: 'Curriculum Map' },
  { href: '/activities', section: 'Workspace', page: 'Activity Library' },
  { href: '/emergency', section: 'Tools', page: 'Emergency Tools' },
  { href: '/communication', section: 'Tools', page: 'Communication' },
  { href: '/standards', section: 'Tools', page: 'Standards' },
  { href: '/documents', section: 'Tools', page: 'Documents' },
  { href: '/team', section: 'School', page: 'Team' },
  { href: '/tutorials', section: 'School', page: 'Tutorials' },
  { href: '/settings', section: 'School', page: 'Settings' },
]

function useBreadcrumb(pathname: string): BreadcrumbEntry {
  return (
    NAV_CRUMBS.find(
      (c) => pathname === c.href || pathname.startsWith(c.href + '/')
    ) ?? { href: '/dashboard', section: 'Workspace', page: 'Dashboard' }
  )
}

export function Header({ user, profile }: HeaderProps) {
  const router = useRouter()
  const pathname = usePathname()
  const supabase = createClient()
  const { section, page } = useBreadcrumb(pathname)

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  const initials =
    profile?.full_name
      ?.split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2) ??
    user.email?.[0].toUpperCase() ??
    'U'

  const isPro =
    profile?.subscription_tier === 'professional' &&
    (profile?.subscription_status === 'active' ||
      profile?.subscription_status === 'trialing')
  const isTrialing =
    profile?.subscription_tier === 'professional' &&
    profile?.subscription_status === 'trialing'

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white">
      <div className="flex h-14 items-center justify-between px-4 sm:px-6 lg:px-8">

        {/* Left — mobile nav + breadcrumb */}
        <div className="flex items-center gap-3">
          <MobileNav />
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm">
            <span className="text-slate-400">{section}</span>
            <span className="text-slate-300">/</span>
            <span className="font-medium text-slate-800">{page}</span>
          </nav>
        </div>

        {/* Right — controls */}
        <div className="flex items-center gap-2">

          {/* Pro / Trial badge */}
          {isPro && (
            isTrialing ? (
              <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-100 px-3 py-1 text-xs font-medium text-amber-900">
                Trial
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#1e3a5f] px-3 py-1 text-xs font-medium text-white">
                <svg
                  className="h-3 w-3"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                  aria-hidden="true"
                >
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
                Pro
              </span>
            )
          )}

          {/* Search */}
          <button
            aria-label="Search"
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1e3a5f] text-white transition-colors hover:bg-[#2a4f7a]"
          >
            <Search className="h-4 w-4" />
          </button>

          {/* Notification bell */}
          <NotificationBell
            triggerClassName="h-8 w-8 rounded-lg bg-[#1e3a5f] text-white hover:bg-[#2a4f7a] hover:text-white"
          />

          {/* Avatar / account menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                aria-label="Account menu"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1e3a5f] text-xs font-medium text-white transition-colors hover:bg-[#2a4f7a]"
              >
                {initials}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="end" forceMount>
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium leading-none">
                    {profile?.full_name ?? 'Teacher'}
                  </p>
                  <p className="text-xs leading-none text-muted-foreground">
                    {user.email}
                  </p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => router.push('/settings/profile')}>
                <UserIcon className="mr-2 h-4 w-4" />
                <span>Profile</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => router.push('/settings')}>
                <Settings className="mr-2 h-4 w-4" />
                <span>Settings</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleSignOut}>
                <LogOut className="mr-2 h-4 w-4" />
                <span>Log out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

        </div>
      </div>
    </header>
  )
}
