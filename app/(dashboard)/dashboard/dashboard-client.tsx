'use client'

import Link from 'next/link'
import { QuickActions } from '@/components/dashboard/quick-actions'
import { RecentPlans } from '@/components/dashboard/recent-plans'
import { ActivityFeed } from '@/components/dashboard/activity-feed'
import { AIReflectionCoach } from '@/components/dashboard/ai-reflection-coach'
import { Button } from '@/components/ui/button'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'

interface DashboardClientProps {
  totalPlans: number
  plansThisMonth: number
  lessonPlans: any[]
  isPro: boolean
  userId: string
}

export function DashboardClient({
  totalPlans,
  plansThisMonth,
  lessonPlans,
  isPro,
  userId
}: DashboardClientProps) {

  return (
    <>
      <style jsx global>{`
        /* ============ PAGE HEADER ============ */
        .page-header {
          margin-bottom: 1.5rem;
        }

        .page-header h1 {
          font-size: 2rem;
          font-weight: 700;
          color: #1e293b;
          margin-bottom: 0.25rem;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .page-header p {
          color: #64748b;
          font-size: 0.95rem;
        }

        /* ============ STATS ROW ============ */
        .stats-row {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 1rem;
          margin-bottom: 1.5rem;
        }

        .stat-card {
          background: #ffffff;
          border-radius: 16px;
          padding: 1.25rem 1.5rem;
          border: 1px solid #e5e5e5;
          box-shadow: 0 1px 3px rgba(0,0,0,0.06);
          transition: all 0.3s ease;
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
        }

        .stat-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0,0,0,0.1);
        }

        .stat-card .label {
          font-size: 0.85rem;
          color: #64748b;
          margin-bottom: 0.5rem;
        }

        .stat-card .value {
          font-size: 2.5rem;
          font-weight: 700;
          color: #1e293b;
        }

        .stat-card .sub-label {
          font-size: 0.75rem;
          color: #94a3b8;
        }

        .stat-card .icon-btn {
          width: 32px;
          height: 32px;
          border-radius: 8px;
          background: #f8fafc;
          border: 1px solid #e5e5e5;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.9rem;
          cursor: pointer;
          transition: all 0.2s;
        }

        .stat-card .icon-btn:hover {
          background: #fff7ed;
          border-color: #f97316;
        }

        /* ============ SECTION WRAPPERS ============ */
        .reflection-coach-wrapper,
        .quick-actions-wrapper,
        .recent-plans-wrapper,
        .recent-activity-wrapper {
          background: #ffffff;
          border-radius: 20px;
          padding: 1.5rem;
          border: 1px solid #e5e5e5;
          box-shadow: 0 1px 3px rgba(0,0,0,0.06);
          margin-bottom: 1.5rem;
          transition: all 0.3s ease;
        }

        .reflection-coach-wrapper:hover,
        .quick-actions-wrapper:hover,
        .recent-plans-wrapper:hover,
        .recent-activity-wrapper:hover {
          box-shadow: 0 4px 12px rgba(0,0,0,0.1);
        }

        /* ============ TWO COLUMN LAYOUT ============ */
        .two-column {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1.5rem;
          margin-bottom: 1.5rem;
        }

        .two-column .quick-actions-wrapper,
        .two-column .recent-plans-wrapper {
          margin-bottom: 0;
        }

        /* ============ OVERRIDE EXISTING COMPONENT STYLES ============ */
        .reflection-coach-wrapper > div,
        .quick-actions-wrapper > div,
        .recent-plans-wrapper > div,
        .recent-activity-wrapper > div {
          background: transparent !important;
          border: none !important;
          box-shadow: none !important;
          backdrop-filter: none !important;
        }

        .reflection-coach-wrapper [class*="CardHeader"],
        .quick-actions-wrapper [class*="CardHeader"],
        .recent-plans-wrapper [class*="CardHeader"],
        .recent-activity-wrapper [class*="CardHeader"] {
          padding: 0 !important;
          padding-bottom: 0.5rem !important;
        }

        .reflection-coach-wrapper [class*="CardContent"],
        .quick-actions-wrapper [class*="CardContent"],
        .recent-plans-wrapper [class*="CardContent"],
        .recent-activity-wrapper [class*="CardContent"] {
          padding: 0 !important;
        }

        /* ============ QUICK ACTIONS BUTTON OVERRIDE ============ */
        .quick-actions-wrapper button {
          background: #f8fafc !important;
          border: 1px solid #e5e5e5 !important;
          border-radius: 12px !important;
          transition: all 0.3s ease !important;
        }

        .quick-actions-wrapper button:hover {
          background: #fff7ed !important;
          border-color: #f97316 !important;
          transform: translateX(4px);
        }

        /* ============ RECENT PLANS ITEM OVERRIDE ============ */
        .recent-plans-wrapper [class*="rounded-lg"][class*="border"] {
          background: #f8fafc !important;
          border: 1px solid #e5e5e5 !important;
          border-radius: 10px !important;
          transition: all 0.3s ease !important;
        }

        .recent-plans-wrapper [class*="rounded-lg"][class*="border"]:hover {
          background: #fff7ed !important;
          border-color: #f97316 !important;
        }

        /* ============ RESPONSIVE ============ */
        @media (max-width: 1200px) {
          .two-column {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 768px) {
          .stats-row {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <div className="space-y-0 max-w-7xl mx-auto">
        {/* Header */}
        <header className="page-header">
          <h1>
            <span>📊</span> Dashboard
          </h1>
          <p>Overview of your teaching toolkit</p>
        </header>

        {/* District Alignment Hero Banner */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white p-6 md:p-8 rounded-xl mb-6">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-2xl md:text-3xl font-bold mb-3">
              Works With YOUR District Standards
            </h2>
            <p className="text-lg mb-5 opacity-90">
              Upload standards → AI creates compliant lesson plans, sub plans, IEPs automatically
            </p>
            <div className="flex justify-center">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Link href="/documents?tab=curriculum">
                      <Button 
                        size="lg" 
                        className="bg-white text-blue-600 hover:bg-gray-100 text-base md:text-lg px-6 md:px-8 py-3 font-semibold shadow-lg hover:shadow-xl transition-all"
                      >
                        📤 Align With My District
                      </Button>
                    </Link>
                  </TooltipTrigger>
                  <TooltipContent 
                    side="bottom" 
                    className="max-w-xs text-center bg-slate-900 text-white p-3"
                  >
                    <p>Upload your district standards, IEPs, pacing guides → auto-aligns ALL lesson plans, subs, IEPs perfectly</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </div>
        </div>

        {/* Stats Row - REAL DATA ONLY */}
        <div className="stats-row">
          <div className="stat-card">
            <div>
              <div className="label">Total Lesson Plans</div>
              <div className="value">{totalPlans}</div>
              <div className="sub-label">All time</div>
            </div>
            <div className="icon-btn">📋</div>
          </div>
          <div className="stat-card">
            <div>
              <div className="label">Plans This Month</div>
              <div className="value">{plansThisMonth}</div>
              <div className="sub-label">Current month</div>
            </div>
            <div className="icon-btn">📈</div>
          </div>
        </div>

        {/* AI Reflection Coach */}
        <div className="reflection-coach-wrapper">
          <AIReflectionCoach isPro={isPro} userId={userId} />
        </div>

        {/* Two Column: Quick Actions & Recent Plans */}
        <div className="two-column">
          <div className="quick-actions-wrapper">
            <QuickActions />
          </div>
          <div className="recent-plans-wrapper">
            <RecentPlans plans={lessonPlans} />
          </div>
        </div>

        {/* Activity Feed */}
        <div className="recent-activity-wrapper">
          <ActivityFeed limit={10} />
        </div>
      </div>
    </>
  )
}
