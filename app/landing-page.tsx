'use client'

import { useEffect, useRef } from 'react'
import Link from 'next/link'
import Script from 'next/script'

export default function LandingPage() {
  const initialized = useRef(false)

  useEffect(() => {
    if (initialized.current) return
    initialized.current = true

    // Wait for scripts to load
    const initAnimations = () => {
      if (typeof window === 'undefined') return
      if (!(window as any).gsap || !(window as any).Lenis) {
        setTimeout(initAnimations, 100)
        return
      }

      const gsap = (window as any).gsap
      const ScrollTrigger = (window as any).ScrollTrigger
      const Lenis = (window as any).Lenis

      // Register GSAP plugins
      gsap.registerPlugin(ScrollTrigger)

      // Initialize Lenis smooth scroll
      const lenis = new Lenis({
        duration: 1.2,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        direction: 'vertical',
        gestureDirection: 'vertical',
        smooth: true,
        smoothTouch: false,
        touchMultiplier: 2,
      })

      // Connect Lenis to GSAP ScrollTrigger
      lenis.on('scroll', ScrollTrigger.update)

      gsap.ticker.add((time: number) => {
        lenis.raf(time * 1000)
      })

      gsap.ticker.lagSmoothing(0)

      // Custom Cursor
      const cursor = document.querySelector('.cursor')
      const cursorDot = document.querySelector('.cursor-dot')

      if (cursor && cursorDot) {
        document.addEventListener('mousemove', (e) => {
          gsap.to(cursor, {
            x: e.clientX,
            y: e.clientY,
            duration: 0.5,
            ease: 'power2.out'
          })
          gsap.to(cursorDot, {
            x: e.clientX,
            y: e.clientY,
            duration: 0.1
          })
        })

        // Cursor hover effects
        const hoverElements = document.querySelectorAll('a, button, .feature-card, .pain-point, .emergency-category, .pricing-card')
        hoverElements.forEach(el => {
          el.addEventListener('mouseenter', () => cursor.classList.add('hover'))
          el.addEventListener('mouseleave', () => cursor.classList.remove('hover'))
        })
      }

      // Header scroll effect
      ScrollTrigger.create({
        start: 'top -100',
        end: 99999,
        toggleClass: { className: 'scrolled', targets: 'header' }
      })

      // Section animations
      gsap.utils.toArray('.section-label').forEach((label: any) => {
        gsap.from(label, {
          scrollTrigger: {
            trigger: label,
            start: 'top 85%',
          },
          y: 30,
          opacity: 0,
          duration: 0.8,
          ease: 'power3.out'
        })
      })

      gsap.utils.toArray('.section-title').forEach((title: any) => {
        gsap.from(title, {
          scrollTrigger: {
            trigger: title,
            start: 'top 85%',
          },
          y: 60,
          opacity: 0,
          duration: 1,
          ease: 'power3.out'
        })
      })

      // Problem section animation
      const problemContent = document.querySelector('.problem-content')
      if (problemContent) {
        gsap.from('.problem-content', {
          scrollTrigger: {
            trigger: '.problem-content',
            start: 'top 80%',
          },
          x: -60,
          opacity: 0,
          duration: 1,
          ease: 'power3.out'
        })
      }

      gsap.utils.toArray('.pain-point').forEach((item: any, i: number) => {
        gsap.from(item, {
          scrollTrigger: {
            trigger: item,
            start: 'top 85%',
          },
          y: 50,
          opacity: 0,
          duration: 0.6,
          delay: i * 0.1,
          ease: 'power3.out'
        })
      })

      // Feature cards animation
      gsap.utils.toArray('.feature-card').forEach((card: any, i: number) => {
        gsap.from(card, {
          scrollTrigger: {
            trigger: card,
            start: 'top 85%',
          },
          y: 80,
          opacity: 0,
          duration: 0.8,
          delay: i * 0.1,
          ease: 'power3.out'
        })
      })

      // Emergency section animation
      const emergencyContent = document.querySelector('.emergency-content')
      if (emergencyContent) {
        gsap.from('.emergency-content', {
          scrollTrigger: {
            trigger: '.emergency-content',
            start: 'top 80%',
          },
          x: -60,
          opacity: 0,
          duration: 1,
          ease: 'power3.out'
        })
      }

      const emergencyVisual = document.querySelector('.emergency-visual')
      if (emergencyVisual) {
        gsap.from('.emergency-visual', {
          scrollTrigger: {
            trigger: '.emergency-visual',
            start: 'top 80%',
          },
          x: 60,
          opacity: 0,
          duration: 1,
          ease: 'power3.out'
        })
      }

      gsap.utils.toArray('.emergency-category').forEach((item: any, i: number) => {
        gsap.from(item, {
          scrollTrigger: {
            trigger: '.emergency-categories',
            start: 'top 85%',
          },
          x: -30,
          opacity: 0,
          duration: 0.5,
          delay: i * 0.05,
          ease: 'power3.out'
        })
      })

      // Pricing cards animation
      gsap.utils.toArray('.pricing-card').forEach((card: any, i: number) => {
        gsap.from(card, {
          scrollTrigger: {
            trigger: card,
            start: 'top 85%',
          },
          y: 80,
          opacity: 0,
          duration: 0.8,
          delay: i * 0.15,
          ease: 'power3.out'
        })
      })

      // CTA animation
      const ctaCard = document.querySelector('.cta-card')
      if (ctaCard) {
        gsap.from('.cta-card', {
          scrollTrigger: {
            trigger: '.cta-card',
            start: 'top 80%',
          },
          y: 60,
          opacity: 0,
          scale: 0.95,
          duration: 1,
          ease: 'power3.out'
        })
      }

      // Parallax effects
      gsap.to('.hero-bg-gradient', {
        scrollTrigger: {
          trigger: '.hero',
          start: 'top top',
          end: 'bottom top',
          scrub: 1
        },
        y: 200,
        opacity: 0.3
      })

      gsap.to('.hero-bg-gradient-2', {
        scrollTrigger: {
          trigger: '.hero',
          start: 'top top',
          end: 'bottom top',
          scrub: 1
        },
        y: 150,
        opacity: 0.2
      })

      gsap.to('.hero-bg-grid', {
        scrollTrigger: {
          trigger: '.hero',
          start: 'top top',
          end: 'bottom top',
          scrub: 1
        },
        y: 100,
        opacity: 0
      })

      // Floating elements parallax
      gsap.utils.toArray('.floating-element').forEach((el: any, i: number) => {
        gsap.to(el, {
          scrollTrigger: {
            trigger: 'body',
            start: 'top top',
            end: 'bottom bottom',
            scrub: 1
          },
          y: (i % 2 === 0 ? 1 : -1) * 200,
          rotation: (i % 2 === 0 ? 1 : -1) * 20,
        })
      })

      // Smooth scroll to anchors
      document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
          e.preventDefault()
          const href = (e.currentTarget as HTMLAnchorElement).getAttribute('href')
          if (href) {
            const target = document.querySelector(href)
            if (target) {
              lenis.scrollTo(target, {
                offset: -100,
                duration: 1.5
              })
            }
          }
        })
      })

      // Magnetic button effect
      document.querySelectorAll('.btn').forEach(btn => {
        btn.addEventListener('mousemove', (e: any) => {
          const rect = (btn as HTMLElement).getBoundingClientRect()
          const x = e.clientX - rect.left - rect.width / 2
          const y = e.clientY - rect.top - rect.height / 2
          
          gsap.to(btn, {
            x: x * 0.2,
            y: y * 0.2,
            duration: 0.3,
            ease: 'power2.out'
          })
        })
        
        btn.addEventListener('mouseleave', () => {
          gsap.to(btn, {
            x: 0,
            y: 0,
            duration: 0.3,
            ease: 'power2.out'
          })
        })
      })
    }

    // Start initialization after a small delay to ensure DOM is ready
    setTimeout(initAnimations, 100)
  }, [])

  return (
    <>
      {/* Load external scripts */}
      <Script 
        src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js" 
        strategy="beforeInteractive"
      />
      <Script 
        src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js" 
        strategy="beforeInteractive"
      />
      <Script 
        src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollToPlugin.min.js" 
        strategy="beforeInteractive"
      />
      <Script 
        src="https://unpkg.com/lenis@1.1.13/dist/lenis.min.js" 
        strategy="beforeInteractive"
      />

      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Inter:wght@300;400;500;600;700&display=swap');

        :root {
            --bg-light: #f8fafd;
            --bg-lighter: #ffffff;
            --bg-card: rgba(255, 255, 255, 0.8);
            --bg-card-hover: rgba(255, 255, 255, 0.95);

            --primary: #0ea5e9;
            --primary-bright: #38bdf8;
            --secondary: #f43f5e;
            --tertiary: #10b981;
            --accent-glow: rgba(14, 165, 233, 0.2);

            --text-primary: #0f172a;
            --text-secondary: #475569;
            --text-muted: #94a3b8;

            --border: rgba(0, 0, 0, 0.07);
            --border-hover: rgba(14, 165, 233, 0.35);

            --gradient-1: linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%);
            --gradient-2: linear-gradient(135deg, #f43f5e 0%, #e11d48 100%);
            --gradient-3: linear-gradient(135deg, #0ea5e9 0%, #38bdf8 50%, #10b981 100%);
            --gradient-hero: linear-gradient(160deg, #f8fafd 0%, #e0f2fe 50%, #f0fdf4 100%);
        }

        html.lenis, html.lenis body {
            height: auto;
        }

        .lenis.lenis-smooth {
            scroll-behavior: auto !important;
        }

        .lenis.lenis-smooth [data-lenis-prevent] {
            overscroll-behavior: contain;
        }

        .lenis.lenis-stopped {
            overflow: hidden;
        }

        .landing-page {
            font-family: 'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
            background: var(--bg-light);
            color: var(--text-primary);
            overflow-x: hidden;
            cursor: none;
        }

        /* Custom Cursor */
        .cursor {
            position: fixed;
            width: 24px;
            height: 24px;
            border: 2px solid var(--primary);
            border-radius: 50%;
            pointer-events: none;
            z-index: 9999;
            transition: transform 0.1s ease, background 0.2s ease;
            transform: translate(-50%, -50%);
        }

        .cursor-dot {
            position: fixed;
            width: 8px;
            height: 8px;
            background: var(--gradient-1);
            border-radius: 50%;
            pointer-events: none;
            z-index: 9999;
            transform: translate(-50%, -50%);
        }

        .cursor.hover {
            transform: translate(-50%, -50%) scale(1.8);
            background: var(--primary);
            border-color: var(--primary);
            opacity: 0.3;
        }

        /* Floating Elements */
        .floating-elements {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            pointer-events: none;
            z-index: 0;
            overflow: hidden;
        }

        .floating-element {
            position: absolute;
            font-size: 2rem;
            opacity: 0.15;
            animation: float 20s infinite ease-in-out;
        }

        @keyframes float {
            0%, 100% { transform: translateY(0) rotate(0deg); }
            25% { transform: translateY(-20px) rotate(5deg); }
            50% { transform: translateY(0) rotate(0deg); }
            75% { transform: translateY(20px) rotate(-5deg); }
        }

        /* Header */
        .landing-header {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            z-index: 100;
            padding: 1rem 0;
            transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
        }

        .landing-header.scrolled {
            background: rgba(255, 255, 255, 0.9);
            backdrop-filter: blur(20px);
            -webkit-backdrop-filter: blur(20px);
            box-shadow: 0 4px 30px rgba(0, 0, 0, 0.05);
        }

        .header-inner {
            max-width: 1400px;
            margin: 0 auto;
            padding: 0 3rem;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }

        .logo {
            display: flex;
            align-items: center;
            gap: 0.75rem;
            text-decoration: none;
        }

        .logo-icon {
            font-size: 2rem;
        }

        .logo-text {
            font-family: 'Plus Jakarta Sans', sans-serif;
            font-weight: 800;
            font-size: 1.25rem;
            background: var(--gradient-1);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
        }

        .landing-nav {
            display: flex;
            align-items: center;
            gap: 2.5rem;
        }

        .landing-nav a {
            text-decoration: none;
            color: var(--text-secondary);
            font-weight: 500;
            font-size: 0.95rem;
            transition: color 0.3s ease;
            position: relative;
        }

        .landing-nav a::after {
            content: '';
            position: absolute;
            bottom: -4px;
            left: 0;
            width: 0;
            height: 2px;
            background: var(--gradient-1);
            transition: width 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        }

        .landing-nav a:hover {
            color: var(--text-primary);
        }

        .landing-nav a:hover::after {
            width: 100%;
        }

        .nav-cta {
            background: var(--gradient-1);
            color: white !important;
            padding: 0.75rem 1.5rem;
            border-radius: 100px;
            font-weight: 600;
        }

        .nav-cta::after {
            display: none !important;
        }

        .nav-cta:hover {
            transform: translateY(-2px);
            box-shadow: 0 10px 30px -10px rgba(14, 165, 233, 0.5);
        }

        .nav-signin {
            background: transparent;
            color: var(--text-primary) !important;
            padding: 0.75rem 1.5rem;
            border-radius: 100px;
            font-weight: 600;
            border: 2px solid var(--border-hover);
            transition: all 0.3s ease;
        }

        .nav-signin::after {
            display: none !important;
        }

        .nav-signin:hover {
            border-color: var(--primary);
            color: var(--primary) !important;
            transform: translateY(-2px);
        }

        /* ── BENTO HERO ── */
        .hero-bento {
            padding: 9.5rem 3rem 3rem;
            background: var(--gradient-hero);
        }

        .bento {
            display: grid;
            grid-template-columns: 1.1fr 1fr 0.9fr;
            grid-template-rows: auto auto;
            gap: 14px;
            max-width: 1400px;
            margin: 0 auto;
        }

        .bento-cell {
            border-radius: 20px;
            overflow: hidden;
            border: 1px solid rgba(14,165,233,0.12);
        }

        /* Cell A: Headline */
        .cell-a {
            grid-column: 1;
            grid-row: 1;
            background: white;
            padding: 3rem;
            display: flex;
            flex-direction: column;
            justify-content: center;
            min-height: 300px;
            position: relative;
            overflow: hidden;
        }

        .cell-a::after {
            content: '';
            position: absolute;
            bottom: -60px; right: -60px;
            width: 220px; height: 220px;
            background: radial-gradient(ellipse, rgba(14,165,233,0.08) 0%, transparent 65%);
            pointer-events: none;
        }

        .bento-eyebrow {
            display: inline-flex;
            align-items: center;
            gap: 7px;
            background: rgba(14,165,233,0.07);
            border: 1px solid rgba(14,165,233,0.18);
            border-radius: 100px;
            padding: 5px 14px;
            font-size: 0.78rem;
            font-weight: 600;
            color: var(--primary);
            margin-bottom: 1.75rem;
            width: fit-content;
        }

        .bento-eyebrow-dot {
            width: 7px; height: 7px;
            border-radius: 50%;
            background: var(--tertiary);
            flex-shrink: 0;
        }

        .cell-a h1 {
            font-family: 'Plus Jakarta Sans', sans-serif;
            font-size: clamp(2.4rem, 3.5vw, 3.75rem);
            font-weight: 800;
            line-height: 1.05;
            letter-spacing: -0.03em;
            color: var(--text-primary);
            position: relative;
            z-index: 1;
        }

        .cell-a h1 .highlight {
            background: var(--gradient-1);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
        }

        /* Cell B: Description + CTA */
        .cell-b {
            grid-column: 2 / 4;
            grid-row: 1;
            background: linear-gradient(135deg, #e0f2fe 0%, #f0fdf4 100%);
            display: grid;
            grid-template-columns: 1fr 1fr;
            border: 1px solid rgba(14,165,233,0.15);
            border-radius: 20px;
            overflow: hidden;
        }

        .cell-b-left {
            padding: 2.75rem 2.5rem;
            border-right: 1px solid rgba(14,165,233,0.12);
            display: flex;
            flex-direction: column;
            justify-content: center;
        }

        .cell-b-label {
            font-size: 0.72rem;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 2.5px;
            color: var(--primary);
            margin-bottom: 1rem;
        }

        .cell-b-desc {
            font-size: 1.05rem;
            color: var(--text-secondary);
            line-height: 1.75;
        }

        .cell-b-desc strong { color: var(--text-primary); font-weight: 700; }

        .cell-b-right {
            padding: 2.75rem 2.5rem;
            display: flex;
            flex-direction: column;
            justify-content: center;
            gap: 1rem;
        }

        .bento-cta-primary {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
            padding: 15px 24px;
            background: var(--gradient-1);
            color: white;
            font-size: 1rem;
            font-weight: 700;
            border-radius: 12px;
            text-decoration: none;
            box-shadow: 0 8px 24px rgba(14,165,233,0.35);
            transition: all 0.25s ease;
        }

        .bento-cta-primary:hover {
            transform: translateY(-2px);
            box-shadow: 0 14px 32px rgba(14,165,233,0.45);
        }

        .bento-cta-secondary {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
            padding: 13px 24px;
            background: white;
            color: var(--text-primary);
            font-size: 0.9rem;
            font-weight: 600;
            border-radius: 12px;
            text-decoration: none;
            border: 1px solid rgba(14,165,233,0.2);
            transition: all 0.2s;
        }

        .bento-cta-secondary:hover { border-color: var(--primary); color: var(--primary); }

        .bento-cta-note {
            font-size: 0.74rem;
            color: var(--text-muted);
            text-align: center;
        }

        /* Cell C: Lesson planner */
        .cell-c {
            grid-column: 1;
            grid-row: 2;
            background: white;
            border-radius: 20px;
            overflow: hidden;
            border: 1px solid rgba(14,165,233,0.12);
        }

        .bento-cell-header {
            padding: 13px 18px;
            border-bottom: 1px solid var(--border);
            display: flex;
            align-items: center;
            justify-content: space-between;
            background: #f8fafc;
        }

        .bento-cell-title {
            font-size: 0.8rem;
            font-weight: 700;
            color: var(--text-primary);
        }

        .bento-badge {
            font-size: 0.64rem;
            font-weight: 700;
            padding: 3px 8px;
            border-radius: 6px;
        }

        .bento-badge-green { background: rgba(16,185,129,0.1); color: #059669; }
        .bento-badge-red { background: rgba(244,63,94,0.1); color: #e11d48; }

        .bento-lesson-list { padding: 13px; }

        .bento-lesson-item {
            display: flex;
            gap: 10px;
            align-items: flex-start;
            padding: 10px 12px;
            border-radius: 10px;
            background: #f8fafc;
            margin-bottom: 7px;
            border-left: 3px solid var(--primary);
        }

        .bento-lesson-item:last-child { margin-bottom: 0; }
        .bento-lesson-item.r { border-left-color: var(--secondary); }
        .bento-lesson-item.g { border-left-color: var(--tertiary); }

        .bento-lesson-time {
            font-size: 0.64rem;
            font-weight: 700;
            color: var(--text-muted);
            white-space: nowrap;
            min-width: 52px;
            padding-top: 1px;
        }

        .bento-lesson-subject {
            font-size: 0.6rem;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.8px;
            color: var(--primary);
            margin-bottom: 2px;
        }

        .bento-lesson-subject.r { color: var(--secondary); }
        .bento-lesson-subject.g { color: var(--tertiary); }

        .bento-lesson-name {
            font-size: 0.78rem;
            font-weight: 600;
            color: var(--text-primary);
            margin-bottom: 4px;
        }

        .bento-lesson-tags { display: flex; gap: 4px; flex-wrap: wrap; }

        .bento-ltag {
            font-size: 0.59rem;
            color: var(--text-muted);
            background: white;
            border: 1px solid var(--border);
            border-radius: 4px;
            padding: 2px 5px;
        }

        .bento-cell-footer {
            border-top: 1px solid var(--border);
            padding: 10px 14px;
            background: linear-gradient(135deg, rgba(14,165,233,0.04), rgba(16,185,129,0.04));
            display: flex;
            align-items: center;
            justify-content: space-between;
        }

        .bento-footer-text {
            font-size: 0.7rem;
            font-weight: 500;
            color: var(--text-secondary);
        }

        .bento-footer-text strong { color: var(--primary); }

        .bento-footer-btn {
            font-size: 0.65rem;
            font-weight: 700;
            background: var(--gradient-1);
            color: white;
            border: none;
            border-radius: 6px;
            padding: 5px 10px;
            cursor: pointer;
        }

        /* Cell D: Emergency — light */
        .cell-d {
            grid-column: 2;
            grid-row: 2;
            background: white;
            border-radius: 20px;
            overflow: hidden;
            border: 1px solid rgba(14,165,233,0.12);
        }

        .bento-em-list { padding: 12px; }

        .bento-em-item {
            display: flex;
            align-items: center;
            gap: 10px;
            padding: 10px 12px;
            border-radius: 10px;
            background: #f8fafc;
            border: 1px solid var(--border);
            margin-bottom: 7px;
            transition: all 0.2s;
        }

        .bento-em-item:last-child { margin-bottom: 0; }
        .bento-em-item:hover { border-color: rgba(14,165,233,0.25); }

        .bento-em-icon {
            width: 32px; height: 32px;
            border-radius: 8px;
            display: flex; align-items: center; justify-content: center;
            font-size: 0.9rem;
            flex-shrink: 0;
        }

        .bento-em-icon.r { background: rgba(244,63,94,0.1); }
        .bento-em-icon.b { background: rgba(14,165,233,0.1); }
        .bento-em-icon.g { background: rgba(16,185,129,0.1); }
        .bento-em-icon.p { background: rgba(139,92,246,0.1); }

        .bento-em-name {
            font-size: 0.78rem;
            font-weight: 600;
            color: var(--text-primary);
            flex: 1;
        }

        .bento-em-count {
            font-size: 0.64rem;
            font-weight: 700;
            color: var(--text-muted);
        }

        .bento-em-footer {
            margin: 0 12px 12px;
            padding: 10px 14px;
            background: rgba(244,63,94,0.05);
            border: 1px solid rgba(244,63,94,0.15);
            border-radius: 10px;
            font-size: 0.72rem;
            font-weight: 600;
            color: #e11d48;
        }

        /* Cell E: Also included */
        .cell-e {
            grid-column: 3;
            grid-row: 2;
            background: linear-gradient(160deg, #f0f9ff 0%, #f0fdf4 100%);
            padding: 2rem;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            border-radius: 20px;
            border: 1px solid rgba(14,165,233,0.12);
        }

        .cell-e-label {
            font-size: 0.7rem;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 2px;
            color: var(--primary);
            margin-bottom: 0.75rem;
        }

        .cell-e-text {
            font-size: 0.92rem;
            color: var(--text-secondary);
            line-height: 1.7;
            margin-bottom: 1.25rem;
        }

        .cell-e-text strong { color: var(--text-primary); font-weight: 700; }

        .bento-tool-pills { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 1.5rem; }

        .bento-tool-pill {
            font-size: 0.72rem;
            font-weight: 600;
            color: var(--text-secondary);
            background: white;
            border: 1px solid var(--border);
            border-radius: 100px;
            padding: 4px 10px;
            transition: all 0.2s;
        }

        .bento-tool-pill:hover { border-color: var(--primary); color: var(--primary); }

        .cell-e-btn {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 6px;
            padding: 11px 20px;
            background: white;
            border: 1px solid rgba(14,165,233,0.25);
            border-radius: 10px;
            font-size: 0.85rem;
            font-weight: 700;
            color: var(--primary);
            text-decoration: none;
            transition: all 0.2s;
        }

        .cell-e-btn:hover { background: rgba(14,165,233,0.05); }

        /* btn kept for pricing/cta sections */
        .btn {
            display: inline-flex;
            align-items: center;
            gap: 0.75rem;
            padding: 1.1rem 2rem;
            font-size: 1rem;
            font-weight: 600;
            text-decoration: none;
            border-radius: 100px;
            transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
            position: relative;
            overflow: hidden;
            border: none;
            cursor: pointer;
        }

        .btn-primary {
            background: var(--gradient-1);
            color: white;
            box-shadow: 0 10px 40px -10px rgba(14, 165, 233, 0.5);
        }

        .btn-primary:hover {
            transform: translateY(-3px);
            box-shadow: 0 20px 50px -10px rgba(14, 165, 233, 0.6);
        }

        .btn-secondary {
            background: white;
            color: var(--text-primary);
            border: 2px solid var(--border);
        }

        .btn-secondary:hover {
            border-color: var(--primary);
            background: rgba(14, 165, 233, 0.05);
        }

        .btn-icon { font-size: 1.25rem; }
        .btn-arrow { transition: transform 0.3s ease; }
        .btn:hover .btn-arrow { transform: translateX(4px); }

        /* ── PROOF SECTION (between Emergency & Pricing) ── */
        .proof-section {
            background: white;
        }

        .proof-top {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 5rem;
            align-items: end;
            margin-bottom: 4rem;
        }

        .proof-callout {
            background: linear-gradient(135deg, #e0f2fe 0%, #f0fdf4 100%);
            border-left: 4px solid var(--primary);
            padding: 1.5rem 2rem;
            border-radius: 0 16px 16px 0;
            margin-top: 1.5rem;
        }

        .proof-callout p {
            font-size: 1.1rem;
            font-weight: 600;
            font-style: italic;
            color: var(--text-primary);
            line-height: 1.65;
            margin: 0;
        }

        .proof-right-text {
            font-size: 1rem;
            color: var(--text-secondary);
            line-height: 1.8;
        }

        .proof-right-text strong { color: var(--text-primary); }

        .scenario-grid {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 16px;
            margin-bottom: 4rem;
        }

        .scenario-card {
            background: #f8fafc;
            border: 1px solid var(--border);
            border-radius: 16px;
            overflow: hidden;
            transition: all 0.3s cubic-bezier(0.16,1,0.3,1);
        }

        .scenario-card:hover {
            transform: translateY(-5px);
            box-shadow: 0 20px 40px rgba(14,165,233,0.1);
            border-color: rgba(14,165,233,0.2);
        }

        .scenario-card-top {
            padding: 1.5rem;
            border-bottom: 1px solid var(--border);
            background: white;
        }

        .scenario-time {
            font-size: 0.64rem;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 2px;
            color: var(--text-muted);
            margin-bottom: 0.6rem;
        }

        .scenario-emoji { font-size: 1.75rem; display: block; margin-bottom: 0.6rem; }

        .scenario-situation {
            font-size: 0.9rem;
            font-weight: 700;
            color: var(--text-primary);
            line-height: 1.35;
        }

        .scenario-card-bottom { padding: 1.25rem 1.5rem; }

        .scenario-row {
            display: flex;
            align-items: flex-start;
            gap: 8px;
            padding: 8px 10px;
            border-radius: 8px;
            font-size: 0.8rem;
            font-weight: 500;
            line-height: 1.45;
            margin-bottom: 6px;
        }

        .scenario-row:last-child { margin-bottom: 0; }
        .scenario-row.bad { background: rgba(244,63,94,0.06); color: #be123c; }
        .scenario-row.good { background: rgba(16,185,129,0.07); color: #065f46; }
        .scenario-row-icon { flex-shrink: 0; }

        .proof-stats-strip {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            background: var(--gradient-hero);
            border-radius: 20px;
            overflow: hidden;
            border: 1px solid rgba(14,165,233,0.15);
        }

        .proof-stat-item {
            padding: 2.5rem 2rem;
            text-align: center;
            border-right: 1px solid rgba(14,165,233,0.1);
            position: relative;
        }

        .proof-stat-item:last-child { border-right: none; }

        .proof-stat-item::before {
            content: '';
            position: absolute;
            top: 0; left: 0; right: 0;
            height: 3px;
        }

        .proof-stat-item.ps1::before { background: var(--gradient-1); }
        .proof-stat-item.ps2::before { background: var(--gradient-3); }
        .proof-stat-item.ps3::before { background: var(--gradient-2); }
        .proof-stat-item.ps4::before { background: var(--gradient-1); }

        .proof-stat-num {
            font-size: 3.25rem;
            font-weight: 800;
            line-height: 1;
            margin-bottom: 0.5rem;
        }

        .proof-stat-num.blue { background: var(--gradient-1); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
        .proof-stat-num.green { background: var(--gradient-3); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
        .proof-stat-num.red { background: var(--gradient-2); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }

        .proof-stat-title { font-size: 0.9rem; font-weight: 700; color: var(--text-primary); margin-bottom: 0.3rem; }
        .proof-stat-sub { font-size: 0.75rem; color: var(--text-muted); line-height: 1.5; }

        /* Section Styles */
        .landing-section {
            padding: 8rem 0;
            position: relative;
        }

        .section-inner {
            max-width: 1400px;
            margin: 0 auto;
            padding: 0 3rem;
        }

        .section-header {
            margin-bottom: 4rem;
        }

        .section-label {
            display: inline-block;
            font-family: 'Plus Jakarta Sans', sans-serif;
            font-size: 0.8rem;
            color: var(--primary);
            letter-spacing: 3px;
            text-transform: uppercase;
            margin-bottom: 1rem;
            font-weight: 700;
        }

        .section-title {
            font-family: 'Plus Jakarta Sans', sans-serif;
            font-size: clamp(2.5rem, 5vw, 4rem);
            font-weight: 700;
            line-height: 1.1;
            letter-spacing: -0.02em;
            color: var(--text-primary);
        }

        .section-subtitle {
            font-size: 1.2rem;
            color: var(--text-secondary);
            max-width: 600px;
            margin-top: 1rem;
            line-height: 1.7;
        }

        /* Problem Section */
        .problem {
            background: white;
        }

        .problem-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 4rem;
            align-items: center;
        }

        .problem-content h2 {
            font-family: 'Plus Jakarta Sans', sans-serif;
            font-size: clamp(2.5rem, 5vw, 3.5rem);
            font-weight: 700;
            line-height: 1.15;
            margin-bottom: 1.5rem;
        }

        .problem-content h2 span {
            color: var(--primary);
            background: var(--gradient-1);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
        }

        .problem-content p {
            color: var(--text-secondary);
            font-size: 1.15rem;
            line-height: 1.8;
            margin-bottom: 1.5rem;
        }

        .problem-highlight {
            background: linear-gradient(135deg, #e0f2fe 0%, #f0fdf4 100%);
            border-left: 4px solid var(--primary);
            padding: 1.5rem 2rem;
            margin: 2rem 0;
            border-radius: 0 16px 16px 0;
        }

        .problem-highlight p {
            font-size: 1.2rem;
            font-weight: 500;
            color: var(--text-primary);
            margin: 0;
            font-style: italic;
        }

        .pain-points {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 1.25rem;
        }

        .pain-point {
            background: linear-gradient(135deg, #e0f2fe 0%, #f0fdf4 100%);
            border-radius: 16px;
            padding: 1.5rem;
            transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
            border: 1px solid transparent;
        }

        .pain-point:hover {
            transform: translateY(-4px);
            border-color: var(--primary);
            box-shadow: 0 20px 40px rgba(14, 165, 233, 0.12);
        }

        .pain-point-icon {
            font-size: 2rem;
            margin-bottom: 0.75rem;
        }

        .pain-point h4 {
            font-family: 'Plus Jakarta Sans', sans-serif;
            font-size: 1.1rem;
            font-weight: 600;
            margin-bottom: 0.5rem;
            color: var(--text-primary);
        }

        .pain-point p {
            color: var(--text-muted);
            font-size: 0.9rem;
            line-height: 1.5;
        }

        /* Features Section */
        .features {
            background: var(--gradient-hero);
        }

        .features-grid {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 2rem;
        }

        .feature-card {
            background: white;
            border-radius: 24px;
            padding: 2.5rem;
            position: relative;
            overflow: hidden;
            transition: all 0.5s cubic-bezier(0.16, 1, 0.3, 1);
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.03);
        }

        .feature-card::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 4px;
            background: var(--gradient-1);
            transform: scaleX(0);
            transform-origin: left;
            transition: transform 0.5s ease;
        }

        .feature-card:hover {
            transform: translateY(-8px);
            box-shadow: 0 30px 60px rgba(14, 165, 233, 0.12);
        }

        .feature-card:hover::before {
            transform: scaleX(1);
        }

        .feature-icon {
            width: 64px;
            height: 64px;
            background: var(--gradient-1);
            border-radius: 16px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 1.75rem;
            margin-bottom: 1.5rem;
        }

        .feature-card.purple .feature-icon {
            background: var(--gradient-2);
        }

        .feature-card h3 {
            font-family: 'Plus Jakarta Sans', sans-serif;
            font-size: 1.5rem;
            font-weight: 700;
            margin-bottom: 0.75rem;
            color: var(--text-primary);
        }

        .feature-card p {
            color: var(--text-secondary);
            line-height: 1.7;
            margin-bottom: 1.5rem;
        }

        .feature-tags {
            display: flex;
            flex-wrap: wrap;
            gap: 0.5rem;
        }

        .feature-tag {
            font-size: 0.75rem;
            font-weight: 500;
            padding: 0.4rem 0.85rem;
            background: linear-gradient(135deg, #e0f2fe 0%, #f0fdf4 100%);
            border-radius: 100px;
            color: var(--primary);
        }

        /* Emergency Section */
        .emergency {
            background: white;
            position: relative;
            overflow: hidden;
        }

        .emergency::before {
            content: '';
            position: absolute;
            top: 50%;
            right: 0;
            transform: translateY(-50%);
            width: 600px;
            height: 600px;
            background: radial-gradient(ellipse at center, rgba(14, 165, 233, 0.08) 0%, transparent 60%);
        }

        .emergency-grid {
            display: grid;
            grid-template-columns: 1fr 1.2fr;
            gap: 4rem;
            align-items: center;
        }

        .emergency-content h2 {
            font-family: 'Plus Jakarta Sans', sans-serif;
            font-size: clamp(2.5rem, 5vw, 3.5rem);
            font-weight: 700;
            margin-bottom: 1.5rem;
        }

        .emergency-content h2 span {
            background: var(--gradient-1);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
        }

        .emergency-content > p {
            color: var(--text-secondary);
            font-size: 1.15rem;
            line-height: 1.8;
            margin-bottom: 2rem;
        }

        .emergency-categories {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 1rem;
        }

        .emergency-category {
            background: linear-gradient(135deg, #e0f2fe 0%, #f0fdf4 100%);
            border-radius: 12px;
            padding: 1rem 1.25rem;
            display: flex;
            align-items: center;
            gap: 0.75rem;
            transition: all 0.3s ease;
            border: 1px solid transparent;
        }

        .emergency-category:hover {
            border-color: var(--primary);
            transform: translateX(8px);
        }

        .emergency-category-icon {
            font-size: 1.5rem;
        }

        .emergency-category span {
            font-weight: 500;
            color: var(--text-primary);
            font-size: 0.95rem;
        }

        .emergency-visual {
            position: relative;
            z-index: 1;
        }

        .emergency-card {
            background: white;
            border-radius: 24px;
            padding: 2.5rem;
            box-shadow: 0 30px 60px rgba(14, 165, 233, 0.1);
            position: relative;
            overflow: hidden;
        }

        .emergency-card::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 5px;
            background: var(--gradient-2);
        }

        .emergency-card-header {
            display: flex;
            align-items: center;
            gap: 1rem;
            margin-bottom: 2rem;
        }

        .emergency-card-icon {
            width: 56px;
            height: 56px;
            background: var(--gradient-2);
            border-radius: 14px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 1.5rem;
        }

        .emergency-card-title h3 {
            font-family: 'Plus Jakarta Sans', sans-serif;
            font-size: 1.25rem;
            font-weight: 700;
        }

        .emergency-card-title p {
            font-size: 0.85rem;
            color: var(--text-muted);
            margin: 0;
        }

        .emergency-tools {
            display: flex;
            flex-wrap: wrap;
            gap: 0.5rem;
        }

        .emergency-tool {
            background: linear-gradient(135deg, #e0f2fe 0%, #f0fdf4 100%);
            padding: 0.5rem 1rem;
            border-radius: 100px;
            font-size: 0.8rem;
            font-weight: 500;
            color: var(--primary);
        }

        /* Tool Count Badge */
        .tool-count-badge {
            display: inline-flex;
            align-items: center;
            gap: 0.6rem;
            background: white;
            border: 1px solid rgba(14,165,233,0.2);
            border-radius: 100px;
            padding: 0.5rem 1.25rem;
            font-size: 0.9rem;
            font-weight: 600;
            color: var(--primary);
            margin-bottom: 1.5rem;
            box-shadow: 0 4px 16px rgba(14,165,233,0.1);
        }

        .tool-count-badge span {
            font-size: 1.1rem;
            font-weight: 800;
        }

        /* Feature card tool list */
        .feature-tools {
            display: flex;
            flex-direction: column;
            gap: 0.4rem;
            margin-bottom: 1.25rem;
            border-top: 1px solid var(--border);
            padding-top: 1rem;
        }

        .feature-tool-item {
            display: flex;
            align-items: center;
            gap: 0.5rem;
            font-size: 0.83rem;
            color: var(--text-secondary);
            font-weight: 500;
        }

        .feature-tool-item::before {
            content: '';
            width: 5px;
            height: 5px;
            border-radius: 50%;
            flex-shrink: 0;
            opacity: 0.7;
            background: var(--primary);
        }

        .feature-card.purple .feature-tool-item::before {
            background: var(--secondary);
        }

        .feature-card.green .feature-tool-item::before {
            background: var(--tertiary);
        }

        .feature-card.violet .feature-tool-item::before {
            background: #8b5cf6;
        }

        .feature-tool-more {
            font-size: 0.78rem;
            color: var(--text-muted);
            font-weight: 600;
            margin-top: 0.2rem;
            padding-top: 0.5rem;
            border-top: 1px dashed rgba(0,0,0,0.07);
        }

        .feature-card.violet .feature-icon {
            background: linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%);
        }

        .feature-card.green .feature-icon {
            background: linear-gradient(135deg, #10b981 0%, #059669 100%);
        }

        .feature-card.violet .feature-tag {
            background: #ede9fe;
            color: #6d28d9;
        }

        .feature-card.green .feature-tag {
            background: #d1fae5;
            color: #059669;
        }

        /* More tools strip */
        .more-tools-strip {
            background: white;
            border-radius: 20px;
            padding: 2rem 2.5rem;
            box-shadow: 0 4px 20px rgba(0,0,0,0.04);
            margin-top: 1.5rem;
        }

        .more-tools-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            margin-bottom: 1.5rem;
        }

        .more-tools-header h4 {
            font-family: 'Plus Jakarta Sans', sans-serif;
            font-size: 0.85rem;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 2px;
            color: var(--text-muted);
        }

        .more-tools-count {
            font-size: 0.8rem;
            font-weight: 600;
            color: var(--primary);
            background: rgba(14,165,233,0.08);
            padding: 0.25rem 0.75rem;
            border-radius: 100px;
        }

        .more-tools-grid {
            display: flex;
            flex-wrap: wrap;
            gap: 0.6rem;
        }

        .more-tool-pill {
            display: flex;
            align-items: center;
            gap: 0.4rem;
            font-size: 0.82rem;
            font-weight: 500;
            color: var(--text-secondary);
            background: var(--bg-light);
            border: 1px solid var(--border);
            border-radius: 100px;
            padding: 0.4rem 0.9rem;
            transition: all 0.2s ease;
        }

        .more-tool-pill:hover {
            border-color: var(--primary);
            color: var(--primary);
            background: rgba(14,165,233,0.04);
        }

        .pill-dot {
            width: 6px;
            height: 6px;
            border-radius: 50%;
            background: var(--primary);
            opacity: 0.5;
            flex-shrink: 0;
        }

        /* Emergency redesign */
        .emergency-top {
            text-align: center;
            margin-bottom: 3.5rem;
        }

        .emergency-top h2 {
            font-family: 'Plus Jakarta Sans', sans-serif;
            font-size: clamp(2.5rem, 5vw, 3.5rem);
            font-weight: 700;
            margin-bottom: 1rem;
            line-height: 1.15;
        }

        .emergency-top h2 span {
            background: var(--gradient-2);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
        }

        .emergency-top > p {
            color: var(--text-secondary);
            font-size: 1.15rem;
            line-height: 1.8;
            max-width: 640px;
            margin: 0 auto;
        }

        .emergency-categories-grid {
            display: grid;
            grid-template-columns: repeat(5, 1fr);
            gap: 1rem;
            margin-bottom: 3rem;
        }

        .emergency-cat-card {
            background: linear-gradient(135deg, #f8fafd 0%, #e0f2fe 100%);
            border-radius: 18px;
            padding: 1.5rem 1.25rem;
            border: 1px solid rgba(14,165,233,0.1);
            transition: all 0.3s cubic-bezier(0.16,1,0.3,1);
        }

        .emergency-cat-card:hover {
            transform: translateY(-4px);
            box-shadow: 0 16px 40px rgba(14,165,233,0.12);
            border-color: rgba(14,165,233,0.3);
        }

        .emergency-cat-card.danger {
            background: linear-gradient(135deg, #fff1f2 0%, #ffe4e6 100%);
            border-color: rgba(244,63,94,0.1);
        }

        .emergency-cat-card.danger:hover {
            box-shadow: 0 16px 40px rgba(244,63,94,0.12);
            border-color: rgba(244,63,94,0.3);
        }

        .emergency-cat-card.ec-green {
            background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%);
            border-color: rgba(16,185,129,0.1);
        }

        .emergency-cat-card.ec-green:hover {
            box-shadow: 0 16px 40px rgba(16,185,129,0.12);
            border-color: rgba(16,185,129,0.3);
        }

        .emergency-cat-card.ec-purple {
            background: linear-gradient(135deg, #faf5ff 0%, #ede9fe 100%);
            border-color: rgba(139,92,246,0.1);
        }

        .emergency-cat-card.ec-purple:hover {
            box-shadow: 0 16px 40px rgba(139,92,246,0.12);
            border-color: rgba(139,92,246,0.3);
        }

        .cat-icon {
            font-size: 2rem;
            margin-bottom: 0.75rem;
            display: block;
        }

        .cat-name {
            font-family: 'Plus Jakarta Sans', sans-serif;
            font-size: 0.9rem;
            font-weight: 700;
            color: var(--text-primary);
            margin-bottom: 0.5rem;
            line-height: 1.3;
        }

        .cat-tools {
            display: flex;
            flex-direction: column;
            gap: 0.2rem;
        }

        .cat-tool {
            font-size: 0.75rem;
            color: var(--text-secondary);
            font-weight: 500;
            display: flex;
            align-items: center;
            gap: 0.35rem;
        }

        .cat-tool::before {
            content: '›';
            font-weight: 700;
            color: var(--primary);
        }

        .emergency-cat-card.danger .cat-tool::before { color: var(--secondary); }
        .emergency-cat-card.ec-green .cat-tool::before { color: var(--tertiary); }
        .emergency-cat-card.ec-purple .cat-tool::before { color: #8b5cf6; }

        .emergency-cta-strip {
            display: flex;
            align-items: center;
            justify-content: space-between;
            background: linear-gradient(135deg, var(--text-primary) 0%, #1e293b 100%);
            border-radius: 20px;
            padding: 2rem 2.5rem;
            gap: 2rem;
            flex-wrap: wrap;
        }

        .emergency-cta-left h3 {
            font-family: 'Plus Jakarta Sans', sans-serif;
            font-size: 1.4rem;
            font-weight: 700;
            color: white;
            margin-bottom: 0.4rem;
        }

        .emergency-cta-left p {
            color: rgba(255,255,255,0.6);
            font-size: 0.9rem;
            margin: 0;
        }

        .emergency-cta-stats {
            display: flex;
            gap: 2.5rem;
            flex-shrink: 0;
        }

        .emergency-stat { text-align: center; }

        .emergency-stat-value {
            font-family: 'Plus Jakarta Sans', sans-serif;
            font-size: 2rem;
            font-weight: 800;
            color: white;
            line-height: 1;
            margin-bottom: 0.25rem;
        }

        .emergency-stat-label {
            font-size: 0.75rem;
            color: rgba(255,255,255,0.5);
            font-weight: 500;
        }

        .btn-emergency {
            display: inline-flex;
            align-items: center;
            gap: 0.5rem;
            background: var(--gradient-2);
            color: white;
            padding: 0.9rem 1.75rem;
            border-radius: 100px;
            font-weight: 700;
            font-size: 0.95rem;
            text-decoration: none;
            white-space: nowrap;
            transition: all 0.3s ease;
            box-shadow: 0 8px 24px rgba(244,63,94,0.3);
            flex-shrink: 0;
        }

        .btn-emergency:hover {
            transform: translateY(-2px);
            box-shadow: 0 12px 32px rgba(244,63,94,0.4);
        }

        /* Pricing Section */
        .pricing {
            background: var(--gradient-hero);
        }

        .pricing-grid {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 2rem;
            max-width: 900px;
            margin: 0 auto;
        }

        .pricing-card {
            background: white;
            border-radius: 24px;
            padding: 3rem;
            position: relative;
            transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.03);
        }

        .pricing-card:hover {
            transform: translateY(-8px);
            box-shadow: 0 30px 60px rgba(0, 0, 0, 0.1);
        }

        .pricing-card.featured {
            background: linear-gradient(135deg, #e0f2fe 0%, white 100%);
            border: 2px solid var(--primary);
        }

        .pricing-badge {
            position: absolute;
            top: -12px;
            left: 50%;
            transform: translateX(-50%);
            background: var(--gradient-1);
            color: white;
            font-size: 0.75rem;
            font-weight: 700;
            padding: 0.5rem 1.25rem;
            border-radius: 100px;
            text-transform: uppercase;
            letter-spacing: 1px;
        }

        .pricing-card h3 {
            font-family: 'Plus Jakarta Sans', sans-serif;
            font-size: 1.75rem;
            font-weight: 700;
            margin-bottom: 0.5rem;
        }

        .pricing-card .tagline {
            color: var(--text-muted);
            margin-bottom: 1.5rem;
        }

        .pricing-price {
            margin-bottom: 1.5rem;
        }

        .pricing-price .amount {
            font-family: 'Plus Jakarta Sans', sans-serif;
            font-size: 3.5rem;
            font-weight: 800;
            color: var(--text-primary);
        }

        .pricing-price .period {
            color: var(--text-muted);
        }

        .pricing-trial {
            color: #22c55e;
            font-weight: 600;
            font-size: 0.9rem;
            margin-bottom: 2rem;
        }

        .pricing-features {
            list-style: none;
            margin-bottom: 2rem;
            padding: 0;
        }

        .pricing-features li {
            display: flex;
            align-items: flex-start;
            gap: 0.75rem;
            padding: 0.6rem 0;
            color: var(--text-secondary);
        }

        .pricing-features li::before {
            content: '✓';
            color: #22c55e;
            font-weight: 700;
            flex-shrink: 0;
        }

        .pricing-features li strong {
            color: var(--text-primary);
        }

        /* CTA Section */
        .cta-section {
            position: relative;
            overflow: hidden;
        }

        .cta-card {
            background: var(--gradient-1);
            border-radius: 32px;
            padding: 5rem;
            text-align: center;
            position: relative;
            overflow: hidden;
        }

        .cta-card::before {
            content: '';
            position: absolute;
            top: -50%;
            right: -50%;
            width: 100%;
            height: 200%;
            background: radial-gradient(ellipse at center, rgba(255, 255, 255, 0.1) 0%, transparent 60%);
        }

        .cta-content {
            position: relative;
            z-index: 1;
        }

        .cta-content h2 {
            font-family: 'Plus Jakarta Sans', sans-serif;
            font-size: clamp(2.5rem, 6vw, 4rem);
            font-weight: 800;
            color: white;
            margin-bottom: 1rem;
        }

        .cta-content p {
            font-size: 1.25rem;
            color: rgba(255, 255, 255, 0.9);
            max-width: 600px;
            margin: 0 auto 2.5rem;
        }

        .cta-content .btn {
            background: white;
            color: var(--primary);
        }

        .cta-content .btn:hover {
            background: rgba(255, 255, 255, 0.95);
            transform: translateY(-3px);
            box-shadow: 0 20px 40px rgba(0, 0, 0, 0.2);
        }

        /* Footer */
        .landing-footer {
            padding: 5rem 0 2rem;
            background: var(--bg-light);
            border-top: 1px solid var(--border);
        }

        .footer-grid {
            display: grid;
            grid-template-columns: 2fr 1fr 1fr 1fr;
            gap: 4rem;
            margin-bottom: 4rem;
        }

        .footer-brand .logo {
            margin-bottom: 1rem;
        }

        .footer-brand p {
            color: var(--text-muted);
            max-width: 280px;
            line-height: 1.7;
        }

        .footer-col h4 {
            font-family: 'Plus Jakarta Sans', sans-serif;
            font-size: 0.9rem;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 1px;
            margin-bottom: 1.5rem;
            color: var(--text-primary);
        }

        .footer-links {
            list-style: none;
            padding: 0;
            margin: 0;
        }

        .footer-links li {
            margin-bottom: 0.75rem;
        }

        .footer-links a {
            color: var(--text-muted);
            text-decoration: none;
            transition: color 0.3s ease;
        }

        .footer-links a:hover {
            color: var(--primary);
        }

        .footer-bottom {
            display: flex;
            justify-content: space-between;
            padding-top: 2rem;
            border-top: 1px solid var(--border);
            color: var(--text-muted);
            font-size: 0.85rem;
        }

        /* Mobile header CTA — hidden on desktop */
        .mobile-header-actions {
            display: none;
        }

        /* ── RESPONSIVE ── */

        /* Tablet: 1024px */
        @media (max-width: 1024px) {
            .features-grid {
                grid-template-columns: repeat(2, 1fr);
            }

            .problem-grid,
            .emergency-grid {
                grid-template-columns: 1fr;
                gap: 3rem;
            }

            .footer-grid {
                grid-template-columns: repeat(2, 1fr);
            }

            /* Bento hero: 2-column layout */
            .hero-bento {
                padding: 8rem 1.5rem 2.5rem;
            }

            .bento {
                grid-template-columns: 1fr 1fr;
                grid-template-rows: auto auto auto;
            }

            .cell-a {
                grid-column: 1;
                grid-row: 1;
            }

            .cell-b {
                grid-column: 2;
                grid-row: 1;
                grid-template-columns: 1fr;
            }

            .cell-b-left {
                border-right: none;
                border-bottom: 1px solid rgba(14, 165, 233, 0.12);
            }

            .cell-c {
                grid-column: 1;
                grid-row: 2;
            }

            .cell-d {
                grid-column: 2;
                grid-row: 2;
            }

            .cell-e {
                grid-column: 1 / -1;
                grid-row: 3;
            }

            /* Emergency categories: 3 columns at tablet */
            .emergency-categories-grid {
                grid-template-columns: repeat(3, 1fr);
            }

            /* Scenario grid: 2 columns at tablet */
            .scenario-grid {
                grid-template-columns: repeat(2, 1fr);
            }

            /* Proof top: single column */
            .proof-top {
                grid-template-columns: 1fr;
                gap: 2rem;
                margin-bottom: 2.5rem;
            }

            /* Proof stats: 2×2 at tablet */
            .proof-stats-strip {
                grid-template-columns: repeat(2, 1fr);
            }

            .proof-stat-item {
                border-right: none;
            }

            .proof-stat-item:nth-child(1),
            .proof-stat-item:nth-child(2) {
                border-bottom: 1px solid rgba(14, 165, 233, 0.1);
            }
        }

        /* Mobile: 768px and below */
        @media (max-width: 768px) {

            /* Cursor */
            .cursor, .cursor-dot {
                display: none;
            }

            .landing-page {
                cursor: auto;
            }

            /* Floating elements — reduce on mobile */
            .floating-elements {
                display: none;
            }

            /* Header */
            .header-inner {
                padding: 0 1.25rem;
            }

            .landing-nav {
                display: none;
            }

            .mobile-header-actions {
                display: flex;
                align-items: center;
            }

            .mobile-nav-cta {
                background: var(--gradient-1);
                color: white !important;
                padding: 0.6rem 1.1rem;
                border-radius: 100px;
                font-size: 0.82rem;
                font-weight: 700;
                text-decoration: none;
                white-space: nowrap;
            }

            .logo-text {
                font-size: 1rem;
            }

            /* Hero bento: single column stack */
            .hero-bento {
                padding: 5.5rem 1.25rem 2rem;
            }

            .bento {
                grid-template-columns: 1fr;
                grid-template-rows: auto;
                gap: 12px;
            }

            .cell-a,
            .cell-b,
            .cell-c,
            .cell-d,
            .cell-e {
                grid-column: 1 !important;
                grid-row: auto !important;
            }

            .cell-a {
                padding: 2rem;
                min-height: auto;
            }

            .cell-b {
                grid-template-columns: 1fr;
            }

            .cell-b-left {
                border-right: none;
                border-bottom: 1px solid rgba(14, 165, 233, 0.12);
                padding: 2rem 1.5rem;
            }

            .cell-b-right {
                padding: 1.75rem 1.5rem;
            }

            /* Sections */
            .section-inner {
                padding: 0 1.25rem;
            }

            .landing-section {
                padding: 4.5rem 0;
            }

            .section-header {
                margin-bottom: 2.5rem;
            }

            /* Features */
            .features-grid {
                grid-template-columns: 1fr;
            }

            /* Problem section */
            .pain-points,
            .emergency-categories {
                grid-template-columns: 1fr;
            }

            /* Emergency categories grid (new layout) */
            .emergency-categories-grid {
                grid-template-columns: repeat(2, 1fr);
            }

            /* Emergency CTA strip */
            .emergency-cta-strip {
                flex-direction: column;
                align-items: flex-start;
                padding: 1.5rem;
                gap: 1.25rem;
            }

            .emergency-cta-stats {
                display: flex;
                gap: 1.5rem;
                width: 100%;
            }

            .btn-emergency {
                width: 100%;
                justify-content: center;
            }

            /* Proof section */
            .proof-top {
                grid-template-columns: 1fr;
                gap: 2rem;
                margin-bottom: 2rem;
            }

            .scenario-grid {
                grid-template-columns: 1fr;
                gap: 12px;
            }

            .proof-stats-strip {
                grid-template-columns: repeat(2, 1fr);
                border-radius: 16px;
            }

            .proof-stat-item {
                padding: 1.5rem 1rem;
                border-right: none;
            }

            .proof-stat-item:nth-child(1),
            .proof-stat-item:nth-child(2) {
                border-bottom: 1px solid rgba(14, 165, 233, 0.1);
            }

            .proof-stat-item:nth-child(3),
            .proof-stat-item:nth-child(4) {
                border-bottom: none;
            }

            .proof-stat-num {
                font-size: 2.25rem;
            }

            /* Pricing */
            .pricing-grid {
                grid-template-columns: 1fr;
            }

            /* CTA section */
            .cta-card {
                padding: 3rem 1.5rem;
                border-radius: 20px;
            }

            .cta-content p {
                font-size: 1rem;
            }

            /* Footer */
            .footer-grid {
                grid-template-columns: 1fr;
                gap: 2rem;
            }

            .footer-bottom {
                flex-direction: column;
                gap: 1rem;
                text-align: center;
            }

            /* More tools strip */
            .more-tools-header {
                flex-direction: column;
                align-items: flex-start;
                gap: 0.75rem;
            }
        }
      `}</style>

      <div className="landing-page">
        {/* Custom Cursor */}
        <div className="cursor"></div>
        <div className="cursor-dot"></div>

        {/* Floating Elements */}
        <div className="floating-elements">
          <div className="floating-element" style={{ top: '10%', left: '5%', animationDelay: '0s' }}>📚</div>
          <div className="floating-element" style={{ top: '20%', right: '10%', animationDelay: '2s' }}>✏️</div>
          <div className="floating-element" style={{ top: '40%', left: '8%', animationDelay: '4s' }}>🎓</div>
          <div className="floating-element" style={{ top: '60%', right: '5%', animationDelay: '6s' }}>📝</div>
          <div className="floating-element" style={{ top: '80%', left: '12%', animationDelay: '8s' }}>🍎</div>
          <div className="floating-element" style={{ top: '70%', right: '15%', animationDelay: '10s' }}>⭐</div>
        </div>

        {/* Header */}
        <header className="landing-header">
          <div className="header-inner">
            <Link href="/" className="logo">
              <span className="logo-icon">📚</span>
              <span className="logo-text">My Teachers Toolbox</span>
            </Link>
            <nav className="landing-nav">
              <a href="#features">Features</a>
              <a href="#emergency">Emergency Tools</a>
              <a href="#pricing">Pricing</a>
              <Link href="/login" className="nav-signin">Sign In</Link>
              <Link href="/signup" className="nav-cta">Start Free Trial</Link>
            </nav>
            <div className="mobile-header-actions">
              <Link href="/signup" className="mobile-nav-cta">Start Free Trial</Link>
            </div>
          </div>
        </header>

        {/* Hero — Bento Grid */}
        <div className="hero-bento">
          <div className="bento">

            {/* A: Headline only */}
            <div className="bento-cell cell-a">
              <div className="bento-eyebrow">
                <span className="bento-eyebrow-dot"></span>
                The all-in-one platform teachers actually need
              </div>
              <h1>
                Stop Drowning<br />
                In Teacher<br />
                Tasks.<br />
                <span className="highlight">Start Thriving.</span>
              </h1>
            </div>

            {/* B: Description + CTA */}
            <div className="cell-b">
              <div className="cell-b-left">
                <div className="cell-b-label">What you get</div>
                <p className="cell-b-desc">
                  AI-powered lesson plans in <strong>90 seconds</strong>. Emergency sub plans at 5am.
                  Behavior plans, parent emails, IEP tracking, team collaboration —
                  and <strong>50+ tools</strong> built for real classrooms.
                </p>
              </div>
              <div className="cell-b-right">
                <Link href="/signup" className="bento-cta-primary">✨ Start Free 14-Day Trial →</Link>
                <a href="#features" className="bento-cta-secondary">See All Features</a>
                <p className="bento-cta-note">No credit card required · Cancel anytime</p>
              </div>
            </div>

            {/* C: Lesson planner preview */}
            <div className="bento-cell cell-c">
              <div className="bento-cell-header">
                <span className="bento-cell-title">🧠 AI Week Planner</span>
                <span className="bento-badge bento-badge-green">✓ Week generated</span>
              </div>
              <div className="bento-lesson-list">
                <div className="bento-lesson-item">
                  <div className="bento-lesson-time">9:00am</div>
                  <div>
                    <div className="bento-lesson-subject">ELA</div>
                    <div className="bento-lesson-name">Narrative Writing: Hook Techniques</div>
                    <div className="bento-lesson-tags">
                      <span className="bento-ltag">CCSS.W.3.3</span>
                      <span className="bento-ltag">Differentiated</span>
                      <span className="bento-ltag">45 min</span>
                    </div>
                  </div>
                </div>
                <div className="bento-lesson-item r">
                  <div className="bento-lesson-time">10:30am</div>
                  <div>
                    <div className="bento-lesson-subject r">Math</div>
                    <div className="bento-lesson-name">Multiplication: Array Models</div>
                    <div className="bento-lesson-tags">
                      <span className="bento-ltag">CCSS.3.OA.A.1</span>
                      <span className="bento-ltag">Manipulatives</span>
                      <span className="bento-ltag">60 min</span>
                    </div>
                  </div>
                </div>
                <div className="bento-lesson-item g">
                  <div className="bento-lesson-time">1:00pm</div>
                  <div>
                    <div className="bento-lesson-subject g">Science</div>
                    <div className="bento-lesson-name">Life Cycles: Butterfly Stages</div>
                    <div className="bento-lesson-tags">
                      <span className="bento-ltag">NGSS.3-LS1-1</span>
                      <span className="bento-ltag">Lab Activity</span>
                      <span className="bento-ltag">50 min</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="bento-cell-footer">
                <div className="bento-footer-text">✨ <strong>Full week ready</strong> · PDF export available</div>
                <button className="bento-footer-btn">Export PDF →</button>
              </div>
            </div>

            {/* D: Emergency toolkit — light */}
            <div className="bento-cell cell-d">
              <div className="bento-cell-header">
                <span className="bento-cell-title">🚨 Emergency Toolkit</span>
                <span className="bento-badge bento-badge-red">10 categories</span>
              </div>
              <div className="bento-em-list">
                <div className="bento-em-item">
                  <div className="bento-em-icon r">📋</div>
                  <div className="bento-em-name">Sub Plans Generator</div>
                  <div className="bento-em-count">60s</div>
                </div>
                <div className="bento-em-item">
                  <div className="bento-em-icon r">🛡️</div>
                  <div className="bento-em-name">Safety &amp; Medical Logs</div>
                  <div className="bento-em-count">4 tools</div>
                </div>
                <div className="bento-em-item">
                  <div className="bento-em-icon b">💬</div>
                  <div className="bento-em-name">Crisis Communication</div>
                  <div className="bento-em-count">5 tools</div>
                </div>
                <div className="bento-em-item">
                  <div className="bento-em-icon g">🧘</div>
                  <div className="bento-em-name">SEL &amp; Calming Scripts</div>
                  <div className="bento-em-count">4 tools</div>
                </div>
                <div className="bento-em-item">
                  <div className="bento-em-icon p">🎯</div>
                  <div className="bento-em-name">Behavior Interventions</div>
                  <div className="bento-em-count">4 tools</div>
                </div>
              </div>
              <div className="bento-em-footer">⚡ Everything ready before you need it</div>
            </div>

            {/* E: Also included */}
            <div className="cell-e">
              <div>
                <div className="cell-e-label">Also included</div>
                <p className="cell-e-text">
                  <strong>50+ tools</strong> covering every situation — from Sunday night planning to Friday afternoon IEPs.
                </p>
                <div className="bento-tool-pills">
                  <span className="bento-tool-pill">👥 Student Teams</span>
                  <span className="bento-tool-pill">📧 Parent Emails</span>
                  <span className="bento-tool-pill">📊 Standards Search</span>
                  <span className="bento-tool-pill">🎯 Daily Runsheet</span>
                  <span className="bento-tool-pill">📝 Report Cards</span>
                  <span className="bento-tool-pill">📅 IEP Tracker</span>
                  <span className="bento-tool-pill">🏫 Seating Charts</span>
                  <span className="bento-tool-pill">+ 43 more</span>
                </div>
              </div>
              <a href="#features" className="cell-e-btn">See All 50+ Tools →</a>
            </div>

          </div>
        </div>

        {/* Features Section */}
        <section id="features" className="landing-section features">
          <div className="section-inner">
            <div className="section-header" style={{ textAlign: 'center' }}>
              <div className="tool-count-badge">🧰 <span>50+</span> tools built for teachers</div>
              <span className="section-label">Everything You Need</span>
              <h2 className="section-title">One Toolbox. Every Situation.</h2>
              <p className="section-subtitle" style={{ margin: '1rem auto 0' }}>
                From your Sunday night planning session to your 5am emergency — every tool a teacher needs, all in one place.
              </p>
            </div>
            <div className="features-grid">
              <div className="feature-card">
                <div className="feature-icon">🧠</div>
                <h3>AI Lesson Planner</h3>
                <p>Complete standards-aligned week plans in 90 seconds. Full differentiation, materials lists, and classroom management tips built in.</p>
                <div className="feature-tools">
                  <div className="feature-tool-item">AI Week Planner</div>
                  <div className="feature-tool-item">Single Lesson Generator</div>
                  <div className="feature-tool-item">Differentiation Builder</div>
                  <div className="feature-tool-item">Materials List Generator</div>
                  <div className="feature-tool-item">Unit Planner</div>
                  <div className="feature-tool-more">+ PDF Export, Standards Alignment</div>
                </div>
                <div className="feature-tags">
                  <span className="feature-tag">All Grade Levels</span>
                  <span className="feature-tag">All Subjects</span>
                </div>
              </div>

              <div className="feature-card purple">
                <div className="feature-icon">🚨</div>
                <h3>Emergency Toolkit</h3>
                <p>10 full categories of crisis solutions. Whatever goes wrong at 5am — sub plans, behavior incidents, safety logs — covered instantly.</p>
                <div className="feature-tools">
                  <div className="feature-tool-item">Sub Plan Generator</div>
                  <div className="feature-tool-item">Behavior Intervention Plans</div>
                  <div className="feature-tool-item">Incident Report Builder</div>
                  <div className="feature-tool-item">Medical Alert Log</div>
                  <div className="feature-tool-item">SEL Crisis Scripts</div>
                  <div className="feature-tool-more">+ 5 more emergency categories</div>
                </div>
                <div className="feature-tags">
                  <span className="feature-tag">Ready in 60 Seconds</span>
                  <span className="feature-tag">10 Categories</span>
                </div>
              </div>

              <div className="feature-card green">
                <div className="feature-icon">👥</div>
                <h3>Student Support Teams</h3>
                <p>Coordinate across specialists, counselors, and grade teams. Every student&apos;s plan, progress, and notes in one shared space.</p>
                <div className="feature-tools">
                  <div className="feature-tool-item">IEP Goal Tracker</div>
                  <div className="feature-tool-item">Student Profile Builder</div>
                  <div className="feature-tool-item">Specialist Collaboration</div>
                  <div className="feature-tool-item">Progress Monitoring</div>
                  <div className="feature-tool-item">Accommodation Manager</div>
                  <div className="feature-tool-more">+ Conference Prep, Notes Log</div>
                </div>
                <div className="feature-tags">
                  <span className="feature-tag">Grade Team Sharing</span>
                  <span className="feature-tag">IEP Aligned</span>
                </div>
              </div>

              <div className="feature-card violet">
                <div className="feature-icon">📧</div>
                <h3>Communication Hub</h3>
                <p>Professional parent-facing communication in seconds. Newsletters, conference emails, behavior updates, and translation built in.</p>
                <div className="feature-tools">
                  <div className="feature-tool-item">Parent Email Templates</div>
                  <div className="feature-tool-item">Newsletter Builder</div>
                  <div className="feature-tool-item">Conference Prep Tool</div>
                  <div className="feature-tool-item">Behavior Update Letters</div>
                  <div className="feature-tool-item">Multi-Language Translation</div>
                  <div className="feature-tool-more">+ Mass Messaging, Archive</div>
                </div>
                <div className="feature-tags">
                  <span className="feature-tag">20+ Languages</span>
                  <span className="feature-tag">PDF Ready</span>
                </div>
              </div>

              <div className="feature-card">
                <div className="feature-icon">📊</div>
                <h3>Standards &amp; Assessment</h3>
                <p>Search every state standard instantly and track curriculum coverage all year. Know exactly what you&apos;ve taught and what&apos;s still ahead.</p>
                <div className="feature-tools">
                  <div className="feature-tool-item">Standards Search Engine</div>
                  <div className="feature-tool-item">Curriculum Coverage Tracker</div>
                  <div className="feature-tool-item">Assessment Builder</div>
                  <div className="feature-tool-item">Rubric Generator</div>
                  <div className="feature-tool-item">Data Snapshot Reports</div>
                  <div className="feature-tool-more">+ CCSS, NGSS, All 50 States</div>
                </div>
                <div className="feature-tags">
                  <span className="feature-tag">All 50 States</span>
                  <span className="feature-tag">CCSS + NGSS</span>
                </div>
              </div>

              <div className="feature-card green">
                <div className="feature-icon">🎯</div>
                <h3>Classroom Management</h3>
                <p>Run your day with precision. Automated daily schedules, period timers, task management, and behavior tracking all in one view.</p>
                <div className="feature-tools">
                  <div className="feature-tool-item">Daily Runsheet</div>
                  <div className="feature-tool-item">Period &amp; Activity Timers</div>
                  <div className="feature-tool-item">Behavior Tracker</div>
                  <div className="feature-tool-item">Seating Chart Builder</div>
                  <div className="feature-tool-item">Substitute Instructions</div>
                  <div className="feature-tool-more">+ Reward System, Task Manager</div>
                </div>
                <div className="feature-tags">
                  <span className="feature-tag">Daily View</span>
                  <span className="feature-tag">Auto-Schedules</span>
                </div>
              </div>
            </div>

            <div className="more-tools-strip">
              <div className="more-tools-header">
                <h4>Also included in your toolbox</h4>
                <span className="more-tools-count">30+ additional tools</span>
              </div>
              <div className="more-tools-grid">
                <span className="more-tool-pill"><span className="pill-dot"></span>Tech Tutorials Library</span>
                <span className="more-tool-pill"><span className="pill-dot"></span>AI Activity Generator</span>
                <span className="more-tool-pill"><span className="pill-dot"></span>Downloadable Worksheets</span>
                <span className="more-tool-pill"><span className="pill-dot"></span>Reading Level Analyzer</span>
                <span className="more-tool-pill"><span className="pill-dot"></span>Report Card Comments</span>
                <span className="more-tool-pill"><span className="pill-dot"></span>Indoor Recess Activities</span>
                <span className="more-tool-pill"><span className="pill-dot"></span>Field Trip Planner</span>
                <span className="more-tool-pill"><span className="pill-dot"></span>Supply List Generator</span>
                <span className="more-tool-pill"><span className="pill-dot"></span>Classroom Setup Guide</span>
                <span className="more-tool-pill"><span className="pill-dot"></span>Brain Break Library</span>
                <span className="more-tool-pill"><span className="pill-dot"></span>Parent Volunteer Manager</span>
                <span className="more-tool-pill"><span className="pill-dot"></span>Grade Level Benchmark Tracker</span>
                <span className="more-tool-pill"><span className="pill-dot"></span>Student Interest Surveys</span>
                <span className="more-tool-pill"><span className="pill-dot"></span>Back to School Planner</span>
                <span className="more-tool-pill"><span className="pill-dot"></span>End of Year Checklist</span>
                <span className="more-tool-pill"><span className="pill-dot"></span>Professional Development Log</span>
                <span className="more-tool-pill"><span className="pill-dot"></span>Homework Policy Builder</span>
                <span className="more-tool-pill"><span className="pill-dot"></span>Classroom Rules Generator</span>
                <span className="more-tool-pill"><span className="pill-dot"></span>And many more →</span>
              </div>
            </div>
          </div>
        </section>

        {/* Emergency Section */}
        <section id="emergency" className="landing-section emergency">
          <div className="section-inner">
            <div className="emergency-top">
              <span className="section-label">When Things Go Wrong</span>
              <h2>10 Emergency Categories.<br /><span>Every Crisis Covered.</span></h2>
              <p>
                Not just sub plans. A complete crisis management system for every teacher emergency —
                from the 5am sick call to the parent confrontation to the student in distress.
              </p>
            </div>

            <div className="emergency-categories-grid">
              <div className="emergency-cat-card danger">
                <span className="cat-icon">📋</span>
                <div className="cat-name">Sub Readiness</div>
                <div className="cat-tools">
                  <span className="cat-tool">Full Sub Plan Generator</span>
                  <span className="cat-tool">Class Snapshot</span>
                  <span className="cat-tool">Day at a Glance</span>
                  <span className="cat-tool">Emergency Lessons</span>
                </div>
              </div>

              <div className="emergency-cat-card danger">
                <span className="cat-icon">🛡️</span>
                <div className="cat-name">Safety &amp; Medical</div>
                <div className="cat-tools">
                  <span className="cat-tool">Medical Alert Log</span>
                  <span className="cat-tool">Allergy Reference Sheet</span>
                  <span className="cat-tool">Incident Report Builder</span>
                  <span className="cat-tool">Emergency Contacts</span>
                </div>
              </div>

              <div className="emergency-cat-card">
                <span className="cat-icon">💬</span>
                <div className="cat-name">Communication</div>
                <div className="cat-tools">
                  <span className="cat-tool">Urgent Parent Emails</span>
                  <span className="cat-tool">Admin Escalation Scripts</span>
                  <span className="cat-tool">Behavior Update Letters</span>
                  <span className="cat-tool">Crisis Communication</span>
                </div>
              </div>

              <div className="emergency-cat-card">
                <span className="cat-icon">📊</span>
                <div className="cat-name">Assessment</div>
                <div className="cat-tools">
                  <span className="cat-tool">Emergency Assessment</span>
                  <span className="cat-tool">Make-Up Work Tracker</span>
                  <span className="cat-tool">Quick Rubrics</span>
                  <span className="cat-tool">Progress Check-ins</span>
                </div>
              </div>

              <div className="emergency-cat-card ec-green">
                <span className="cat-icon">🧘</span>
                <div className="cat-name">SEL &amp; Calming</div>
                <div className="cat-tools">
                  <span className="cat-tool">De-escalation Scripts</span>
                  <span className="cat-tool">Breathing Activities</span>
                  <span className="cat-tool">Calm Corner Plans</span>
                  <span className="cat-tool">Crisis Intervention</span>
                </div>
              </div>

              <div className="emergency-cat-card danger">
                <span className="cat-icon">🎯</span>
                <div className="cat-name">Behavior Management</div>
                <div className="cat-tools">
                  <span className="cat-tool">Behavior Intervention Plans</span>
                  <span className="cat-tool">Incident Documentation</span>
                  <span className="cat-tool">Parent Conference Prep</span>
                  <span className="cat-tool">Consequence Tracker</span>
                </div>
              </div>

              <div className="emergency-cat-card">
                <span className="cat-icon">📅</span>
                <div className="cat-name">Planning &amp; Pacing</div>
                <div className="cat-tools">
                  <span className="cat-tool">Last Minute Lesson Plans</span>
                  <span className="cat-tool">Coverage Day Plans</span>
                  <span className="cat-tool">Pacing Adjustment Tool</span>
                  <span className="cat-tool">Assembly Day Backup</span>
                </div>
              </div>

              <div className="emergency-cat-card ec-green">
                <span className="cat-icon">🏠</span>
                <div className="cat-name">Classroom Logistics</div>
                <div className="cat-tools">
                  <span className="cat-tool">Seating Chart Backup</span>
                  <span className="cat-tool">Routine Reference Card</span>
                  <span className="cat-tool">Supply Request Form</span>
                  <span className="cat-tool">Tech Failure Backup Plans</span>
                </div>
              </div>

              <div className="emergency-cat-card ec-purple">
                <span className="cat-icon">📝</span>
                <div className="cat-name">Documentation</div>
                <div className="cat-tools">
                  <span className="cat-tool">Meeting Notes Templates</span>
                  <span className="cat-tool">Observation Log</span>
                  <span className="cat-tool">Referral Forms</span>
                  <span className="cat-tool">Compliance Checklists</span>
                </div>
              </div>

              <div className="emergency-cat-card ec-purple">
                <span className="cat-icon">🤝</span>
                <div className="cat-name">Admin &amp; Legal</div>
                <div className="cat-tools">
                  <span className="cat-tool">Mandatory Report Guidance</span>
                  <span className="cat-tool">IEP Emergency Notes</span>
                  <span className="cat-tool">504 Quick Reference</span>
                  <span className="cat-tool">Chain of Command Guide</span>
                </div>
              </div>
            </div>

            <div className="emergency-cta-strip">
              <div className="emergency-cta-left">
                <h3>Everything ready before you need it.</h3>
                <p>Set it up once. Use it when it matters most.</p>
              </div>
              <div className="emergency-cta-stats">
                <div className="emergency-stat">
                  <div className="emergency-stat-value">10</div>
                  <div className="emergency-stat-label">Categories</div>
                </div>
                <div className="emergency-stat">
                  <div className="emergency-stat-value">60s</div>
                  <div className="emergency-stat-label">Avg. Response</div>
                </div>
                <div className="emergency-stat">
                  <div className="emergency-stat-value">5am</div>
                  <div className="emergency-stat-label">Ready When You Are</div>
                </div>
              </div>
              <a href="/signup" className="btn-emergency">🚨 Set Up Emergency Toolkit →</a>
            </div>
          </div>
        </section>

        {/* Proof Section — Built By Teachers (moved here from top) */}
        <section className="landing-section proof-section">
          <div className="section-inner">
            <div className="proof-top">
              <div>
                <span className="section-label">Real Teacher Situations</span>
                <h2 className="section-title">Built By Teachers<br /><span style={{ background: 'var(--gradient-1)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>Who Get It.</span></h2>
                <div className="proof-callout">
                  <p>Teachers report spending 15+ hours every weekend planning. We built this to give you your Sundays back.</p>
                </div>
                <p style={{ fontSize: '1rem', color: 'var(--text-secondary)', lineHeight: 1.8, marginTop: '1.25rem' }}>
                  We&apos;ve been there. The Sunday panic. The 5am sick text. The surprise IEP. Every tool here was built because a real teacher needed it at the worst possible moment.
                </p>
              </div>
              <div>
                <p className="proof-right-text">
                  You shouldn&apos;t have to eat lunch standing up making copies. You shouldn&apos;t spend every Sunday planning. You shouldn&apos;t panic at 5am. <strong>That&apos;s why we built this.</strong>
                </p>
              </div>
            </div>

            <div className="scenario-grid">
              <div className="scenario-card">
                <div className="scenario-card-top">
                  <div className="scenario-time">Sunday · 10pm</div>
                  <span className="scenario-emoji">🌙</span>
                  <div className="scenario-situation">Week starts in 9 hours. Nothing is planned.</div>
                </div>
                <div className="scenario-card-bottom">
                  <div className="scenario-row bad"><span className="scenario-row-icon">✗</span> 3 hours of stress-planning before bed</div>
                  <div className="scenario-row good"><span className="scenario-row-icon">✓</span> Full week done in 90 seconds. Go to sleep.</div>
                </div>
              </div>
              <div className="scenario-card">
                <div className="scenario-card-top">
                  <div className="scenario-time">Monday · 5am</div>
                  <span className="scenario-emoji">😰</span>
                  <div className="scenario-situation">You&apos;re sick. Sub needs everything. Right now.</div>
                </div>
                <div className="scenario-card-bottom">
                  <div className="scenario-row bad"><span className="scenario-row-icon">✗</span> Scramble, call a friend, send incomplete notes</div>
                  <div className="scenario-row good"><span className="scenario-row-icon">✓</span> Complete sub plans ready in 60 seconds</div>
                </div>
              </div>
              <div className="scenario-card">
                <div className="scenario-card-top">
                  <div className="scenario-time">Wednesday · 3pm</div>
                  <span className="scenario-emoji">📱</span>
                  <div className="scenario-situation">Parent wants a conference about Tyler. Today.</div>
                </div>
                <div className="scenario-card-bottom">
                  <div className="scenario-row bad"><span className="scenario-row-icon">✗</span> Dig through notes, wing it, hope for the best</div>
                  <div className="scenario-row good"><span className="scenario-row-icon">✓</span> Conference prep generated instantly</div>
                </div>
              </div>
              <div className="scenario-card">
                <div className="scenario-card-top">
                  <div className="scenario-time">Friday · 4pm</div>
                  <span className="scenario-emoji">📋</span>
                  <div className="scenario-situation">IEP meeting Monday. Docs scattered everywhere.</div>
                </div>
                <div className="scenario-card-bottom">
                  <div className="scenario-row bad"><span className="scenario-row-icon">✗</span> Spend the entire weekend on paperwork</div>
                  <div className="scenario-row good"><span className="scenario-row-icon">✓</span> All docs organized and ready to go</div>
                </div>
              </div>
            </div>

            <div className="proof-stats-strip">
              <div className="proof-stat-item ps1">
                <div className="proof-stat-num blue">90s</div>
                <div className="proof-stat-title">Lesson Plans</div>
                <div className="proof-stat-sub">Full week · Standards aligned · Differentiated</div>
              </div>
              <div className="proof-stat-item ps2">
                <div className="proof-stat-num green">5–10h</div>
                <div className="proof-stat-title">Hours Saved Per Week</div>
                <div className="proof-stat-sub">That&apos;s your Sunday back, every week</div>
              </div>
              <div className="proof-stat-item ps3">
                <div className="proof-stat-num red">60s</div>
                <div className="proof-stat-title">Emergency Sub Plans</div>
                <div className="proof-stat-sub">Complete, classroom-ready, any time</div>
              </div>
              <div className="proof-stat-item ps4">
                <div className="proof-stat-num blue">50+</div>
                <div className="proof-stat-title">Tools Included</div>
                <div className="proof-stat-sub">Everything you need, nothing you don&apos;t</div>
              </div>
            </div>
          </div>
        </section>

        {/* Pricing Section */}
        <section id="pricing" className="landing-section pricing">
          <div className="section-inner">
            <div className="section-header" style={{ textAlign: 'center' }}>
              <span className="section-label">Simple Pricing</span>
              <h2 className="section-title">Invest in Your Sanity.</h2>
              <p className="section-subtitle" style={{ margin: '1rem auto 0' }}>
                Try everything free for 14 days. No credit card required. Then pick your plan.
              </p>
            </div>
            <div className="pricing-grid">
              <div className="pricing-card">
                <h3>Essential</h3>
                <p className="tagline">Everything to save hours every week</p>
                <div className="pricing-price">
                  <span className="amount">$19.99</span>
                  <span className="period">/month</span>
                </div>
                <p className="pricing-trial">✓ 14-day free trial included</p>
                <ul className="pricing-features">
                  <li>Up to <strong>20 AI lesson plans</strong>/month</li>
                  <li>Full Emergency Toolkit access</li>
                  <li>Standards search & alignment</li>
                  <li>Newsletter & email builder</li>
                  <li>PDF exports</li>
                  <li>Tech tutorials library</li>
                </ul>
                <Link href="/signup" className="btn btn-secondary" style={{ width: '100%', justifyContent: 'center' }}>
                  Start Free Trial
                </Link>
              </div>

              <div className="pricing-card featured">
                <div className="pricing-badge">Best Value</div>
                <h3>Professional</h3>
                <p className="tagline">Unlimited power for serious teachers</p>
                <div className="pricing-price">
                  <span className="amount">$29.99</span>
                  <span className="period">/month</span>
                </div>
                <p className="pricing-trial">✓ 14-day free trial included</p>
                <ul className="pricing-features">
                  <li><strong>Unlimited</strong> AI lesson plans</li>
                  <li>Everything in Essential, plus:</li>
                  <li>Student team collaboration</li>
                  <li>Grade team resource sharing</li>
                  <li>Downloadable materials generation</li>
                  <li>AI activity library</li>
                  <li>Conference prep tools</li>
                  <li>Priority support</li>
                </ul>
                <Link href="/signup" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
                  Start Free Trial
                  <span className="btn-arrow">→</span>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section id="cta" className="landing-section cta-section">
          <div className="section-inner">
            <div className="cta-card">
              <div className="cta-content">
                <h2>Get Your Sundays Back.</h2>
                <p>
                  Join teachers who stopped drowning and started thriving. 
                  14 days free. Cancel anytime. No credit card required.
                </p>
                <Link href="/signup" className="btn">
                  <span className="btn-icon">✨</span>
                  Start Your Free Trial
                  <span className="btn-arrow">→</span>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="landing-footer">
          <div className="section-inner">
            <div className="footer-grid">
              <div className="footer-brand">
                <Link href="/" className="logo">
                  <span className="logo-icon">📚</span>
                  <span className="logo-text">My Teachers Toolbox</span>
                </Link>
                <p>
                  The all-in-one platform helping teachers save time, reduce stress, 
                  and get their lives back.
                </p>
              </div>

              <div className="footer-col">
                <h4>Product</h4>
                <ul className="footer-links">
                  <li><a href="#features">Features</a></li>
                  <li><a href="#pricing">Pricing</a></li>
                  <li><a href="#emergency">Emergency Tools</a></li>
                </ul>
              </div>

              <div className="footer-col">
                <h4>Legal</h4>
                <ul className="footer-links">
                  <li><Link href="/terms">Terms of Service</Link></li>
                  <li><Link href="/privacy">Privacy Policy</Link></li>
                  <li><Link href="/refund">Refund Policy</Link></li>
                </ul>
              </div>

              <div className="footer-col">
                <h4>Support</h4>
                <ul className="footer-links">
                  <li><Link href="/faq">FAQ</Link></li>
                  <li><Link href="/contact">Contact Us</Link></li>
                  <li><a href="mailto:support@myteacherstoolbox.com">Email Support</a></li>
                </ul>
              </div>
            </div>

            <div className="footer-bottom">
              <p>© 2025 My Teachers Toolbox. All rights reserved.</p>
              <p>Made with ❤️ for teachers everywhere</p>
            </div>
          </div>
        </footer>
      </div>
    </>
  )
}
