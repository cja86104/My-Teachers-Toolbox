'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'
import { cn } from '@/lib/utils/cn'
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
  { name: 'Activity Library', href: '/activities', icon: Library },
  { name: 'Emergency Tools', href: '/emergency', icon: AlertCircle },
  { name: 'Communication', href: '/communication', icon: MessageSquare },
  { name: 'Standards', href: '/standards', icon: BookMarked },
  { name: 'Documents', href: '/documents', icon: FileText },
  { name: 'Team', href: '/team', icon: Users },
  { name: 'Tutorials', href: '/tutorials', icon: Video },
  { name: 'Settings', href: '/settings', icon: Settings },
]

export function MobileNav() {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="lg:hidden">
          <Menu className="h-6 w-6" />
          <span className="sr-only">Open navigation menu</span>
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-64 p-0 bg-gradient-to-b from-orange-100 to-rose-100 border-r border-orange-300/50">
        <div className="flex flex-col h-full">
          <div className="flex items-center gap-2 p-6 border-b border-orange-300/50">
            <div className="p-2 rounded-lg bg-gradient-to-br from-orange-500 to-purple-600">
              <BookOpen className="h-6 w-6 text-slate-900" />
            </div>
            <span className="font-bold text-lg bg-gradient-to-r from-orange-600 to-purple-600 bg-clip-text text-transparent">
              My Teachers Toolbox
            </span>
          </div>
          <nav className="flex-1 overflow-y-auto px-4 py-4">
            <ul className="space-y-1">
              {navigation.map((item) => {
                const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
                return (
                  <li key={item.name}>
                    <Link
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className={cn(
                        'group flex gap-x-3 rounded-md p-2 text-sm leading-6 font-semibold transition-colors',
                        isActive
                          ? 'bg-gradient-to-r from-orange-300 to-rose-300 text-slate-900 shadow-sm'
                          : 'text-slate-900 hover:text-slate-900 hover:bg-orange-200/50'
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