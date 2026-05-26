'use client'

import Link from 'next/link'
import { RecentPlans } from '@/components/dashboard/recent-plans'
import { AIReflectionCoach } from '@/components/dashboard/ai-reflection-coach'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { useState } from 'react'
import {
  Calendar,
  CalendarCheck,
  MessageSquare,
  Plus,
  Package,
  AlertTriangle,
  Users,
  TrendingUp,
  Upload,
  FileText,
  Sparkles,
  Map,
  Mail,
  ChevronDown,
} from 'lucide-react'
import type { LessonPlan } from '@/types/lesson-plan'

interface ReflectionStats {
  totalReflections: number
  avgPerWeek: number
  topicsCount: number
}

interface DashboardClientProps {
  totalPlans: number
  plansThisMonth: number
  lessonPlans: LessonPlan[]
  isPro: boolean
  userId: string
  reflectionStats: ReflectionStats
  userName: string | null
}

// Shared class strings for the dashboard's quick-action cards.
const CARD_BASE =
  'group bg-white rounded-xl px-4 py-3 flex items-center gap-3 border border-[#c8d8ea] ' +
  'transition-all no-underline text-inherit ' +
  'hover:border-blue-500 hover:shadow-[0_4px_12px_rgba(59,130,246,0.15)] hover:-translate-y-0.5 ' +
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2'

const CARD_ICON_BASE = 'w-9 h-9 rounded-lg flex items-center justify-center shrink-0'

const CARD_ARROW_BASE =
  'ml-auto text-slate-400 transition-transform group-hover:translate-x-1 group-hover:text-blue-500'

function getGreeting(): string {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

function getWeekNumber(): number {
  const now = new Date()
  const startOfYear = new Date(now.getFullYear(), 0, 1)
  const diff = now.getTime() - startOfYear.getTime()
  return Math.ceil((diff / (7 * 24 * 60 * 60 * 1000)) + startOfYear.getDay() / 7)
}

const QUICK_ACCESS = [
  { label: 'New plan', href: '/planner/new', icon: Plus, bg: 'bg-blue-600' },
  { label: 'Curriculum', href: '/curriculum', icon: Map, bg: 'bg-sky-600' },
  { label: 'Emergency', href: '/emergency', icon: AlertTriangle, bg: 'bg-red-600' },
  { label: 'Newsletter', href: '/communication/newsletters', icon: Mail, bg: 'bg-sky-600' },
  { label: 'Activities', href: '/activities', icon: Package, bg: 'bg-sky-600' },
  { label: 'Team', href: '/team', icon: Users, bg: 'bg-emerald-600' },
]

export function DashboardClient({
  totalPlans,
  plansThisMonth,
  lessonPlans,
  isPro,
  userId,
  reflectionStats,
  userName,
}: DashboardClientProps) {
  const [plansOpen, setPlansOpen] = useState(false)

  const firstName = userName?.split(' ')[0] ?? 'there'
  const greeting = getGreeting()
  const weekNum = getWeekNumber()

  const planLabel = plansThisMonth === 1 ? '1 plan this month' : `${plansThisMonth} plans this month`
  const reflectionLabel =
    reflectionStats.totalReflections === 1
      ? '1 reflection'
      : `${reflectionStats.totalReflections} reflections`

  return (
    <>
      {/*
        These selectors reach into shadcn-rendered class names
        (`[class*="CardHeader"]` etc.) inside AIReflectionCoach and RecentPlans
        to compose them into the dashboard's compact layout.
        They are load-bearing until the child components are refactored to
        expose a `compact` variant prop (Phase 2 of the design-system alignment
        work). Keep these in sync with any shadcn class-name changes from
        upstream upgrades.
      */}
      <style jsx global>{`
        .reflection-coach-wrapper {
          background: white;
          border-radius: 0.75rem;
          border: 1px solid #c8d8ea;
          overflow: hidden;
        }

        .reflection-coach-wrapper > div {
          background: transparent !important;
          border: none !important;
          box-shadow: none !important;
          backdrop-filter: none !important;
        }

        .reflection-coach-wrapper > div > div {
          background: white !important;
          border: none !important;
          box-shadow: none !important;
          border-radius: 0 !important;
          margin-bottom: 0 !important;
        }

        .reflection-coach-wrapper > div > div:not(:first-child) {
          display: none !important;
        }

        .reflection-coach-wrapper [class*='CardHeader'] {
          padding: 0.5rem 0.875rem !important;
          border-bottom: 1px solid #e2ebf5 !important;
        }

        .reflection-coach-wrapper [class*='CardTitle'] {
          font-size: 0.8125rem !important;
          font-weight: 600 !important;
          color: #0f172a !important;
        }

        .reflection-coach-wrapper [class*='CardTitle'] svg {
          color: #3b82f6 !important;
          width: 1rem !important;
          height: 1rem !important;
        }

        .reflection-coach-wrapper [class*='CardDescription'] {
          font-size: 0.6875rem !important;
          color: #64748b !important;
        }

        .reflection-coach-wrapper [class*='CardContent'] {
          padding: 0.625rem 0.875rem !important;
        }

        .reflection-coach-wrapper button[class*='bg-blue-500'] {
          background: #1e3a5f !important;
          padding: 0.375rem 0.75rem !important;
          border-radius: 0.375rem !important;
          font-size: 0.75rem !important;
        }

        .reflection-coach-wrapper button[class*='border-blue-300']:not([class*='bg-blue']) {
          background: #f1f5f9 !important;
          border: none !important;
          padding: 0.375rem 0.75rem !important;
          border-radius: 0.375rem !important;
          font-size: 0.75rem !important;
          color: #64748b !important;
        }

        .reflection-coach-wrapper button[class*='h-24'] {
          height: auto !important;
          padding: 0.5rem 0.625rem !important;
          background: #1e3a5f !important;
          border-radius: 0.5rem !important;
          flex-direction: row !important;
          gap: 0.375rem !important;
          justify-content: center !important;
        }

        .reflection-coach-wrapper button[class*='h-24'] svg {
          width: 0.875rem !important;
          height: 0.875rem !important;
        }

        .reflection-coach-wrapper button[class*='h-24'] span {
          font-size: 0.75rem !important;
        }

        .reflection-coach-wrapper button[class*='ghost'] {
          font-size: 0.6875rem !important;
          color: #64748b !important;
          padding: 0.25rem 0 !important;
        }

        .reflection-coach-wrapper textarea,
        .reflection-coach-wrapper [class*='Textarea'] {
          min-height: 4rem !important;
          font-size: 0.8125rem !important;
          padding: 0.5rem 0.75rem !important;
        }

        .card-wrapper {
          background: white;
          border-radius: 0.75rem;
          border: 1px solid #c8d8ea;
          overflow: hidden;
        }

        .card-wrapper-inner {
          background: white;
          overflow: hidden;
        }

        .card-wrapper > div,
        .card-wrapper-inner > div {
          background: transparent !important;
          border: none !important;
          box-shadow: none !important;
        }

        .card-wrapper [class*='CardHeader'],
        .card-wrapper-inner [class*='CardHeader'] {
          padding: 0.5rem 0.875rem !important;
          border-bottom: 1px solid #e2ebf5 !important;
        }

        .card-wrapper [class*='CardTitle'],
        .card-wrapper-inner [class*='CardTitle'] {
          font-size: 0.8125rem !important;
          font-weight: 600 !important;
          color: #0f172a !important;
        }

        .card-wrapper [class*='CardContent'],
        .card-wrapper-inner [class*='CardContent'] {
          padding: 0.5rem 0.875rem !important;
        }

        .card-wrapper [class*='rounded-lg'][class*='border'],
        .card-wrapper-inner [class*='rounded-lg'][class*='border'] {
          background: #f8fafc !important;
          border: none !important;
          border-radius: 0.375rem !important;
          padding: 0.375rem 0.625rem !important;
          font-size: 0.8125rem !important;
        }

        .card-wrapper [class*='rounded-lg'][class*='border']:hover,
        .card-wrapper-inner [class*='rounded-lg'][class*='border']:hover {
          background: #f1f5f9 !important;
        }
      `}</style>

      <div className="max-w-7xl mx-auto space-y-4">

        {/* ── Welcome Banner ── */}
        <div className="bg-[#1e3a5f] rounded-xl px-5 py-3.5 flex items-center justify-between gap-4 max-sm:flex-col max-sm:items-start">
          <div>
            <h1 className="text-[15px] font-medium text-white mb-0.5">
              {greeting}, {firstName}
            </h1>
            <p className="text-[12px] text-white/65">
              Week {weekNum} · {planLabel} · {reflectionLabel}
            </p>
          </div>
          <Link
            href="/planner"
            className="flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3.5 py-1.5 text-[12px] font-medium text-white transition-colors hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#1e3a5f] shrink-0"
          >
            <Calendar size={13} aria-hidden="true" />
            View this week
          </Link>
        </div>

        {/* ── Stat Cards ── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {/* Total plans */}
          <div className="bg-white rounded-lg border border-[#c8d8ea] px-3 py-2.5 flex items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-blue-700">
              <FileText size={14} aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="text-lg font-semibold text-[#0f2744] leading-none">{totalPlans}</div>
              <div className="text-[11px] text-[#5a7a9a] mt-0.5 truncate">Total plans</div>
            </div>
          </div>

          {/* Plans this month */}
          <div className="bg-white rounded-lg border border-[#c8d8ea] px-3 py-2.5 flex items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sky-100 text-sky-700">
              <CalendarCheck size={14} aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="text-lg font-semibold text-[#0f2744] leading-none">{plansThisMonth}</div>
              <div className="text-[11px] text-[#5a7a9a] mt-0.5 truncate">This month</div>
            </div>
          </div>

          {/* Reflections */}
          <div className="bg-white rounded-lg border border-[#c8d8ea] px-3 py-2.5 flex items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
              <TrendingUp size={14} aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="text-lg font-semibold text-[#0f2744] leading-none">{reflectionStats.totalReflections}</div>
              <div className="text-[11px] text-[#5a7a9a] mt-0.5 truncate">Reflections</div>
            </div>
          </div>

          {/* Topics */}
          <div className="bg-white rounded-lg border border-[#c8d8ea] px-3 py-2.5 flex items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
              <Sparkles size={14} aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="text-lg font-semibold text-[#0f2744] leading-none">{reflectionStats.topicsCount}</div>
              <div className="text-[11px] text-[#5a7a9a] mt-0.5 truncate">Topics covered</div>
            </div>
          </div>
        </div>

        {/* ── Main Grid ── */}
        <div className="grid gap-4 grid-cols-1 lg:grid-cols-[minmax(0,1fr)_300px]">

          {/* ── Left Column ── */}
          <div className="flex flex-col gap-4 min-w-0">

            {/* District Standards Banner */}
            <div className="bg-[#1e3a5f] rounded-xl px-5 py-3 flex items-center justify-between gap-4 max-md:flex-col max-md:text-center">
              <div>
                <h2 className="text-[13px] font-semibold text-white mb-0.5">
                  Works With YOUR District Standards
                </h2>
                <p className="text-[12px] text-white/70">
                  Upload standards → AI creates compliant lesson plans, sub plans, IEPs automatically
                </p>
              </div>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Link
                      href="/documents?tab=curriculum"
                      className="bg-white text-[#1e3a5f] px-4 py-2 rounded-lg text-[12px] font-semibold flex items-center gap-1.5 transition-all shadow-md shrink-0 hover:bg-slate-50 hover:-translate-y-px focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#1e3a5f]"
                    >
                      <Upload size={13} aria-hidden="true" />
                      Align With My District
                    </Link>
                  </TooltipTrigger>
                  <TooltipContent
                    side="bottom"
                    className="max-w-xs text-center bg-slate-900 text-white p-3"
                  >
                    <p>
                      Upload your district standards, IEPs, pacing guides → auto-aligns ALL lesson
                      plans, subs, IEPs perfectly
                    </p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>

            {/* AI Reflection Coach */}
            <div className="reflection-coach-wrapper">
              <AIReflectionCoach isPro={isPro} userId={userId} />
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              <Link href="/planner" className={CARD_BASE}>
                <div className={`${CARD_ICON_BASE} bg-gradient-to-br from-blue-100 to-blue-200 text-blue-700`}>
                  <Calendar size={18} aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-[13px] font-semibold text-slate-900 mb-0.5">Weekly Planner</h3>
                  <p className="text-[12px] text-slate-500">Plan and organize your week</p>
                </div>
                <span aria-hidden="true" className={CARD_ARROW_BASE}>→</span>
              </Link>

              <Link href="/communication" className={CARD_BASE}>
                <div className={`${CARD_ICON_BASE} bg-gradient-to-br from-sky-100 to-sky-200 text-sky-700`}>
                  <MessageSquare size={18} aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-[13px] font-semibold text-slate-900 mb-0.5">Parent Communication</h3>
                  <p className="text-[12px] text-slate-500">Messages, updates & newsletters</p>
                </div>
                <span aria-hidden="true" className={CARD_ARROW_BASE}>→</span>
              </Link>

              <Link href="/planner/new" className={CARD_BASE}>
                <div className={`${CARD_ICON_BASE} bg-gradient-to-br from-blue-100 to-blue-200 text-blue-700`}>
                  <Plus size={18} aria-hidden="true" />
                </div>
                <div>
                  <h4 className="text-[13px] font-semibold text-slate-900 mb-0.5">New Lesson Plan</h4>
                  <p className="text-[12px] text-slate-500">Generate AI lesson plan for the week</p>
                </div>
                <span aria-hidden="true" className={CARD_ARROW_BASE}>→</span>
              </Link>

              <Link href="/activities" className={CARD_BASE}>
                <div className={`${CARD_ICON_BASE} bg-gradient-to-br from-sky-100 to-sky-200 text-sky-700`}>
                  <Package size={18} aria-hidden="true" />
                </div>
                <div>
                  <h4 className="text-[13px] font-semibold text-slate-900 mb-0.5">Browse Activities</h4>
                  <p className="text-[12px] text-slate-500">Find bell ringers, brain breaks, and more</p>
                </div>
                <span aria-hidden="true" className={CARD_ARROW_BASE}>→</span>
              </Link>

              <Link href="/emergency" className={CARD_BASE}>
                <div className={`${CARD_ICON_BASE} bg-gradient-to-br from-red-100 to-red-200 text-red-600`}>
                  <AlertTriangle size={18} aria-hidden="true" />
                </div>
                <div>
                  <h4 className="text-[13px] font-semibold text-slate-900 mb-0.5">Emergency Help</h4>
                  <p className="text-[12px] text-slate-500">Quick solutions for classroom issues</p>
                </div>
                <span aria-hidden="true" className={CARD_ARROW_BASE}>→</span>
              </Link>

              <Link href="/team" className={CARD_BASE}>
                <div className={`${CARD_ICON_BASE} bg-gradient-to-br from-emerald-100 to-emerald-200 text-emerald-700`}>
                  <Users size={18} aria-hidden="true" />
                </div>
                <div>
                  <h4 className="text-[13px] font-semibold text-slate-900 mb-0.5">Team Collaboration</h4>
                  <p className="text-[12px] text-slate-500">Share plans with grade-level team</p>
                </div>
                <span aria-hidden="true" className={CARD_ARROW_BASE}>→</span>
              </Link>
            </div>
          </div>

          {/* ── Right Column ── */}
          <div className="flex flex-col gap-4 min-w-0">

            {/* Quick Access Panel */}
            <div className="bg-white rounded-xl border border-[#c8d8ea] overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 border-b border-[#e2ebf5]">
                <h3 className="text-[13px] font-medium text-[#0f2744]">Quick access</h3>
              </div>
              <div className="grid grid-cols-2 gap-2 p-3">
                {QUICK_ACCESS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="flex items-center gap-2 rounded-lg border border-[#c8d8ea] bg-[#f0f6fc] px-2.5 py-2 transition-colors hover:border-blue-400 hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-1 no-underline"
                  >
                    <div className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md ${item.bg}`}>
                      <item.icon size={12} className="text-white" aria-hidden="true" />
                    </div>
                    <span className="text-[12px] font-medium text-[#0f2744]">{item.label}</span>
                  </Link>
                ))}
              </div>
            </div>

            {/* Recent Plans — collapsible */}
            <div className="bg-white rounded-xl border border-[#c8d8ea] overflow-hidden">
              <button
                onClick={() => setPlansOpen(prev => !prev)}
                className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-[#f5f9fd] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-inset"
                aria-expanded={plansOpen}
              >
                <span className="text-[13px] font-medium text-[#0f2744]">Recent lesson plans</span>
                <ChevronDown
                  size={14}
                  className={`text-[#5a7a9a] transition-transform duration-200 ${plansOpen ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </button>
              {plansOpen && (
                <div className="border-t border-[#e2ebf5] card-wrapper-inner">
                  <RecentPlans plans={lessonPlans} />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
