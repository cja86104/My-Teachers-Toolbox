'use client'

import { QuickActions } from '@/components/dashboard/quick-actions'
import { RecentPlans } from '@/components/dashboard/recent-plans'
import { ActivityFeed } from '@/components/dashboard/activity-feed'
import { AIReflectionCoach } from '@/components/dashboard/ai-reflection-coach'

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
        /* ============ DASHBOARD STYLES ============ */
        
        /* Stats Cards Override */
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 1rem;
          margin-bottom: 1.5rem;
        }

        .stat-card-wrapper {
          background: #ffffff;
          border-radius: 16px;
          padding: 1.25rem 1.5rem;
          border: 1px solid #e5e5e5;
          box-shadow: 0 1px 3px rgba(0,0,0,0.06);
          transition: all 0.3s ease;
        }

        .stat-card-wrapper:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0,0,0,0.1);
        }

        .stat-card-wrapper .stat-label {
          font-size: 0.85rem;
          color: #64748b;
          margin-bottom: 0.5rem;
        }

        .stat-card-wrapper .stat-value {
          font-family: 'Outfit', sans-serif;
          font-size: 2.5rem;
          font-weight: 700;
          color: #1e293b;
        }

        .stat-card-wrapper .stat-sublabel {
          font-size: 0.75rem;
          color: #94a3b8;
        }

        .stat-card-wrapper .stat-icon {
          width: 32px;
          height: 32px;
          border-radius: 8px;
          background: #f8fafc;
          border: 1px solid #e5e5e5;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        /* Section Wrapper Styles */
        .section-wrapper {
          background: #ffffff;
          border-radius: 20px;
          padding: 1.5rem;
          border: 1px solid #e5e5e5;
          box-shadow: 0 1px 3px rgba(0,0,0,0.06);
          margin-bottom: 1.5rem;
          transition: all 0.3s ease;
        }

        .section-wrapper:hover {
          box-shadow: 0 4px 12px rgba(0,0,0,0.1);
        }

        .section-header-custom {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-bottom: 0.25rem;
        }

        .section-header-custom h2 {
          font-family: 'Outfit', sans-serif;
          font-size: 1.25rem;
          font-weight: 700;
          color: #1e293b;
        }

        .section-header-custom .icon {
          font-size: 1.25rem;
        }

        .section-subtitle {
          color: #64748b;
          font-size: 0.9rem;
          margin-bottom: 1rem;
        }

        /* Two Column Layout */
        .two-column-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1.5rem;
          margin-bottom: 1.5rem;
        }

        @media (max-width: 1024px) {
          .two-column-grid {
            grid-template-columns: 1fr;
          }
          .stats-grid {
            grid-template-columns: 1fr;
          }
        }

        /* Override existing component Card styles */
        .reflection-section [class*="Card"],
        .quick-actions-section [class*="Card"],
        .recent-plans-section [class*="Card"],
        .activity-section [class*="Card"] {
          background: transparent !important;
          border: none !important;
          box-shadow: none !important;
          backdrop-filter: none !important;
        }

        .reflection-section [class*="CardHeader"],
        .quick-actions-section [class*="CardHeader"],
        .recent-plans-section [class*="CardHeader"],
        .activity-section [class*="CardHeader"] {
          padding: 0 !important;
          padding-bottom: 1rem !important;
        }

        .reflection-section [class*="CardContent"],
        .quick-actions-section [class*="CardContent"],
        .recent-plans-section [class*="CardContent"],
        .activity-section [class*="CardContent"] {
          padding: 0 !important;
        }

        /* Quick Actions Override */
        .quick-actions-section button {
          background: #f8fafc !important;
          border: 1px solid #e5e5e5 !important;
          border-radius: 12px !important;
          transition: all 0.3s ease !important;
        }

        .quick-actions-section button:hover {
          background: #fff7ed !important;
          border-color: #f97316 !important;
          transform: translateX(4px);
        }

        /* Recent Plans Override */
        .recent-plans-section [class*="border"] {
          background: #f8fafc !important;
          border: 1px solid #e5e5e5 !important;
          border-radius: 10px !important;
          transition: all 0.3s ease !important;
        }

        .recent-plans-section [class*="border"]:hover {
          background: #fff7ed !important;
          border-color: #f97316 !important;
        }

        /* Activity Section Override */
        .activity-section .empty-icon {
          opacity: 0.5;
        }
      `}</style>

      <div className="space-y-6 max-w-7xl mx-auto">
        {/* Header */}
        <header className="dashboard-header">
          <h1 className="text-3xl font-bold text-slate-800 mb-1 flex items-center gap-3">
            <span className="text-2xl">📊</span> Dashboard
          </h1>
          <p className="text-slate-600">Overview of your teaching toolkit</p>
        </header>

        {/* Stats Row */}
        <div className="stats-grid">
          <div className="stat-card-wrapper">
            <div className="flex justify-between items-start">
              <div>
                <div className="stat-label">Total Lesson Plans</div>
                <div className="stat-value">{totalPlans}</div>
                <div className="stat-sublabel">All time</div>
              </div>
              <div className="stat-icon">📋</div>
            </div>
          </div>
          <div className="stat-card-wrapper">
            <div className="flex justify-between items-start">
              <div>
                <div className="stat-label">Plans This Month</div>
                <div className="stat-value">{plansThisMonth}</div>
                <div className="stat-sublabel">Current month</div>
              </div>
              <div className="stat-icon">↗️</div>
            </div>
          </div>
        </div>

        {/* AI Reflection Coach */}
        <div className="section-wrapper reflection-section">
          <AIReflectionCoach isPro={isPro} userId={userId} />
        </div>

        {/* Two Column: Quick Actions & Recent Plans */}
        <div className="two-column-grid">
          <div className="section-wrapper quick-actions-section">
            <QuickActions />
          </div>
          <div className="section-wrapper recent-plans-section">
            <RecentPlans plans={lessonPlans} />
          </div>
        </div>

        {/* Activity Feed */}
        <div className="section-wrapper activity-section">
          <ActivityFeed limit={10} />
        </div>
      </div>
    </>
  )
}
