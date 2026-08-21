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
import { useDemoGate } from '@/components/demo/demo-locked-provider'
import { hasFullAccess } from '@/lib/stripe/plan'

interface UserProfile {
  id: string
  email: string
  full_name: string | null
  grade_level: string | null
  school_name: string | null
  subscription_tier: string | null
  subscription_status: string | null
  trial_ends_at: string | null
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
  { href: '/activities', section: 'Workspace', page: 'Activity Generator' },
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
  const { isDemo } = useDemoGate()

  const handleSignOut = async () => {
    // A demo visitor leaving is a conversion moment, not a logout. Route them
    // through the exit helper so the shared session is cleared server-side and
    // they land on /signup rather than /login.
    if (isDemo) {
      window.location.href = '/api/demo/exit-to-signup?next=/signup'
      return
    }

    // scope: 'local', not the supabase-js default of 'global'.
    //
    // 'global' terminates every session the user has on every device. That is
    // rarely what someone clicking "Log out" on one laptop means, and on the
    // shared public demo account it would be an incident: one visitor would
    // sign out every other visitor mid-demo. This call runs in the browser
    // straight to Supabase, so no server-side guard can catch it — the scope
    // has to be correct here.
    await supabase.auth.signOut({ scope: 'local' })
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

  // There is one plan, so there is no tier worth badging — every subscriber
  // has the same access. The only status worth surfacing in the header is an
  // in-progress trial, where the countdown actually tells the teacher something.
  const isTrialing =
    profile?.subscription_status === 'trialing' &&
    hasFullAccess(profile?.subscription_status, profile?.trial_ends_at)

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

          {/* Trial badge. No tier badge any more: monthly and yearly are the
              same product, so a subscribed teacher has nothing to distinguish. */}
          {!isDemo && isTrialing && (
            <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-100 px-3 py-1 text-xs font-medium text-amber-900">
              Trial
            </span>
          )}

          {/* Live-demo banner (§5 UX companion). Orange against this header's
              navy so it reads as a different kind of control from the rest,
              and it is the only always-visible route out of the demo. */}
          {isDemo && (
            <a
              href="/api/demo/exit-to-signup?next=/signup"
              className="inline-flex items-center gap-2 rounded-full bg-[#f97316] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#ea580c]"
            >
              <span className="h-2 w-2 rounded-full bg-white" aria-hidden="true" />
              <span className="hidden sm:inline">Live Demo — </span>
              Start your free trial
            </a>
          )}

          {/* Search */}
          <button
            aria-label="Search"
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1e3a5f] text-white transition-colors hover:bg-[#2a4f7a]"
          >
            <Search className="h-4 w-4" />
          </button>

          {/* Notification bell. Hidden in the demo: /api/notifications is not
              on the allowlist, so it would fetch, get a 403 and render an
              empty tray for no reason. */}
          {!isDemo && (
            <NotificationBell
              triggerClassName="h-8 w-8 rounded-lg bg-[#1e3a5f] text-white hover:bg-[#2a4f7a] hover:text-white"
            />
          )}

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
              {!isDemo && (
                <>
                  <DropdownMenuItem onClick={() => router.push('/settings/profile')}>
                    <UserIcon className="mr-2 h-4 w-4" />
                    <span>Profile</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => router.push('/settings')}>
                    <Settings className="mr-2 h-4 w-4" />
                    <span>Settings</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                </>
              )}
              <DropdownMenuItem onClick={handleSignOut}>
                <LogOut className="mr-2 h-4 w-4" />
                <span>{isDemo ? 'Exit demo' : 'Log out'}</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

        </div>
      </div>
    </header>
  )
}
