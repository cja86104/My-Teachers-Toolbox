'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Script from 'next/script'

interface Profile {
  id: string
  first_name?: string | null
  last_name?: string | null
  grade_level: string | null
}

interface EmergencyClientProps {
  profile: Profile | null
}

const categories = [
  {
    title: 'Sub Readiness',
    description: 'Emergency sub plans, seating charts, and quick lesson templates',
    href: '/emergency/sub-readiness',
    icon: '📋',
    colorClass: 'blue',
    tags: ['Sub Plans', 'Class Snapshot', 'Day at a Glance'],
    badge: 'Popular',
  },
  {
    title: 'Student Safety & Medical',
    description: 'Incident logs, medical trackers, and emergency protocols',
    href: '/emergency/safety',
    icon: '❤️',
    colorClass: 'red',
    tags: ['Incident Log', 'Medical Alerts', 'Allergy Cards'],
  },
  {
    title: 'Coverage & Schedule',
    description: 'Schedule swaps, coverage tracking, and daily schedules',
    href: '/emergency/coverage',
    icon: '📅',
    colorClass: 'green',
    tags: ['Coverage Request', 'Schedule Board', 'Indoor Recess'],
  },
  {
    title: 'Planning Triage',
    description: 'Pacing guides, curriculum shortcuts, and priority planners',
    href: '/emergency/planning',
    icon: '💡',
    colorClass: 'yellow',
    tags: ['Pacing Guide', 'Priority Planner', 'Standards Filler'],
  },
  {
    title: 'Classroom Management',
    description: 'Reset toolkit, behavior plans, and parent contact tracker',
    href: '/emergency/management',
    icon: '🎯',
    colorClass: 'pink',
    tags: ['Behavior Plans', 'Reset Toolkit', 'Contact Log'],
    badge: 'New',
  },
  {
    title: 'Assessment Crunch',
    description: 'Quick rubrics, grade entry, and data meeting prep',
    href: '/emergency/assessment',
    icon: '📊',
    colorClass: 'purple',
    tags: ['Rubric Generator', 'Grade Calculator', 'Data Prep'],
  },
  {
    title: 'Parent Communication',
    description: 'Email templates, conference kits, and translation tools',
    href: '/emergency/communication',
    icon: '💬',
    colorClass: 'orange',
    tags: ['Email Templates', 'Conference Kit', 'Translation'],
  },
  {
    title: 'SEL & Student Support',
    description: 'Check-in tools, calming strategies, and referral templates',
    href: '/emergency/sel',
    icon: '🧘',
    colorClass: 'teal',
    tags: ['Check-In Tools', 'Calming Strategies', 'Referrals'],
  },
  {
    title: 'Logistics & Materials',
    description: 'Supply lists, room reset checklists, and inventory trackers',
    href: '/emergency/logistics',
    icon: '📦',
    colorClass: 'indigo',
    tags: ['Supply List', 'Room Reset', 'Inventory'],
  },
  {
    title: 'Time Savers',
    description: 'Automated reminders, batch tasks, and quick win strategies',
    href: '/emergency/timesavers',
    icon: '⏰',
    colorClass: 'cyan',
    tags: ['Reminders', 'Batch Tasks', 'Quick Wins'],
  },
]

const quickAccessItems = [
  { icon: '🆘', label: 'Emergency\nSub Plan', href: '/emergency/sub-readiness', colorClass: 'red' },
  { icon: '📧', label: 'Parent\nEmail', href: '/emergency/communication', colorClass: 'blue' },
  { icon: '📋', label: 'Incident\nReport', href: '/emergency/safety', colorClass: 'yellow' },
  { icon: '🧘', label: 'Calming\nStrategy', href: '/emergency/sel', colorClass: 'green' },
]

// Global flag outside component to survive strict mode remounts
let animationHasRun = false

export function EmergencyClient({ profile }: EmergencyClientProps) {
  const router = useRouter()

  // Get greeting based on time
  const getGreeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return 'Good morning'
    if (hour < 17) return 'Good afternoon'
    return 'Good evening'
  }

  const firstName = profile?.first_name || 'Teacher'

  useEffect(() => {
    // Skip if already animated
    if (animationHasRun) return
    animationHasRun = true

    const initAnimations = () => {
      if (typeof window === 'undefined') return
      const gsap = (window as any).gsap
      
      if (!gsap) {
        // Fallback: make everything visible
        document.querySelectorAll('.stat-card, .quick-card, .category-card, .page-header').forEach((el) => {
          (el as HTMLElement).style.opacity = '1';
          (el as HTMLElement).style.transform = 'none';
        })
        return
      }

      // Animate header
      gsap.from('.page-header', { 
        y: -15, 
        opacity: 0, 
        duration: 0.6, 
        ease: 'power3.out',
        onComplete: function() {
          gsap.set('.page-header', { clearProps: 'all' })
        }
      })

      // Animate stat cards
      gsap.from('.stat-card', { 
        y: 20, 
        opacity: 0, 
        duration: 0.5, 
        stagger: 0.08, 
        ease: 'power3.out',
        delay: 0.1,
        onComplete: function() {
          gsap.set('.stat-card', { clearProps: 'all' })
        }
      })

      // Animate quick cards
      gsap.from('.quick-card', { 
        y: 20, 
        opacity: 0, 
        duration: 0.5, 
        stagger: 0.06, 
        ease: 'power3.out', 
        delay: 0.3,
        onComplete: function() {
          gsap.set('.quick-card', { clearProps: 'all' })
        }
      })

      // Animate category cards
      gsap.from('.category-card', { 
        y: 30, 
        opacity: 0, 
        duration: 0.5, 
        stagger: 0.05, 
        ease: 'power3.out', 
        delay: 0.5,
        onComplete: function() {
          gsap.set('.category-card', { clearProps: 'all' })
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
        /* ============ STATS ROW ============ */
        .stats-row {
          display: flex;
          gap: 1rem;
          margin-bottom: 1.75rem;
        }

        .stat-card {
          background: #ffffff;
          border-radius: 14px;
          padding: 1rem 1.25rem;
          display: flex;
          align-items: center;
          gap: 0.85rem;
          border: 1px solid #e5e5e5;
          box-shadow: 0 1px 3px rgba(0,0,0,0.06);
          transition: all 0.3s ease;
        }

        .stat-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0,0,0,0.1);
        }

        .stat-icon {
          width: 44px;
          height: 44px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.25rem;
        }

        .stat-icon.orange { background: #ffedd5; }
        .stat-icon.pink { background: #fce7f3; }
        .stat-icon.purple { background: #f3e8ff; }
        .stat-icon.green { background: #dcfce7; }

        .stat-info h4 {
          font-size: 1.35rem;
          font-weight: 700;
          color: #1e293b;
        }

        .stat-info p {
          font-size: 0.8rem;
          color: #64748b;
        }

        /* ============ SECTION HEADERS ============ */
        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1rem;
        }

        .section-title {
          font-size: 1.1rem;
          font-weight: 700;
          color: #1e293b;
        }

        .section-link {
          font-size: 0.85rem;
          color: #f97316;
          text-decoration: none;
          font-weight: 600;
          background: none;
          border: none;
          cursor: pointer;
        }

        .section-link:hover { text-decoration: underline; }

        /* ============ QUICK ACCESS ============ */
        .quick-access {
          display: flex;
          gap: 1rem;
          margin-bottom: 2rem;
        }

        .quick-card {
          background: #ffffff;
          border-radius: 14px;
          padding: 1.25rem;
          min-width: 140px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.75rem;
          text-decoration: none;
          color: #1e293b;
          border: 1px solid #e5e5e5;
          box-shadow: 0 1px 3px rgba(0,0,0,0.06);
          transition: all 0.3s ease;
          cursor: pointer;
        }

        .quick-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 8px 20px rgba(0,0,0,0.12);
          border-color: #f97316;
        }

        .quick-card-icon {
          width: 52px;
          height: 52px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.5rem;
        }

        .quick-card-icon.red { background: #fee2e2; }
        .quick-card-icon.blue { background: #dbeafe; }
        .quick-card-icon.yellow { background: #fef9c3; }
        .quick-card-icon.green { background: #dcfce7; }

        .quick-card span {
          font-weight: 600;
          font-size: 0.85rem;
          text-align: center;
          line-height: 1.3;
          color: #1e293b;
          white-space: pre-line;
        }

        /* ============ CATEGORY GRID ============ */
        .category-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1.25rem;
        }

        .category-card {
          background: #ffffff;
          border-radius: 16px;
          padding: 1.5rem;
          border: 1px solid #e5e5e5;
          box-shadow: 0 1px 3px rgba(0,0,0,0.06);
          transition: all 0.3s ease;
          cursor: pointer;
          position: relative;
          overflow: hidden;
          text-decoration: none;
          color: inherit;
        }

        .category-card::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 4px;
          background: linear-gradient(135deg, #f97316, #ec4899);
          transform: scaleX(0);
          transform-origin: left;
          transition: transform 0.3s ease;
        }

        .category-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 10px 25px rgba(0,0,0,0.12);
          border-color: #f97316;
        }

        .category-card:hover::before {
          transform: scaleX(1);
        }

        .category-icon {
          width: 48px;
          height: 48px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.4rem;
          margin-bottom: 1rem;
        }

        .category-icon.blue { background: #3b82f6; }
        .category-icon.red { background: #ef4444; }
        .category-icon.green { background: #22c55e; }
        .category-icon.yellow { background: #eab308; }
        .category-icon.pink { background: #ec4899; }
        .category-icon.purple { background: #a855f7; }
        .category-icon.orange { background: #f97316; }
        .category-icon.teal { background: #14b8a6; }
        .category-icon.indigo { background: #6366f1; }
        .category-icon.cyan { background: #06b6d4; }

        .category-card h3 {
          font-size: 1.05rem;
          font-weight: 700;
          margin-bottom: 0.4rem;
          color: #1e293b;
        }

        .category-card p {
          font-size: 0.8rem;
          color: #64748b;
          line-height: 1.5;
        }

        .category-badge {
          position: absolute;
          top: 1rem;
          right: 1rem;
          background: linear-gradient(135deg, #f97316, #ea580c);
          color: white;
          font-size: 0.65rem;
          font-weight: 700;
          padding: 0.25rem 0.6rem;
          border-radius: 100px;
          text-transform: uppercase;
        }

        .category-tools {
          display: flex;
          flex-wrap: wrap;
          gap: 0.4rem;
          margin-top: 1rem;
        }

        .tool-tag {
          font-size: 0.7rem;
          font-weight: 500;
          padding: 0.3rem 0.6rem;
          background: #f8fafc;
          border: 1px solid #e5e5e5;
          border-radius: 100px;
          color: #64748b;
        }

        /* ============ RESPONSIVE ============ */
        @media (max-width: 1200px) {
          .category-grid { grid-template-columns: repeat(2, 1fr); }
        }

        @media (max-width: 768px) {
          .stats-row { flex-wrap: wrap; }
          .stat-card { flex: 1; min-width: calc(50% - 0.5rem); }
          .quick-access { overflow-x: auto; padding-bottom: 0.5rem; }
          .category-grid { grid-template-columns: 1fr; }
        }
      `}</style>

      <div className="space-y-6 max-w-7xl mx-auto">
        {/* Header */}
        <header className="page-header">
          <p className="text-slate-600 text-sm mb-1">{getGreeting()}, {firstName}! 👋</p>
          <h1 className="text-3xl font-bold text-orange-500 mb-1">Emergency Tools</h1>
          <p className="text-slate-600">Quick solutions for every &quot;oh no&quot; moment in your teaching day</p>
        </header>

        {/* Stats Row */}
        <div className="stats-row">
          <div className="stat-card">
            <div className="stat-icon orange">📋</div>
            <div className="stat-info">
              <h4>12</h4>
              <p>Tools used this week</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon pink">⏱️</div>
            <div className="stat-info">
              <h4>3.5 hrs</h4>
              <p>Time saved</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon purple">📝</div>
            <div className="stat-info">
              <h4>8</h4>
              <p>Sub plans created</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon green">⭐</div>
            <div className="stat-info">
              <h4>5</h4>
              <p>Favorites saved</p>
            </div>
          </div>
        </div>

        {/* Quick Access */}
        <div className="section-header">
          <h2 className="section-title">⚡ Quick Access</h2>
          <button className="section-link">Customize →</button>
        </div>
        <div className="quick-access">
          {quickAccessItems.map((item) => (
            <div 
              key={item.href} 
              className="quick-card"
              onClick={() => router.push(item.href)}
            >
              <div className={`quick-card-icon ${item.colorClass}`}>{item.icon}</div>
              <span>{item.label}</span>
            </div>
          ))}
        </div>

        {/* All Categories */}
        <div className="section-header">
          <h2 className="section-title">📦 All Categories</h2>
        </div>
        <div className="category-grid">
          {categories.map((category) => (
            <div
              key={category.href}
              className="category-card"
              onClick={() => router.push(category.href)}
            >
              {category.badge && <span className="category-badge">{category.badge}</span>}
              <div className={`category-icon ${category.colorClass}`}>{category.icon}</div>
              <h3>{category.title}</h3>
              <p>{category.description}</p>
              <div className="category-tools">
                {category.tags.map((tag) => (
                  <span key={tag} className="tool-tag">{tag}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  )
}
