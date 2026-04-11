'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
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
  Search,
  Upload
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

export function DashboardClient({
  totalPlans,
  plansThisMonth,
  lessonPlans,
  isPro,
  userId,
  reflectionStats,
}: DashboardClientProps) {
  const router = useRouter()
  const [journeySearch, setJourneySearch] = useState('')

  const handleJourneySearch = (e: React.FormEvent) => {
    e.preventDefault()
    const q = journeySearch.trim()
    if (q) {
      router.push(`/dashboard?search=${encodeURIComponent(q)}`)
    }
  }

  return (
    <>
      <style jsx global>{`
        /* ============ PAGE HEADER ============ */
        .page-header {
          margin-bottom: 20px;
        }

        .page-header h1 {
          font-size: 24px;
          font-weight: 700;
          color: #0f172a;
          margin-bottom: 4px;
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .page-header p {
          color: #64748b;
          font-size: 14px;
        }

        /* ============ DISTRICT BANNER - COMPACT ============ */
        .district-banner {
          background: linear-gradient(135deg, #1e40af 0%, #3b82f6 100%);
          border-radius: 12px;
          padding: 16px 24px;
          margin-bottom: 20px;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .district-banner-content h2 {
          font-size: 16px;
          font-weight: 600;
          color: white;
          margin-bottom: 4px;
        }

        .district-banner-content p {
          font-size: 13px;
          color: #bfdbfe;
        }

        .district-banner-btn {
          background: white;
          color: #1d4ed8;
          border: none;
          padding: 10px 20px;
          border-radius: 8px;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 8px;
          transition: all 0.15s ease;
          box-shadow: 0 2px 8px rgba(0,0,0,0.1);
          flex-shrink: 0;
        }

        .district-banner-btn:hover {
          background: #f8fafc;
          transform: translateY(-1px);
        }

        /* ============ QUICK ACCESS ROW ============ */
        .quick-access-row {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 16px;
          margin-bottom: 20px;
        }

        .quick-access-card {
          background: white;
          border-radius: 12px;
          padding: 20px 24px;
          display: flex;
          align-items: center;
          gap: 16px;
          border: 1px solid #e2e8f0;
          cursor: pointer;
          transition: all 0.2s ease;
          text-decoration: none;
          color: inherit;
        }

        .quick-access-card:hover {
          border-color: #3b82f6;
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.15);
          transform: translateY(-2px);
        }

        .quick-access-icon {
          width: 48px;
          height: 48px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .quick-access-icon.blue {
          background: linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%);
          color: #1d4ed8;
        }

        .quick-access-icon.purple {
          background: linear-gradient(135deg, #ede9fe 0%, #ddd6fe 100%);
          color: #7c3aed;
        }

        .quick-access-content h3 {
          font-size: 16px;
          font-weight: 600;
          color: #0f172a;
          margin-bottom: 2px;
        }

        .quick-access-content p {
          font-size: 13px;
          color: #64748b;
        }

        .quick-access-arrow {
          margin-left: auto;
          color: #94a3b8;
          transition: transform 0.2s ease;
        }

        .quick-access-card:hover .quick-access-arrow {
          transform: translateX(4px);
          color: #3b82f6;
        }

        /* ============ MAIN GRID - TWO COLUMNS ============ */
        .main-grid {
          display: grid;
          grid-template-columns: 1fr 320px;
          gap: 20px;
        }

        .left-column {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .right-column {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        /* ============ AI REFLECTION COACH - COMPACT ============ */
        .reflection-coach-wrapper {
          background: white;
          border-radius: 12px;
          border: 1px solid #e2e8f0;
          overflow: hidden;
        }

        /* Hide all the extra cards, only show first one */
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

        /* Hide Teaching Journey, Search, and other cards */
        .reflection-coach-wrapper > div > div:not(:first-child) {
          display: none !important;
        }

        .reflection-coach-wrapper [class*="CardHeader"] {
          padding: 16px 20px !important;
          border-bottom: 1px solid #f1f5f9 !important;
        }

        .reflection-coach-wrapper [class*="CardTitle"] {
          font-size: 15px !important;
          font-weight: 600 !important;
          color: #0f172a !important;
        }

        .reflection-coach-wrapper [class*="CardTitle"] svg {
          color: #3b82f6 !important;
          width: 20px !important;
          height: 20px !important;
        }

        .reflection-coach-wrapper [class*="CardDescription"] {
          font-size: 12px !important;
          color: #64748b !important;
        }

        .reflection-coach-wrapper [class*="CardContent"] {
          padding: 16px 20px !important;
        }

        /* Voice/Type Toggle */
        .reflection-coach-wrapper button[class*="bg-blue-500"] {
          background: linear-gradient(135deg, #1d4ed8 0%, #3b82f6 100%) !important;
          padding: 8px 16px !important;
          border-radius: 8px !important;
          font-size: 13px !important;
        }

        .reflection-coach-wrapper button[class*="border-blue-300"]:not([class*="bg-blue"]) {
          background: #f1f5f9 !important;
          border: none !important;
          padding: 8px 16px !important;
          border-radius: 8px !important;
          font-size: 13px !important;
          color: #64748b !important;
        }

        /* Main Record Button - COMPACT */
        .reflection-coach-wrapper button[class*="h-24"] {
          height: auto !important;
          padding: 14px !important;
          background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%) !important;
          border-radius: 10px !important;
        }

        .reflection-coach-wrapper button[class*="h-24"] svg {
          width: 18px !important;
          height: 18px !important;
        }

        .reflection-coach-wrapper button[class*="h-24"] span {
          font-size: 14px !important;
        }

        /* Ghost button for add context */
        .reflection-coach-wrapper button[class*="ghost"] {
          font-size: 12px !important;
          color: #64748b !important;
          padding: 6px 0 !important;
        }

        /* ============ TEACHING JOURNEY - COMPACT BAR ============ */
        .journey-compact {
          background: white;
          border-radius: 12px;
          border: 1px solid #e2e8f0;
          padding: 16px 20px;
          display: flex;
          align-items: center;
          gap: 20px;
        }

        .journey-compact-header {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-shrink: 0;
        }

        .journey-compact-header .icon {
          width: 28px;
          height: 28px;
          border-radius: 8px;
          background: linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%);
          color: #047857;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .journey-compact-header h3 {
          font-size: 14px;
          font-weight: 600;
          color: #0f172a;
        }

        .journey-compact-stats {
          display: flex;
          gap: 24px;
          flex: 1;
        }

        .journey-compact-stat {
          text-align: center;
        }

        .journey-compact-stat .value {
          font-size: 18px;
          font-weight: 700;
          color: #3b82f6;
        }

        .journey-compact-stat .label {
          font-size: 10px;
          color: #64748b;
        }

        .journey-compact-search {
          display: flex;
          gap: 8px;
          flex: 1;
          max-width: 280px;
        }

        .journey-compact-search input {
          flex: 1;
          padding: 8px 12px;
          border: 1px solid #e2e8f0;
          border-radius: 6px;
          font-size: 12px;
          color: #1e293b;
        }

        .journey-compact-search input:focus {
          outline: none;
          border-color: #3b82f6;
        }

        .journey-compact-search input::placeholder {
          color: #94a3b8;
        }

        .journey-compact-search button {
          padding: 8px 12px;
          background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
          border: none;
          border-radius: 6px;
          color: white;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .journey-compact-search button:hover {
          opacity: 0.9;
        }

        /* ============ QUICK ACTIONS - BIG CARDS GRID ============ */
        .quick-actions-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 16px;
        }

        .quick-action-card {
          background: white;
          border-radius: 12px;
          padding: 20px 24px;
          display: flex;
          align-items: center;
          gap: 16px;
          border: 1px solid #e2e8f0;
          cursor: pointer;
          transition: all 0.2s ease;
          text-decoration: none;
          color: inherit;
        }

        .quick-action-card:hover {
          border-color: #3b82f6;
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.15);
          transform: translateY(-2px);
        }

        .quick-action-card-icon {
          width: 48px;
          height: 48px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .quick-action-card-icon.blue {
          background: linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%);
          color: #1d4ed8;
        }

        .quick-action-card-icon.purple {
          background: linear-gradient(135deg, #ede9fe 0%, #ddd6fe 100%);
          color: #7c3aed;
        }

        .quick-action-card-icon.red {
          background: linear-gradient(135deg, #fee2e2 0%, #fecaca 100%);
          color: #dc2626;
        }

        .quick-action-card-icon.green {
          background: linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%);
          color: #047857;
        }

        .quick-action-card-content h4 {
          font-size: 16px;
          font-weight: 600;
          color: #0f172a;
          margin-bottom: 2px;
        }

        .quick-action-card-content p {
          font-size: 13px;
          color: #64748b;
        }

        .quick-action-card-arrow {
          margin-left: auto;
          color: #94a3b8;
          transition: transform 0.2s ease;
        }

        .quick-action-card:hover .quick-action-card-arrow {
          transform: translateX(4px);
          color: #3b82f6;
        }

        /* ============ RIGHT COLUMN CARDS ============ */
        .card-wrapper {
          background: white;
          border-radius: 12px;
          border: 1px solid #e2e8f0;
          overflow: hidden;
        }

        .card-wrapper > div {
          background: transparent !important;
          border: none !important;
          box-shadow: none !important;
        }

        .card-wrapper [class*="CardHeader"] {
          padding: 16px 20px !important;
          border-bottom: 1px solid #f1f5f9 !important;
        }

        .card-wrapper [class*="CardTitle"] {
          font-size: 15px !important;
          font-weight: 600 !important;
          color: #0f172a !important;
        }

        .card-wrapper [class*="CardContent"] {
          padding: 16px 20px !important;
        }

        /* Recent Plans styling */
        .card-wrapper [class*="rounded-lg"][class*="border"] {
          background: #f8fafc !important;
          border: none !important;
          border-radius: 8px !important;
          padding: 10px 12px !important;
        }

        .card-wrapper [class*="rounded-lg"][class*="border"]:hover {
          background: #f1f5f9 !important;
        }

        /* ============ RESPONSIVE ============ */
        @media (max-width: 1024px) {
          .main-grid {
            grid-template-columns: 1fr;
          }
          
          .journey-compact {
            flex-wrap: wrap;
          }
          
          .journey-compact-search {
            max-width: 100%;
            width: 100%;
          }
        }

        @media (max-width: 768px) {
          .quick-access-row,
          .quick-actions-grid {
            grid-template-columns: 1fr;
          }
          
          .district-banner {
            flex-direction: column;
            text-align: center;
            gap: 16px;
          }
          
          .journey-compact {
            flex-direction: column;
            align-items: flex-start;
          }
          
          .journey-compact-stats {
            width: 100%;
            justify-content: space-around;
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

        {/* District Banner - Compact */}
        <div className="district-banner">
          <div className="district-banner-content">
            <h2>Works With YOUR District Standards</h2>
            <p>Upload standards → AI creates compliant lesson plans, sub plans, IEPs automatically</p>
          </div>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Link href="/documents?tab=curriculum">
                  <button className="district-banner-btn">
                    <Upload size={16} />
                    Align With My District
                  </button>
                </Link>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="max-w-xs text-center bg-slate-900 text-white p-3">
                <p>Upload your district standards, IEPs, pacing guides → auto-aligns ALL lesson plans, subs, IEPs perfectly</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>

        {/* Quick Access Cards - Weekly Planner & Parent Communication */}
        <div className="quick-access-row">
          <Link href="/planner" className="quick-access-card">
            <div className="quick-access-icon blue">
              <Calendar size={24} />
            </div>
            <div className="quick-access-content">
              <h3>Weekly Planner</h3>
              <p>Plan and organize your week</p>
            </div>
            <div className="quick-access-arrow">→</div>
          </Link>
          
          <Link href="/communication" className="quick-access-card">
            <div className="quick-access-icon purple">
              <MessageSquare size={24} />
            </div>
            <div className="quick-access-content">
              <h3>Parent Communication</h3>
              <p>Messages, updates & newsletters</p>
            </div>
            <div className="quick-access-arrow">→</div>
          </Link>
        </div>

        {/* Main Grid - Two Columns */}
        <div className="main-grid">
          {/* Left Column */}
          <div className="left-column">
            {/* AI Reflection Coach - Compact */}
            <div className="reflection-coach-wrapper">
              <AIReflectionCoach isPro={isPro} userId={userId} />
            </div>

            {/* Teaching Journey - Compact Bar */}
            <div className="journey-compact">
              <div className="journey-compact-header">
                <div className="icon">
                  <TrendingUp size={16} />
                </div>
                <h3>Your Teaching Journey</h3>
              </div>
              <div className="journey-compact-stats">
                <div className="journey-compact-stat">
                  <div className="value">{reflectionStats.totalReflections}</div>
                  <div className="label">Reflections</div>
                </div>
                <div className="journey-compact-stat">
                  <div className="value">{reflectionStats.avgPerWeek.toFixed(1)}</div>
                  <div className="label">Per Week</div>
                </div>
                <div className="journey-compact-stat">
                  <div className="value">{reflectionStats.topicsCount}</div>
                  <div className="label">Topics</div>
                </div>
              </div>
              <form className="journey-compact-search" onSubmit={handleJourneySearch}>
                <input
                  type="text"
                  placeholder="Search reflections..."
                  value={journeySearch}
                  onChange={(e) => setJourneySearch(e.target.value)}
                />
                <button type="submit">
                  <Search size={14} />
                </button>
              </form>
            </div>

            {/* Quick Actions - Big Cards Grid */}
            <div className="quick-actions-grid">
              <Link href="/planner/new" className="quick-action-card">
                <div className="quick-action-card-icon blue">
                  <Plus size={24} />
                </div>
                <div className="quick-action-card-content">
                  <h4>New Lesson Plan</h4>
                  <p>Generate AI lesson plan for the week</p>
                </div>
                <div className="quick-action-card-arrow">→</div>
              </Link>
              
              <Link href="/activities" className="quick-action-card">
                <div className="quick-action-card-icon purple">
                  <Package size={24} />
                </div>
                <div className="quick-action-card-content">
                  <h4>Browse Activities</h4>
                  <p>Find bell ringers, brain breaks, and more</p>
                </div>
                <div className="quick-action-card-arrow">→</div>
              </Link>
              
              <Link href="/emergency" className="quick-action-card">
                <div className="quick-action-card-icon red">
                  <AlertTriangle size={24} />
                </div>
                <div className="quick-action-card-content">
                  <h4>Emergency Help</h4>
                  <p>Quick solutions for classroom issues</p>
                </div>
                <div className="quick-action-card-arrow">→</div>
              </Link>
              
              <Link href="/team" className="quick-action-card">
                <div className="quick-action-card-icon green">
                  <Users size={24} />
                </div>
                <div className="quick-action-card-content">
                  <h4>Team Collaboration</h4>
                  <p>Share plans with grade-level team</p>
                </div>
                <div className="quick-action-card-arrow">→</div>
              </Link>
            </div>
          </div>

          {/* Right Column */}
          <div className="right-column">
            {/* Recent Plans */}
            <div className="card-wrapper">
              <RecentPlans plans={lessonPlans} />
            </div>

            {/* Activity Feed */}
            <div className="card-wrapper">
              <ActivityFeed limit={10} />
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
