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
        const hoverElements = document.querySelectorAll('a, button, .feature-card, .pain-point, .emergency-category, .pricing-card, .testimonial-card')
        hoverElements.forEach(el => {
          el.addEventListener('mouseenter', () => cursor.classList.add('hover'))
          el.addEventListener('mouseleave', () => cursor.classList.remove('hover'))
        })
      }

      // Preloader Animation
      const preloader = document.querySelector('.preloader')
      const preloaderText = document.querySelectorAll('.preloader-text span')
      const preloaderCounter = document.querySelector('.preloader-counter')
      const preloaderIcon = document.querySelector('.preloader-icon')

      if (preloader && preloaderText && preloaderCounter && preloaderIcon) {
        const preloaderTl = gsap.timeline()

        // Animate icon
        preloaderTl.from(preloaderIcon, {
          scale: 0,
          rotation: -180,
          duration: 0.8,
          ease: 'back.out(1.7)'
        }, 0)

        // Animate counter
        let counter = { value: 0 }
        preloaderTl.to(counter, {
          value: 100,
          duration: 2,
          ease: 'power2.inOut',
          onUpdate: () => {
            if (preloaderCounter) {
              preloaderCounter.textContent = Math.round(counter.value) + '%'
            }
          }
        }, 0)

        // Animate letters
        preloaderTl.from(preloaderText, {
          y: 100,
          opacity: 0,
          rotateX: -90,
          stagger: 0.03,
          duration: 0.6,
          ease: 'power3.out'
        }, 0.3)

        // Hide preloader
        preloaderTl.to(preloader, {
          yPercent: -100,
          duration: 1,
          ease: 'power4.inOut',
          delay: 0.3
        })

        // Hero animations after preloader
        preloaderTl.from('.hero-badge', {
          y: 30,
          opacity: 0,
          duration: 0.8,
          ease: 'power3.out'
        }, '-=0.3')

        preloaderTl.from('.hero h1 .line-inner', {
          y: 120,
          opacity: 0,
          rotateX: -40,
          stagger: 0.12,
          duration: 1,
          ease: 'power3.out'
        }, '-=0.6')

        preloaderTl.from('.hero-description', {
          y: 30,
          opacity: 0,
          duration: 0.8,
          ease: 'power3.out'
        }, '-=0.4')

        preloaderTl.from('.hero-cta', {
          y: 30,
          opacity: 0,
          duration: 0.8,
          ease: 'power3.out'
        }, '-=0.4')

        preloaderTl.from('.hero-stat', {
          y: 30,
          opacity: 0,
          stagger: 0.1,
          duration: 0.6,
          ease: 'power3.out'
        }, '-=0.3')

        preloaderTl.from('.hero-scroll', {
          y: 30,
          opacity: 0,
          duration: 0.8,
          ease: 'power3.out'
        }, '-=0.2')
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

      // Testimonials animation
      gsap.utils.toArray('.testimonial-card').forEach((card: any, i: number) => {
        gsap.from(card, {
          scrollTrigger: {
            trigger: card,
            start: 'top 85%',
          },
          y: 60,
          opacity: 0,
          duration: 0.8,
          delay: i * 0.1,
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
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Outfit:wght@400;500;600;700;800;900&family=Space+Grotesk:wght@400;500;600;700&display=swap');

        :root {
            --bg-light: #fef7f0;
            --bg-lighter: #fff9f5;
            --bg-card: rgba(255, 255, 255, 0.7);
            --bg-card-hover: rgba(255, 255, 255, 0.9);
            
            --primary: #f97316;
            --primary-bright: #fb923c;
            --secondary: #ec4899;
            --tertiary: #a855f7;
            --accent-glow: rgba(249, 115, 22, 0.2);
            
            --text-primary: #1e293b;
            --text-secondary: #475569;
            --text-muted: #94a3b8;
            
            --border: rgba(0, 0, 0, 0.08);
            --border-hover: rgba(0, 0, 0, 0.15);
            
            --gradient-1: linear-gradient(135deg, #f97316 0%, #ec4899 100%);
            --gradient-2: linear-gradient(135deg, #ec4899 0%, #a855f7 100%);
            --gradient-3: linear-gradient(135deg, #f97316 0%, #ec4899 50%, #a855f7 100%);
            --gradient-hero: linear-gradient(135deg, #fed7aa 0%, #fecdd3 50%, #e9d5ff 100%);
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
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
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

        /* Preloader */
        .preloader {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: var(--gradient-hero);
            z-index: 10000;
            display: flex;
            align-items: center;
            justify-content: center;
            flex-direction: column;
        }

        .preloader-icon {
            font-size: 5rem;
            margin-bottom: 1rem;
        }

        .preloader-text {
            font-family: 'Outfit', sans-serif;
            font-size: clamp(1.5rem, 5vw, 3rem);
            font-weight: 800;
            letter-spacing: -0.02em;
            overflow: hidden;
            background: var(--gradient-1);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
        }

        .preloader-text span {
            display: inline-block;
        }

        .preloader-counter {
            font-family: 'Space Grotesk', monospace;
            font-size: 1.25rem;
            color: var(--primary);
            margin-top: 1.5rem;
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
            font-family: 'Outfit', sans-serif;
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
            box-shadow: 0 10px 30px -10px rgba(249, 115, 22, 0.5);
        }

        /* Hero */
        .hero {
            min-height: 100vh;
            display: flex;
            align-items: center;
            position: relative;
            overflow: hidden;
            background: var(--gradient-hero);
        }

        .hero-bg {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            z-index: 0;
        }

        .hero-bg-gradient {
            position: absolute;
            top: -30%;
            right: -20%;
            width: 80%;
            height: 150%;
            background: radial-gradient(ellipse at center, rgba(249, 115, 22, 0.2) 0%, transparent 60%);
            opacity: 0.8;
        }

        .hero-bg-gradient-2 {
            position: absolute;
            bottom: -30%;
            left: -20%;
            width: 80%;
            height: 150%;
            background: radial-gradient(ellipse at center, rgba(168, 85, 247, 0.15) 0%, transparent 60%);
            opacity: 0.8;
        }

        .hero-bg-grid {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background-image: 
                linear-gradient(rgba(0,0,0,0.03) 1px, transparent 1px),
                linear-gradient(90deg, rgba(0,0,0,0.03) 1px, transparent 1px);
            background-size: 60px 60px;
            mask-image: radial-gradient(ellipse at center, black 0%, transparent 70%);
            -webkit-mask-image: radial-gradient(ellipse at center, black 0%, transparent 70%);
        }

        .hero-content {
            max-width: 1400px;
            margin: 0 auto;
            padding: 0 3rem;
            position: relative;
            z-index: 1;
        }

        .hero-badge {
            display: inline-flex;
            align-items: center;
            gap: 0.75rem;
            background: rgba(255, 255, 255, 0.8);
            backdrop-filter: blur(10px);
            padding: 0.6rem 1.25rem;
            border-radius: 100px;
            font-size: 0.9rem;
            color: var(--text-secondary);
            margin-bottom: 2rem;
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
        }

        .hero-badge-icon {
            font-size: 1.25rem;
        }

        .hero h1 {
            font-family: 'Outfit', sans-serif;
            font-size: clamp(3rem, 9vw, 7rem);
            font-weight: 800;
            line-height: 1;
            letter-spacing: -0.03em;
            margin-bottom: 1.5rem;
            color: var(--text-primary);
        }

        .hero h1 .line {
            display: block;
            overflow: hidden;
        }

        .hero h1 .line-inner {
            display: block;
        }

        .hero h1 .highlight {
            background: var(--gradient-1);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
        }

        .hero-description {
            font-size: 1.35rem;
            color: var(--text-secondary);
            max-width: 700px;
            line-height: 1.7;
            margin-bottom: 2.5rem;
        }

        .hero-description strong {
            color: var(--text-primary);
            font-weight: 600;
        }

        .hero-cta {
            display: flex;
            gap: 1.25rem;
            align-items: center;
            flex-wrap: wrap;
        }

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
            cursor: none;
        }

        .btn-primary {
            background: var(--gradient-1);
            color: white;
            box-shadow: 0 10px 40px -10px rgba(249, 115, 22, 0.5);
        }

        .btn-primary:hover {
            transform: translateY(-3px);
            box-shadow: 0 20px 50px -10px rgba(249, 115, 22, 0.6);
        }

        .btn-secondary {
            background: white;
            color: var(--text-primary);
            border: 2px solid var(--border);
        }

        .btn-secondary:hover {
            border-color: var(--primary);
            background: rgba(249, 115, 22, 0.05);
        }

        .btn-icon {
            font-size: 1.25rem;
        }

        .btn-arrow {
            transition: transform 0.3s ease;
        }

        .btn:hover .btn-arrow {
            transform: translateX(4px);
        }

        .hero-stats {
            display: flex;
            gap: 3rem;
            margin-top: 4rem;
            padding-top: 3rem;
            border-top: 1px solid rgba(0, 0, 0, 0.08);
        }

        .hero-stat {
            text-align: center;
        }

        .hero-stat-value {
            font-family: 'Outfit', sans-serif;
            font-size: 2.5rem;
            font-weight: 800;
            background: var(--gradient-1);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
        }

        .hero-stat-label {
            font-size: 0.9rem;
            color: var(--text-muted);
            margin-top: 0.25rem;
        }

        .hero-scroll {
            position: absolute;
            bottom: 2rem;
            left: 50%;
            transform: translateX(-50%);
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 0.5rem;
            color: var(--text-muted);
            font-size: 0.75rem;
            letter-spacing: 2px;
            text-transform: uppercase;
        }

        .hero-scroll-line {
            width: 1px;
            height: 50px;
            background: linear-gradient(to bottom, var(--primary), transparent);
            animation: scrollLine 2s infinite;
        }

        @keyframes scrollLine {
            0% { transform: scaleY(0); transform-origin: top; }
            50% { transform: scaleY(1); transform-origin: top; }
            50.1% { transform: scaleY(1); transform-origin: bottom; }
            100% { transform: scaleY(0); transform-origin: bottom; }
        }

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
            font-family: 'Space Grotesk', monospace;
            font-size: 0.85rem;
            background: var(--gradient-1);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
            letter-spacing: 3px;
            text-transform: uppercase;
            margin-bottom: 1rem;
            font-weight: 600;
        }

        .section-title {
            font-family: 'Outfit', sans-serif;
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
            font-family: 'Outfit', sans-serif;
            font-size: clamp(2.5rem, 5vw, 3.5rem);
            font-weight: 700;
            line-height: 1.15;
            margin-bottom: 1.5rem;
        }

        .problem-content h2 span {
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
            background: linear-gradient(135deg, #fff7ed 0%, #fdf2f8 100%);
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
            background: linear-gradient(135deg, #fff7ed 0%, #fdf2f8 100%);
            border-radius: 16px;
            padding: 1.5rem;
            transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
            border: 1px solid transparent;
        }

        .pain-point:hover {
            transform: translateY(-4px);
            border-color: var(--primary);
            box-shadow: 0 20px 40px rgba(249, 115, 22, 0.1);
        }

        .pain-point-icon {
            font-size: 2rem;
            margin-bottom: 0.75rem;
        }

        .pain-point h4 {
            font-family: 'Outfit', sans-serif;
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
            box-shadow: 0 30px 60px rgba(249, 115, 22, 0.15);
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
            font-family: 'Outfit', sans-serif;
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
            background: linear-gradient(135deg, #fff7ed 0%, #fdf2f8 100%);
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
            background: radial-gradient(ellipse at center, rgba(236, 72, 153, 0.1) 0%, transparent 60%);
        }

        .emergency-grid {
            display: grid;
            grid-template-columns: 1fr 1.2fr;
            gap: 4rem;
            align-items: center;
        }

        .emergency-content h2 {
            font-family: 'Outfit', sans-serif;
            font-size: clamp(2.5rem, 5vw, 3.5rem);
            font-weight: 700;
            margin-bottom: 1.5rem;
        }

        .emergency-content h2 span {
            background: var(--gradient-2);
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
            background: linear-gradient(135deg, #fdf2f8 0%, #fae8ff 100%);
            border-radius: 12px;
            padding: 1rem 1.25rem;
            display: flex;
            align-items: center;
            gap: 0.75rem;
            transition: all 0.3s ease;
            border: 1px solid transparent;
        }

        .emergency-category:hover {
            border-color: var(--secondary);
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
            box-shadow: 0 30px 60px rgba(236, 72, 153, 0.1);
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
            font-family: 'Outfit', sans-serif;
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
            background: linear-gradient(135deg, #fdf2f8 0%, #fae8ff 100%);
            padding: 0.5rem 1rem;
            border-radius: 100px;
            font-size: 0.8rem;
            font-weight: 500;
            color: var(--secondary);
        }

        /* Marquee */
        .marquee-section {
            padding: 3rem 0;
            background: var(--gradient-1);
            overflow: hidden;
        }

        .marquee {
            display: flex;
            gap: 4rem;
            animation: marquee 40s linear infinite;
        }

        .marquee-item {
            font-family: 'Outfit', sans-serif;
            font-size: 1.5rem;
            font-weight: 700;
            color: white;
            white-space: nowrap;
            display: flex;
            align-items: center;
            gap: 4rem;
            opacity: 0.9;
        }

        .marquee-item span {
            opacity: 0.5;
        }

        @keyframes marquee {
            0% { transform: translateX(0); }
            100% { transform: translateX(-50%); }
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
            background: linear-gradient(135deg, #fff7ed 0%, white 100%);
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
            font-family: 'Outfit', sans-serif;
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
            font-family: 'Outfit', sans-serif;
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

        /* Testimonials */
        .testimonials {
            background: white;
        }

        .testimonials-grid {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 2rem;
        }

        .testimonial-card {
            background: linear-gradient(135deg, #fff7ed 0%, #fdf2f8 100%);
            border-radius: 24px;
            padding: 2.5rem;
            transition: all 0.4s ease;
        }

        .testimonial-card:hover {
            transform: translateY(-4px);
            box-shadow: 0 20px 40px rgba(249, 115, 22, 0.1);
        }

        .testimonial-stars {
            color: #fbbf24;
            font-size: 1.25rem;
            margin-bottom: 1rem;
        }

        .testimonial-text {
            color: var(--text-secondary);
            font-size: 1.05rem;
            line-height: 1.7;
            margin-bottom: 1.5rem;
            font-style: italic;
        }

        .testimonial-author {
            display: flex;
            align-items: center;
            gap: 1rem;
        }

        .testimonial-avatar {
            width: 48px;
            height: 48px;
            background: var(--gradient-1);
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 1.25rem;
        }

        .testimonial-info h4 {
            font-family: 'Outfit', sans-serif;
            font-weight: 600;
            font-size: 1rem;
        }

        .testimonial-info p {
            color: var(--text-muted);
            font-size: 0.85rem;
            margin: 0;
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
            font-family: 'Outfit', sans-serif;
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
            font-family: 'Outfit', sans-serif;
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

        /* Responsive */
        @media (max-width: 1024px) {
            .features-grid {
                grid-template-columns: repeat(2, 1fr);
            }
            
            .problem-grid,
            .emergency-grid {
                grid-template-columns: 1fr;
                gap: 3rem;
            }
            
            .testimonials-grid {
                grid-template-columns: 1fr;
            }
            
            .footer-grid {
                grid-template-columns: repeat(2, 1fr);
            }
        }

        @media (max-width: 768px) {
            .cursor, .cursor-dot {
                display: none;
            }
            
            .landing-page {
                cursor: auto;
            }
            
            .header-inner {
                padding: 0 1.5rem;
            }
            
            .landing-nav {
                display: none;
            }
            
            .section-inner {
                padding: 0 1.5rem;
            }
            
            .hero-content {
                padding: 0 1.5rem;
            }
            
            .hero-stats {
                flex-direction: column;
                gap: 1.5rem;
                align-items: flex-start;
            }
            
            .features-grid {
                grid-template-columns: 1fr;
            }
            
            .pain-points,
            .emergency-categories {
                grid-template-columns: 1fr;
            }
            
            .pricing-grid {
                grid-template-columns: 1fr;
            }
            
            .footer-grid {
                grid-template-columns: 1fr;
                gap: 2rem;
            }
            
            .footer-bottom {
                flex-direction: column;
                gap: 1rem;
                text-align: center;
            }
            
            .cta-card {
                padding: 3rem 2rem;
            }
        }
      `}</style>

      <div className="landing-page">
        {/* Preloader */}
        <div className="preloader">
          <div className="preloader-icon">📚</div>
          <div className="preloader-text">
            <span>M</span><span>y</span><span> </span><span>T</span><span>e</span><span>a</span><span>c</span><span>h</span><span>e</span><span>r</span><span>s</span><span> </span><span>T</span><span>o</span><span>o</span><span>l</span><span>b</span><span>o</span><span>x</span>
          </div>
          <div className="preloader-counter">0%</div>
        </div>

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
              <a href="#testimonials">Reviews</a>
              <Link href="/signup" className="nav-cta">Start Free Trial</Link>
            </nav>
          </div>
        </header>

        {/* Hero */}
        <section className="hero">
          <div className="hero-bg">
            <div className="hero-bg-gradient"></div>
            <div className="hero-bg-gradient-2"></div>
            <div className="hero-bg-grid"></div>
          </div>
          <div className="hero-content">
            <div className="hero-badge">
              <span className="hero-badge-icon">🎉</span>
              The all-in-one platform teachers actually need
            </div>
            <h1>
              <span className="line"><span className="line-inner">Stop Drowning</span></span>
              <span className="line"><span className="line-inner">In Teacher Tasks.</span></span>
              <span className="line"><span className="line-inner highlight">Start Thriving.</span></span>
            </h1>
            <p className="hero-description">
              AI-powered lesson plans in <strong>90 seconds</strong>. Emergency sub plans at 5am. 
              Behavior plans, parent emails, IEP tracking, team collaboration, and <strong>50+ tools</strong> 
              that actually understand what teachers need.
            </p>
            <div className="hero-cta">
              <Link href="/signup" className="btn btn-primary">
                <span className="btn-icon">✨</span>
                Start Free 14-Day Trial
                <span className="btn-arrow">→</span>
              </Link>
              <a href="#features" className="btn btn-secondary">
                See All Features
              </a>
            </div>
            <div className="hero-stats">
              <div className="hero-stat">
                <div className="hero-stat-value">50+</div>
                <div className="hero-stat-label">Teacher Tools</div>
              </div>
              <div className="hero-stat">
                <div className="hero-stat-value">90s</div>
                <div className="hero-stat-label">Lesson Plans</div>
              </div>
              <div className="hero-stat">
                <div className="hero-stat-value">5-10</div>
                <div className="hero-stat-label">Hours Saved/Week</div>
              </div>
            </div>
          </div>
          <div className="hero-scroll">
            <span>Scroll</span>
            <div className="hero-scroll-line"></div>
          </div>
        </section>

        {/* Marquee */}
        <div className="marquee-section">
          <div className="marquee">
            <div className="marquee-item">
              AI Lesson Plans <span>•</span> Sub Plans <span>•</span> Behavior Plans <span>•</span> 
              Team Collaboration <span>•</span> Standards Alignment <span>•</span> Parent Communication <span>•</span>
              IEP Tracking <span>•</span> Emergency Toolkit <span>•</span>
            </div>
            <div className="marquee-item">
              AI Lesson Plans <span>•</span> Sub Plans <span>•</span> Behavior Plans <span>•</span> 
              Team Collaboration <span>•</span> Standards Alignment <span>•</span> Parent Communication <span>•</span>
              IEP Tracking <span>•</span> Emergency Toolkit <span>•</span>
            </div>
          </div>
        </div>

        {/* Problem Section */}
        <section className="landing-section problem">
          <div className="section-inner">
            <div className="problem-grid">
              <div className="problem-content">
                <h2>Built By Teachers<br /><span>Who Get It.</span></h2>
                <p>
                  Sunday night panic planning. The 5am &quot;I&apos;m sick&quot; text. The parent who needs a conference 
                  <em>today</em>. The IEP meeting you forgot about. The endless documentation.
                </p>
                <div className="problem-highlight">
                  <p>&quot;I was spending 15+ hours every weekend planning. Now I have my Sundays back.&quot;</p>
                </div>
                <p>
                  We&apos;ve been there. We&apos;ve cried in the supply closet. We&apos;ve eaten lunch standing up 
                  while making copies. That&apos;s exactly why we built this.
                </p>
              </div>
              <div className="pain-points">
                <div className="pain-point">
                  <div className="pain-point-icon">🧠</div>
                  <h4>AI That Actually Helps</h4>
                  <p>Not generic garbage. Real, classroom-ready lesson plans with differentiation, materials, and management tips.</p>
                </div>
                <div className="pain-point">
                  <div className="pain-point-icon">⚡</div>
                  <h4>Emergency Ready</h4>
                  <p>Sub plans, behavior interventions, incident reports—all one click away at 5am when you wake up sick.</p>
                </div>
                <div className="pain-point">
                  <div className="pain-point-icon">👥</div>
                  <h4>Team Collaboration</h4>
                  <p>Share with your grade team. Track students across specialists. Everyone on the same page, finally.</p>
                </div>
                <div className="pain-point">
                  <div className="pain-point-icon">⏰</div>
                  <h4>Hours Back</h4>
                  <p>Teachers report saving 5-10 hours per week. That&apos;s your Sunday back. That&apos;s dinner with your family.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="landing-section features">
          <div className="section-inner">
            <div className="section-header" style={{ textAlign: 'center' }}>
              <span className="section-label">Everything You Need</span>
              <h2 className="section-title">50+ Tools. One Toolbox.</h2>
              <p className="section-subtitle" style={{ margin: '1rem auto 0' }}>
                Everything you need for every situation. No more juggling 12 different apps and spreadsheets.
              </p>
            </div>
            <div className="features-grid">
              <div className="feature-card">
                <div className="feature-icon">🧠</div>
                <h3>AI Week Planner</h3>
                <p>Complete weekly lesson plans in 90 seconds. Standards-aligned, differentiated, with materials lists and management tips.</p>
                <div className="feature-tags">
                  <span className="feature-tag">Lesson Generation</span>
                  <span className="feature-tag">PDF Export</span>
                  <span className="feature-tag">Materials</span>
                </div>
              </div>

              <div className="feature-card purple">
                <div className="feature-icon">🚨</div>
                <h3>Emergency Toolkit</h3>
                <p>10 categories of &quot;oh no&quot; solutions. Sub plans, behavior interventions, incident reports, medical logs, and more.</p>
                <div className="feature-tags">
                  <span className="feature-tag">Sub Plans</span>
                  <span className="feature-tag">Behavior Plans</span>
                  <span className="feature-tag">Safety Logs</span>
                </div>
              </div>

              <div className="feature-card">
                <div className="feature-icon">👥</div>
                <h3>Student Teams</h3>
                <p>Build student support teams across your school. Specialists, counselors, and teachers collaborating seamlessly.</p>
                <div className="feature-tags">
                  <span className="feature-tag">IEP Tracking</span>
                  <span className="feature-tag">Goal Progress</span>
                  <span className="feature-tag">Notes</span>
                </div>
              </div>

              <div className="feature-card">
                <div className="feature-icon">📧</div>
                <h3>Communication Hub</h3>
                <p>Professional parent emails in seconds. Newsletter builder, conference prep, and translation support.</p>
                <div className="feature-tags">
                  <span className="feature-tag">Email Templates</span>
                  <span className="feature-tag">Newsletters</span>
                  <span className="feature-tag">Translation</span>
                </div>
              </div>

              <div className="feature-card purple">
                <div className="feature-icon">📊</div>
                <h3>Standards Search</h3>
                <p>Find and align to state standards instantly. Track coverage across your curriculum all year long.</p>
                <div className="feature-tags">
                  <span className="feature-tag">All 50 States</span>
                  <span className="feature-tag">CCSS</span>
                  <span className="feature-tag">NGSS</span>
                </div>
              </div>

              <div className="feature-card">
                <div className="feature-icon">🎯</div>
                <h3>Daily Runsheet</h3>
                <p>Your entire day at a glance. Automated schedules, period timers, and task management all in one view.</p>
                <div className="feature-tags">
                  <span className="feature-tag">Schedule View</span>
                  <span className="feature-tag">Timers</span>
                  <span className="feature-tag">Tasks</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Emergency Section */}
        <section id="emergency" className="landing-section emergency">
          <div className="section-inner">
            <div className="emergency-grid">
              <div className="emergency-content">
                <span className="section-label">When Things Go Wrong</span>
                <h2>Emergency Toolkit.<br /><span>Always Ready.</span></h2>
                <p>
                  It&apos;s 5am. You woke up sick. Your kid is sick. The dog ate something weird. 
                  Whatever the emergency, you need sub plans NOW. We&apos;ve got you.
                </p>
                <div className="emergency-categories">
                  <div className="emergency-category">
                    <span className="emergency-category-icon">📋</span>
                    <span>Sub Readiness</span>
                  </div>
                  <div className="emergency-category">
                    <span className="emergency-category-icon">🛡️</span>
                    <span>Safety & Medical</span>
                  </div>
                  <div className="emergency-category">
                    <span className="emergency-category-icon">💬</span>
                    <span>Communication</span>
                  </div>
                  <div className="emergency-category">
                    <span className="emergency-category-icon">📊</span>
                    <span>Assessment</span>
                  </div>
                  <div className="emergency-category">
                    <span className="emergency-category-icon">🧘</span>
                    <span>SEL & Calming</span>
                  </div>
                  <div className="emergency-category">
                    <span className="emergency-category-icon">🎯</span>
                    <span>Behavior Management</span>
                  </div>
                  <div className="emergency-category">
                    <span className="emergency-category-icon">📅</span>
                    <span>Planning & Pacing</span>
                  </div>
                  <div className="emergency-category">
                    <span className="emergency-category-icon">🏠</span>
                    <span>Classroom Logistics</span>
                  </div>
                </div>
              </div>
              <div className="emergency-visual">
                <div className="emergency-card">
                  <div className="emergency-card-header">
                    <div className="emergency-card-icon">🚨</div>
                    <div className="emergency-card-title">
                      <h3>Sub Plans Generator</h3>
                      <p>Ready in under 60 seconds</p>
                    </div>
                  </div>
                  <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', lineHeight: 1.7 }}>
                    Complete, classroom-ready sub plans with your schedule, routines, student info, 
                    and engaging activities. Just click and send.
                  </p>
                  <div className="emergency-tools">
                    <span className="emergency-tool">Class Snapshot</span>
                    <span className="emergency-tool">Day at a Glance</span>
                    <span className="emergency-tool">Emergency Lessons</span>
                    <span className="emergency-tool">Behavior Notes</span>
                    <span className="emergency-tool">Medical Alerts</span>
                    <span className="emergency-tool">Sub Feedback</span>
                  </div>
                </div>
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

        {/* Testimonials */}
        <section id="testimonials" className="landing-section testimonials">
          <div className="section-inner">
            <div className="section-header" style={{ textAlign: 'center' }}>
              <span className="section-label">Teacher Love</span>
              <h2 className="section-title">Teachers Are Thriving.</h2>
            </div>
            <div className="testimonials-grid">
              <div className="testimonial-card">
                <div className="testimonial-stars">★★★★★</div>
                <p className="testimonial-text">
                  &quot;I got my Sundays back. The AI lesson planner saved me from my usual 
                  Sunday night panic session. Game changer.&quot;
                </p>
                <div className="testimonial-author">
                  <div className="testimonial-avatar">👩‍🏫</div>
                  <div className="testimonial-info">
                    <h4>Sarah M.</h4>
                    <p>3rd Grade Teacher, Texas</p>
                  </div>
                </div>
              </div>

              <div className="testimonial-card">
                <div className="testimonial-stars">★★★★★</div>
                <p className="testimonial-text">
                  &quot;Woke up sick at 5am. Had complete sub plans sent by 5:15. 
                  This tool literally saved my job that day.&quot;
                </p>
                <div className="testimonial-author">
                  <div className="testimonial-avatar">👨‍🏫</div>
                  <div className="testimonial-info">
                    <h4>Michael R.</h4>
                    <p>5th Grade Teacher, California</p>
                  </div>
                </div>
              </div>

              <div className="testimonial-card">
                <div className="testimonial-stars">★★★★★</div>
                <p className="testimonial-text">
                  &quot;The team collaboration feature means I finally know what&apos;s happening 
                  with my students across all their specialists.&quot;
                </p>
                <div className="testimonial-author">
                  <div className="testimonial-avatar">👩‍🏫</div>
                  <div className="testimonial-info">
                    <h4>Jennifer L.</h4>
                    <p>K-2 Specialist, Ohio</p>
                  </div>
                </div>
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
                  Join thousands of teachers who stopped drowning and started thriving. 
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
                  <li><a href="#testimonials">Reviews</a></li>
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
