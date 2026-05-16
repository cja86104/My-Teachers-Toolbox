'use client'

import Link from 'next/link'
import { RecentPlans } from '@/components/dashboard/recent-plans'
import { ActivityFeed } from '@/components/dashboard/activity-feed'
import { AIReflectionCoach } from '@/components/dashboard/ai-reflection-coach'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import {
  Calendar,
  MessageSquare,
  Plus,
  Package,
  AlertTriangle,
  Users,
  TrendingUp,
  Upload,
} from 'lucide-react'

interface ReflectionStats {
  totalReflections: number
  avgPerWeek: number
  topicsCount: number
}

interface DashboardClientProps {
  totalPlans: number
  plansThisMonth: number
  lessonPlans: any[]
  isPro: boolean
  userId: string
  reflectionStats: ReflectionStats
}

// Shared class strings for the dashboard's quick-access / quick-action cards.
// Extracted so the four card sites stay in lock-step.
const CARD_BASE =
  'group bg-white rounded-xl px-6 py-5 flex items-center gap-4 border border-slate-200 ' +
  'transition-all no-underline text-inherit ' +
  'hover:border-blue-500 hover:shadow-[0_4px_12px_rgba(59,130,246,0.15)] hover:-translate-y-0.5 ' +
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2'

const CARD_ICON_BASE =
  'w-12 h-12 rounded-xl flex items-center justify-center shrink-0'

const CARD_ARROW_BASE =
  'ml-auto text-slate-400 transition-transform group-hover:translate-x-1 group-hover:text-blue-500'

export function DashboardClient({
  totalPlans,
  plansThisMonth,
  lessonPlans,
  isPro,
  userId,
  reflectionStats,
}: DashboardClientProps) {
  return (
    <>
      {/*
        These selectors reach into shadcn-rendered class names
        (`[class*="CardHeader"]` etc.) inside AIReflectionCoach, RecentPlans,
        and ActivityFeed to compose them into the dashboard's compact layout.
        They are load-bearing until the child components are refactored to
        expose a `compact` variant prop (Phase 2 of the design-system alignment
        work). Keep these in sync with any shadcn class-name changes from
        upstream upgrades.
      */}
      <style jsx global>{`
        .reflection-coach-wrapper {
          background: white;
          border-radius: 0.75rem;
          border: 1px solid #e2e8f0;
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
          padding: 1rem 1.25rem !important;
          border-bottom: 1px solid #f1f5f9 !important;
        }

        .reflection-coach-wrapper [class*='CardTitle'] {
          font-size: 0.9375rem !important;
          font-weight: 600 !important;
          color: #0f172a !important;
        }

        .reflection-coach-wrapper [class*='CardTitle'] svg {
          color: #3b82f6 !important;
          width: 1.25rem !important;
          height: 1.25rem !important;
        }

        .reflection-coach-wrapper [class*='CardDescription'] {
          font-size: 0.75rem !important;
          color: #64748b !important;
        }

        .reflection-coach-wrapper [class*='CardContent'] {
          padding: 1rem 1.25rem !important;
        }

        .reflection-coach-wrapper button[class*='bg-blue-500'] {
          background: linear-gradient(135deg, #1d4ed8 0%, #3b82f6 100%) !important;
          padding: 0.5rem 1rem !important;
          border-radius: 0.5rem !important;
          font-size: 0.8125rem !important;
        }

        .reflection-coach-wrapper button[class*='border-blue-300']:not([class*='bg-blue']) {
          background: #f1f5f9 !important;
          border: none !important;
          padding: 0.5rem 1rem !important;
          border-radius: 0.5rem !important;
          font-size: 0.8125rem !important;
          color: #64748b !important;
        }

        .reflection-coach-wrapper button[class*='h-24'] {
          height: auto !important;
          padding: 0.875rem !important;
          background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%) !important;
          border-radius: 0.625rem !important;
        }

        .reflection-coach-wrapper button[class*='h-24'] svg {
          width: 1.125rem !important;
          height: 1.125rem !important;
        }

        .reflection-coach-wrapper button[class*='h-24'] span {
          font-size: 0.875rem !important;
        }

        .reflection-coach-wrapper button[class*='ghost'] {
          font-size: 0.75rem !important;
          color: #64748b !important;
          padding: 0.375rem 0 !important;
        }

        .card-wrapper {
          background: white;
          border-radius: 0.75rem;
          border: 1px solid #e2e8f0;
          overflow: hidden;
        }

        .card-wrapper > div {
          background: transparent !important;
          border: none !important;
          box-shadow: none !important;
        }

        .card-wrapper [class*='CardHeader'] {
          padding: 1rem 1.25rem !important;
          border-bottom: 1px solid #f1f5f9 !important;
        }

        .card-wrapper [class*='CardTitle'] {
          font-size: 0.9375rem !important;
          font-weight: 600 !important;
          color: #0f172a !important;
        }

        .card-wrapper [class*='CardContent'] {
          padding: 1rem 1.25rem !important;
        }

        .card-wrapper [class*='rounded-lg'][class*='border'] {
          background: #f8fafc !important;
          border: none !important;
          border-radius: 0.5rem !important;
          padding: 0.625rem 0.75rem !important;
        }

        .card-wrapper [class*='rounded-lg'][class*='border']:hover {
          background: #f1f5f9 !important;
        }
      `}</style>

      <div className="space-y-0 max-w-7xl mx-auto">
        {/* Header — .page-header is defined in globals.css and reused by emergency-client.tsx */}
        <header className="page-header">
          <h1>
            <span aria-hidden="true">📊</span> Dashboard
          </h1>
          <p>Overview of your teaching toolkit</p>
        </header>

        {/* District Banner */}
        <div className="bg-gradient-to-br from-blue-800 to-blue-500 rounded-xl px-6 py-4 mb-5 flex items-center justify-between gap-4 max-md:flex-col max-md:text-center">
          <div>
            <h2 className="text-base font-semibold text-white mb-1">
              Works With YOUR District Standards
            </h2>
            <p className="text-[13px] text-blue-100">
              Upload standards → AI creates compliant lesson plans, sub plans, IEPs automatically
            </p>
          </div>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Link
                  href="/documents?tab=curriculum"
                  className="bg-white text-blue-700 px-5 py-2.5 rounded-lg text-[13px] font-semibold flex items-center gap-2 transition-all shadow-md shrink-0 hover:bg-slate-50 hover:-translate-y-px focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-blue-700"
                >
                  <Upload size={16} aria-hidden="true" />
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

        {/* Quick Access Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
          <Link href="/planner" className={CARD_BASE}>
            <div
              className={`${CARD_ICON_BASE} bg-gradient-to-br from-blue-100 to-blue-200 text-blue-700`}
            >
              <Calendar size={24} aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-slate-900 mb-0.5">Weekly Planner</h3>
              <p className="text-[13px] text-slate-500">Plan and organize your week</p>
            </div>
            <span aria-hidden="true" className={CARD_ARROW_BASE}>
              →
            </span>
          </Link>

          <Link href="/communication" className={CARD_BASE}>
            <div
              className={`${CARD_ICON_BASE} bg-gradient-to-br from-violet-100 to-violet-200 text-violet-600`}
            >
              <MessageSquare size={24} aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-slate-900 mb-0.5">
                Parent Communication
              </h3>
              <p className="text-[13px] text-slate-500">Messages, updates & newsletters</p>
            </div>
            <span aria-hidden="true" className={CARD_ARROW_BASE}>
              →
            </span>
          </Link>
        </div>

        {/* Main Grid — 2-column at lg+, stacked below */}
        <div className="grid gap-5 grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px]">
          {/* Left Column */}
          <div className="flex flex-col gap-5 min-w-0">
            <div className="reflection-coach-wrapper">
              <AIReflectionCoach isPro={isPro} userId={userId} />
            </div>

            {/* Teaching Journey */}
            <div className="bg-white rounded-xl border border-slate-200 px-5 py-4 flex flex-col items-start gap-5 lg:flex-row lg:items-center lg:flex-wrap xl:flex-nowrap">
              <div className="flex items-center gap-2.5 shrink-0">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-emerald-100 to-emerald-200 text-emerald-700 flex items-center justify-center">
                  <TrendingUp size={16} aria-hidden="true" />
                </div>
                <h3 className="text-sm font-semibold text-slate-900">Your Teaching Journey</h3>
              </div>
              <div className="flex gap-6 flex-1 max-lg:w-full max-lg:justify-around">
                <div className="text-center">
                  <div className="text-lg font-bold text-blue-500">
                    {reflectionStats.totalReflections}
                  </div>
                  <div className="text-[10px] text-slate-500">Reflections</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold text-blue-500">
                    {reflectionStats.avgPerWeek.toFixed(1)}
                  </div>
                  <div className="text-[10px] text-slate-500">Per Week</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold text-blue-500">
                    {reflectionStats.topicsCount}
                  </div>
                  <div className="text-[10px] text-slate-500">Topics</div>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Link href="/planner/new" className={CARD_BASE}>
                <div
                  className={`${CARD_ICON_BASE} bg-gradient-to-br from-blue-100 to-blue-200 text-blue-700`}
                >
                  <Plus size={24} aria-hidden="true" />
                </div>
                <div>
                  <h4 className="text-base font-semibold text-slate-900 mb-0.5">New Lesson Plan</h4>
                  <p className="text-[13px] text-slate-500">
                    Generate AI lesson plan for the week
                  </p>
                </div>
                <span aria-hidden="true" className={CARD_ARROW_BASE}>
                  →
                </span>
              </Link>

              <Link href="/activities" className={CARD_BASE}>
                <div
                  className={`${CARD_ICON_BASE} bg-gradient-to-br from-violet-100 to-violet-200 text-violet-600`}
                >
                  <Package size={24} aria-hidden="true" />
                </div>
                <div>
                  <h4 className="text-base font-semibold text-slate-900 mb-0.5">
                    Browse Activities
                  </h4>
                  <p className="text-[13px] text-slate-500">
                    Find bell ringers, brain breaks, and more
                  </p>
                </div>
                <span aria-hidden="true" className={CARD_ARROW_BASE}>
                  →
                </span>
              </Link>

              <Link href="/emergency" className={CARD_BASE}>
                <div
                  className={`${CARD_ICON_BASE} bg-gradient-to-br from-red-100 to-red-200 text-red-600`}
                >
                  <AlertTriangle size={24} aria-hidden="true" />
                </div>
                <div>
                  <h4 className="text-base font-semibold text-slate-900 mb-0.5">Emergency Help</h4>
                  <p className="text-[13px] text-slate-500">
                    Quick solutions for classroom issues
                  </p>
                </div>
                <span aria-hidden="true" className={CARD_ARROW_BASE}>
                  →
                </span>
              </Link>

              <Link href="/team" className={CARD_BASE}>
                <div
                  className={`${CARD_ICON_BASE} bg-gradient-to-br from-emerald-100 to-emerald-200 text-emerald-700`}
                >
                  <Users size={24} aria-hidden="true" />
                </div>
                <div>
                  <h4 className="text-base font-semibold text-slate-900 mb-0.5">
                    Team Collaboration
                  </h4>
                  <p className="text-[13px] text-slate-500">Share plans with grade-level team</p>
                </div>
                <span aria-hidden="true" className={CARD_ARROW_BASE}>
                  →
                </span>
              </Link>
            </div>
          </div>

          {/* Right Column */}
          <div className="flex flex-col gap-5 min-w-0">
            <div className="card-wrapper">
              <RecentPlans plans={lessonPlans} />
            </div>
            <div className="card-wrapper">
              <ActivityFeed limit={10} />
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
