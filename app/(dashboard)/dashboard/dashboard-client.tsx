'use client'

import { useEffect } from 'react'
import Script from 'next/script'
import { StatsCards } from '@/components/dashboard/stats-cards'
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
  firstName?: string
}

// Global flag outside component to survive strict mode remounts
let dashboardAnimationHasRun = false

export function DashboardClient({
  totalPlans,
  plansThisMonth,
  lessonPlans,
  isPro,
  userId,
  firstName = 'Teacher'
}: DashboardClientProps) {

  useEffect(() => {
    // Skip if already animated
    if (dashboardAnimationHasRun) return
    dashboardAnimationHasRun = true

    const initAnimations = () => {
      if (typeof window === 'undefined') return
      const gsap = (window as any).gsap
      
      if (!gsap) {
        // Fallback: make everything visible
        document.querySelectorAll('.dashboard-header, .stat-card-wrapper, .reflection-section, .journey-section, .search-section, .quick-actions-section, .recent-plans-section, .activity-section').forEach((el) => {
          (el as HTMLElement).style.opacity = '1';
          (el as HTMLElement).style.transform = 'none';
        })
        return
      }

      // Header
      gsap.from('.dashboard-header', {
        y: -20,
        opacity: 0,
        duration: 0.6,
        ease: 'power3.out',
        onComplete: function() {
          gsap.set('.dashboard-header', { clearProps: 'all' })
        }
      })

      // Stat cards
      gsap.from('.stat-card-wrapper', {
        y: 20,
        opacity: 0,
        duration: 0.5,
        stagger: 0.1,
        ease: 'power3.out',
        delay: 0.1,
        onComplete: function() {
          gsap.set('.stat-card-wrapper', { clearProps: 'all' })
        }
      })

      // Reflection coach
      gsap.from('.reflection-section', {
        y: 30,
        opacity: 0,
        duration: 0.6,
        ease: 'power3.out',
        delay: 0.2,
        onComplete: function() {
          gsap.set('.reflection-section', { clearProps: 'all' })
        }
      })

      // Two column sections
      gsap.from('.quick-actions-section', {
        x: -30,
        opacity: 0,
        duration: 0.6,
        ease: 'power3.out',
        delay: 0.4,
        onComplete: function() {
          gsap.set('.quick-actions-section', { clearProps: 'all' })
        }
      })

      gsap.from('.recent-plans-section', {
        x: 30,
        opacity: 0,
        duration: 0.6,
        ease: 'power3.out',
        delay: 0.4,
        onComplete: function() {
          gsap.set('.recent-plans-section', { clearProps: 'all' })
        }
      })

      // Activity section
      gsap.from('.activity-section', {
        y: 30,
        opacity: 0,
        duration: 0.6,
        ease: 'power3.out',
        delay: 0.5,
        onComplete: function() {
          gsap.set('.activity-section', { clearProps: 'all' })
        }
      })
    }

    // Wait for GSAP to load
    const checkGsap = setInterval(() => {
      if ((window as any).gsap) {
        clearInterval(checkGsap)
        initAnimations()
      }
    }, 100)

    // Timeout fallback
    setTimeout(() => {
      clearInterval(checkGsap)
      initAnimations()
    }, 2000)

    return () => clearInterval(checkGsap)
  }, [])

  return (
    <>
      <Script 
        src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js" 
        strategy="afterInteractive"
      />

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
