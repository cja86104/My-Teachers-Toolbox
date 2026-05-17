'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

export default function LandingPage() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    // Header scroll state
    const onScroll = () => setScrolled(window.scrollY > 60)
    window.addEventListener('scroll', onScroll, { passive: true })

    // Scroll reveal — runs in useEffect so it executes reliably in Next.js
    const revealEls = document.querySelectorAll('.reveal')
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('visible')
            io.unobserve(e.target)
          }
        })
      },
      { threshold: 0.08 }
    )
    revealEls.forEach((el) => io.observe(el))

    return () => {
      window.removeEventListener('scroll', onScroll)
      io.disconnect()
    }
  }, [])

  return (
    <>
      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,600;1,9..144,500;1,9..144,600&family=Plus+Jakarta+Sans:wght@300;400;500;600;700&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        :root {
          --bg:        #0b1228;  /* cool dark navy, replaces warm brown */
          --bg-deep:   #060a1a;  /* deeper navy */
          --bg-card:   rgba(255,255,255,0.04);
          --bg-card-h: rgba(37,99,235,0.09);
          --border:    rgba(226,232,240,0.08);   /* derived from slate-200 text */
          --border-h:  rgba(37,99,235,0.35);
          --text:      #e2e8f0;  /* slate-200, cool light */
          --text-dim:  rgba(226,232,240,0.62);
          --text-faint:rgba(226,232,240,0.36);
          --accent:    #2563eb;
          --accent-d:  #1d4ed8;
          --accent-glow: rgba(37,99,235,0.35);
          --serif:     'Fraunces', Georgia, serif;
          --sans:      'Plus Jakarta Sans', system-ui, sans-serif;
        }

        html { scroll-behavior: smooth; }

        body {
          background: var(--bg);
          color: var(--text);
          font-family: var(--sans);
          line-height: 1.6;
          overflow-x: hidden;
        }

        /* ── AMBIENT GLOW ── */
        .ambient {
          pointer-events: none;
          position: fixed;
          inset: 0;
          z-index: 0;
          background:
            radial-gradient(ellipse 80vw 60vh at 20% 0%,   rgba(37,99,235,0.07) 0%, transparent 70%),
            radial-gradient(ellipse 60vw 50vh at 85% 80%,  rgba(14,165,233,0.05)  0%, transparent 60%),
            radial-gradient(ellipse 100vw 40vh at 50% 50%, rgba(29,78,216,0.03)   0%, transparent 80%);
        }

        /* ── HEADER ── */
        .site-header {
          position: fixed;
          top: 0; left: 0; right: 0;
          z-index: 100;
          padding: 20px 48px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          transition: background 0.3s, border-color 0.3s, padding 0.3s;
        }
        .site-header.scrolled {
          background: rgba(11,18,40,0.92);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          border-bottom: 1px solid var(--border);
          padding: 14px 48px;
        }

        .logo {
          display: flex;
          align-items: center;
          gap: 11px;
          text-decoration: none;
          font-family: var(--serif);
          font-size: 19px;
          color: var(--text);
          letter-spacing: -0.2px;
        }
        .logo-mark {
          width: 38px; height: 38px;
          background: linear-gradient(145deg, var(--accent), #1e40af);
          border-radius: 50% 50% 50% 50% / 60% 60% 40% 40%;
          display: flex; align-items: center; justify-content: center;
          font-size: 18px;
          box-shadow: 0 0 20px var(--accent-glow), 0 0 40px rgba(37,99,235,0.15);
          flex-shrink: 0;
        }

        .header-nav {
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .header-nav a {
          color: var(--text-dim);
          text-decoration: none;
          font-size: 15px;
          font-weight: 500;
          padding: 8px 14px;
          border-radius: 8px;
          transition: color 0.2s;
        }
        .header-nav a:hover { color: var(--text); }

        .btn-nav {
          background: var(--accent) !important;
          color: white !important;
          padding: 10px 24px !important;
          border-radius: 100px !important;
          font-weight: 600 !important;
          box-shadow: 0 0 20px var(--accent-glow);
          transition: box-shadow 0.2s, transform 0.15s !important;
          margin-left: 8px;
        }
        .btn-nav:hover {
          box-shadow: 0 0 32px rgba(37,99,235,0.5) !important;
          transform: translateY(-1px);
        }

        /* Mobile menu */
        .hamburger {
          display: none;
          flex-direction: column;
          gap: 5px;
          background: none;
          border: none;
          cursor: pointer;
          padding: 4px;
        }
        .hamburger span {
          display: block;
          width: 22px; height: 2px;
          background: var(--text);
          border-radius: 2px;
          transition: all 0.2s;
        }
        .mobile-menu {
          display: none;
          position: fixed;
          top: 65px; left: 0; right: 0;
          background: rgba(11,18,40,0.97);
          backdrop-filter: blur(16px);
          border-bottom: 1px solid var(--border);
          padding: 20px 48px 28px;
          flex-direction: column;
          gap: 4px;
          z-index: 99;
        }
        .mobile-menu.open { display: flex; }
        .mobile-menu a {
          color: var(--text-dim);
          text-decoration: none;
          font-size: 17px;
          font-weight: 500;
          padding: 12px 0;
          border-bottom: 1px solid var(--border);
        }
        .mobile-menu .btn-mobile-cta {
          background: var(--accent);
          color: white;
          text-align: center;
          padding: 14px;
          border-radius: 12px;
          margin-top: 8px;
          font-weight: 600;
          border: none;
        }

        /* ── SECTIONS WRAPPER ── */
        .page { position: relative; z-index: 1; }

        /* ── HERO ── */
        .hero {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: 140px 48px 80px;
          position: relative;
        }

        .hero-badge {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: rgba(37,99,235,0.1);
          border: 1px solid rgba(37,99,235,0.28);
          color: #FB923C;
          border-radius: 100px;
          padding: 8px 22px;
          font-size: 14px;
          font-weight: 600;
          margin-bottom: 40px;
          letter-spacing: 0.3px;
          animation: fadeUp 0.7s ease both;
        }

        .hero h1 {
          font-family: var(--serif);
          font-size: clamp(48px, 6vw, 80px);
          font-weight: 600;
          line-height: 1.08;
          letter-spacing: -1.5px;
          color: var(--text);
          max-width: 820px;
          margin-bottom: 28px;
          animation: fadeUp 0.7s 0.1s ease both;
        }
        .hero h1 em {
          font-style: italic;
          color: var(--accent);
        }

        .hero-sub {
          font-size: clamp(17px, 2vw, 20px);
          color: var(--text-dim);
          max-width: 560px;
          line-height: 1.7;
          margin-bottom: 48px;
          font-weight: 400;
          animation: fadeUp 0.7s 0.2s ease both;
        }

        .hero-ctas {
          display: flex;
          align-items: center;
          gap: 16px;
          margin-bottom: 72px;
          animation: fadeUp 0.7s 0.3s ease both;
          flex-wrap: wrap;
          justify-content: center;
        }

        .btn-primary {
          background: var(--accent);
          color: white;
          border: none;
          padding: 17px 44px;
          border-radius: 100px;
          font-size: 17px;
          font-weight: 700;
          font-family: var(--sans);
          cursor: pointer;
          text-decoration: none;
          display: inline-block;
          box-shadow: 0 0 40px var(--accent-glow), 0 4px 16px rgba(0,0,0,0.3);
          transition: box-shadow 0.2s, transform 0.15s;
          letter-spacing: -0.2px;
        }
        .btn-primary:hover {
          box-shadow: 0 0 60px rgba(37,99,235,0.55), 0 4px 20px rgba(0,0,0,0.3);
          transform: translateY(-2px);
        }

        .btn-ghost {
          color: var(--text-dim);
          text-decoration: none;
          font-size: 16px;
          font-weight: 500;
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 17px 0;
          transition: color 0.2s;
        }
        .btn-ghost:hover { color: var(--text); }

        .hero-note {
          font-size: 13px;
          color: var(--text-faint);
          animation: fadeUp 0.7s 0.4s ease both;
        }

        /* ── TOOL SCROLLER ── */
        .tools-scroll-wrap {
          overflow: hidden;
          margin-bottom: 100px;
          position: relative;
          animation: fadeUp 0.7s 0.45s ease both;
        }
        .tools-scroll-wrap::before,
        .tools-scroll-wrap::after {
          content: '';
          position: absolute;
          top: 0; bottom: 0;
          width: 120px;
          z-index: 2;
          pointer-events: none;
        }
        .tools-scroll-wrap::before {
          left: 0;
          background: linear-gradient(to right, var(--bg), transparent);
        }
        .tools-scroll-wrap::after {
          right: 0;
          background: linear-gradient(to left, var(--bg), transparent);
        }
        .tools-track {
          display: flex;
          gap: 12px;
          width: max-content;
          animation: scroll 28s linear infinite;
          padding: 0 12px;
        }
        .tools-track:hover { animation-play-state: paused; }
        .tool-chip {
          background: var(--bg-card);
          border: 1px solid var(--border);
          border-radius: 100px;
          padding: 10px 22px;
          font-size: 14px;
          font-weight: 600;
          color: var(--text-dim);
          display: flex;
          align-items: center;
          gap: 8px;
          white-space: nowrap;
          transition: all 0.2s;
          cursor: default;
        }
        .tool-chip:hover {
          border-color: var(--border-h);
          color: var(--text);
          background: var(--bg-card-h);
          box-shadow: 0 0 16px rgba(37,99,235,0.1);
        }
        .tool-chip .chip-icon { font-size: 16px; }

        @keyframes scroll {
          from { transform: translateX(0); }
          to   { transform: translateX(-50%); }
        }

        /* ── FEATURE SECTION ── */
        .section {
          max-width: 1080px;
          margin: 0 auto;
          padding: 0 48px 120px;
        }

        .section-eyebrow {
          font-family: var(--serif);
          font-style: italic;
          font-size: 16px;
          color: var(--accent);
          text-align: center;
          margin-bottom: 14px;
          letter-spacing: 0.3px;
        }
        .section-heading {
          font-family: var(--serif);
          font-size: clamp(34px, 4vw, 52px);
          font-weight: 600;
          line-height: 1.12;
          letter-spacing: -1px;
          color: var(--text);
          text-align: center;
          margin-bottom: 16px;
        }
        .section-heading em {
          font-style: italic;
          color: var(--accent);
        }
        .section-body {
          font-size: 17px;
          color: var(--text-dim);
          text-align: center;
          max-width: 520px;
          margin: 0 auto 56px;
          line-height: 1.7;
        }

        /* ── LANTERN GRID ── */
        .lantern-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 14px;
        }
        .lantern {
          background: var(--bg-card);
          border: 1px solid var(--border);
          border-radius: 22px;
          padding: 28px 22px;
          text-align: center;
          transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
          cursor: default;
        }
        .lantern:hover {
          background: var(--bg-card-h);
          border-color: var(--border-h);
          transform: translateY(-8px) scale(1.02);
          box-shadow: 0 20px 48px rgba(37,99,235,0.12), 0 0 0 1px rgba(37,99,235,0.15);
        }
        .lantern-icon { font-size: 36px; margin-bottom: 14px; }
        .lantern h3 {
          font-family: var(--serif);
          font-size: 17px;
          font-weight: 600;
          color: var(--text);
          margin-bottom: 8px;
        }
        .lantern p {
          font-size: 13px;
          color: var(--text-faint);
          line-height: 1.55;
        }

        /* ── PROMISE STRIP ── */
        .promise-strip {
          background: rgba(255,255,255,0.025);
          border-top: 1px solid var(--border);
          border-bottom: 1px solid var(--border);
          padding: 80px 48px;
          margin-bottom: 120px;
          text-align: center;
          position: relative;
        }
        .promise-strip::before {
          content: '';
          position: absolute;
          inset: 0;
          background: radial-gradient(ellipse 80% 100% at 50% 0%, rgba(37,99,235,0.05), transparent 70%);
          pointer-events: none;
        }
        .promise-strip .section-heading { margin-bottom: 20px; }
        .promise-strip .section-body { margin-bottom: 40px; }
        .promise-points {
          display: flex;
          justify-content: center;
          gap: 36px;
          flex-wrap: wrap;
        }
        .promise-point {
          display: flex;
          align-items: center;
          gap: 10px;
          color: rgba(226,232,240,0.65);
          font-size: 15px;
          font-weight: 500;
        }
        .promise-dot {
          width: 8px; height: 8px;
          background: var(--accent);
          border-radius: 50%;
          box-shadow: 0 0 10px var(--accent-glow);
          flex-shrink: 0;
        }

        /* ── HOW IT WORKS ── */
        .steps-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 32px;
        }
        .step {
          position: relative;
          padding: 36px 28px;
          background: var(--bg-card);
          border: 1px solid var(--border);
          border-radius: 24px;
          transition: border-color 0.2s;
        }
        .step:hover { border-color: var(--border-h); }
        .step-number {
          font-family: var(--serif);
          font-style: italic;
          font-size: 52px;
          font-weight: 600;
          color: rgba(37,99,235,0.18);
          line-height: 1;
          margin-bottom: 20px;
          transition: color 0.2s;
        }
        .step:hover .step-number { color: rgba(37,99,235,0.35); }
        .step h3 {
          font-family: var(--serif);
          font-size: 22px;
          font-weight: 600;
          color: var(--text);
          margin-bottom: 12px;
        }
        .step p {
          font-size: 15px;
          color: var(--text-dim);
          line-height: 1.65;
        }

        /* ── PRICING ── */
        .pricing-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 20px;
          max-width: 740px;
          margin: 0 auto;
        }
        .pricing-card {
          background: var(--bg-card);
          border: 1px solid var(--border);
          border-radius: 24px;
          padding: 36px 32px;
          transition: border-color 0.2s;
        }
        .pricing-card.featured {
          background: rgba(37,99,235,0.07);
          border-color: rgba(37,99,235,0.35);
          box-shadow: 0 0 48px rgba(37,99,235,0.08);
        }
        .pricing-badge {
          display: inline-block;
          background: var(--accent);
          color: white;
          font-size: 12px;
          font-weight: 700;
          padding: 4px 14px;
          border-radius: 100px;
          margin-bottom: 20px;
          letter-spacing: 0.5px;
          text-transform: uppercase;
        }
        .pricing-card h3 {
          font-family: var(--serif);
          font-size: 24px;
          font-weight: 600;
          color: var(--text);
          margin-bottom: 8px;
        }
        .pricing-price {
          display: flex;
          align-items: baseline;
          gap: 4px;
          margin-bottom: 6px;
        }
        .price-amount {
          font-size: 44px;
          font-weight: 700;
          color: var(--text);
          letter-spacing: -1px;
        }
        .price-period {
          font-size: 15px;
          color: var(--text-faint);
        }
        .pricing-trial {
          font-size: 13px;
          color: var(--accent);
          font-weight: 600;
          margin-bottom: 28px;
        }
        .pricing-features {
          list-style: none;
          margin-bottom: 32px;
        }
        .pricing-features li {
          font-size: 14px;
          color: var(--text-dim);
          padding: 8px 0;
          border-bottom: 1px solid var(--border);
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .pricing-features li::before {
          content: '✓';
          color: var(--accent);
          font-weight: 700;
          flex-shrink: 0;
        }
        .btn-pricing {
          display: block;
          text-align: center;
          padding: 14px;
          border-radius: 12px;
          font-size: 15px;
          font-weight: 700;
          text-decoration: none;
          font-family: var(--sans);
          transition: all 0.2s;
        }
        .btn-pricing.primary {
          background: var(--accent);
          color: white;
          box-shadow: 0 0 24px var(--accent-glow);
        }
        .btn-pricing.primary:hover { box-shadow: 0 0 36px rgba(37,99,235,0.5); transform: translateY(-1px); }
        .btn-pricing.secondary {
          background: transparent;
          border: 1px solid var(--border);
          color: var(--text-dim);
        }
        .btn-pricing.secondary:hover { border-color: var(--border-h); color: var(--text); }

        /* ── TESTIMONIALS ── */
        .quotes-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 18px;
        }
        .quote-card {
          background: var(--bg-card);
          border: 1px solid var(--border);
          border-radius: 20px;
          padding: 28px;
          transition: border-color 0.2s;
        }
        .quote-card:hover { border-color: var(--border-h); }
        .quote-stars { color: var(--accent); font-size: 15px; margin-bottom: 14px; }
        .quote-text {
          font-size: 15px;
          color: var(--text-dim);
          line-height: 1.65;
          margin-bottom: 18px;
          font-style: italic;
        }
        .quote-teacher { font-size: 13px; font-weight: 600; color: var(--text-faint); }

        /* ── HONEST BLOCK ── */
        .honest-block {
          max-width: 780px;
          margin: 0 auto;
        }
        .honest-inner {
          background: rgba(37,99,235,0.06);
          border: 1px solid rgba(37,99,235,0.22);
          border-radius: 28px;
          padding: 52px 60px;
          text-align: center;
          position: relative;
        }
        .honest-mark {
          font-size: 36px;
          margin-bottom: 24px;
          filter: drop-shadow(0 0 12px rgba(37,99,235,0.4));
        }
        .honest-text {
          font-size: 19px;
          color: rgba(226,232,240,0.78);
          line-height: 1.8;
          margin-bottom: 28px;
          font-style: italic;
          font-family: var(--serif);
          font-weight: 400;
        }
        .honest-sig {
          font-size: 15px;
          font-weight: 600;
          color: var(--accent);
          letter-spacing: 0.3px;
        }

        /* ── FINAL CTA ── */
        .final-cta {
          text-align: center;
          padding: 0 48px 120px;
          position: relative;
        }
        .final-cta::before {
          content: '';
          position: absolute;
          inset: 0;
          background: radial-gradient(ellipse 60% 80% at 50% 40%, rgba(37,99,235,0.06), transparent 70%);
          pointer-events: none;
        }
        .final-cta h2 {
          font-family: var(--serif);
          font-style: italic;
          font-size: clamp(40px, 5vw, 64px);
          font-weight: 600;
          letter-spacing: -1px;
          color: var(--text);
          margin-bottom: 20px;
          line-height: 1.1;
        }
        .final-cta h2 span { color: var(--accent); }
        .final-cta p {
          font-size: 18px;
          color: var(--text-dim);
          margin-bottom: 44px;
        }
        .final-note {
          font-size: 13px;
          color: var(--text-faint);
          margin-top: 18px;
        }

        /* ── FOOTER ── */
        footer {
          border-top: 1px solid var(--border);
          padding: 40px 48px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 16px;
        }
        .footer-logo {
          font-family: var(--serif);
          font-size: 16px;
          color: var(--text-faint);
          text-decoration: none;
          display: flex;
          align-items: center;
          gap: 8px;
        }
        footer nav { display: flex; gap: 24px; flex-wrap: wrap; }
        footer nav a {
          color: var(--text-faint);
          text-decoration: none;
          font-size: 14px;
          transition: color 0.2s;
        }
        footer nav a:hover { color: var(--text-dim); }
        .footer-copy {
          font-size: 13px;
          color: var(--text-faint);
        }

        /* ── ANIMATIONS ── */
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(24px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        .reveal {
          opacity: 0;
          transform: translateY(28px);
          transition: opacity 0.6s ease, transform 0.6s ease;
        }
        .reveal.visible {
          opacity: 1;
          transform: translateY(0);
        }

        /* ── RESPONSIVE ── */
        @media (max-width: 900px) {
          .site-header { padding: 18px 24px; }
          .site-header.scrolled { padding: 14px 24px; }
          .header-nav { display: none; }
          .hamburger { display: flex; }
          .mobile-menu { padding: 20px 24px 28px; }

          .hero { padding: 120px 24px 60px; }
          .section { padding: 0 24px 80px; }
          .promise-strip { padding: 60px 24px; }

          .lantern-grid { grid-template-columns: repeat(2, 1fr); }
          .steps-grid { grid-template-columns: 1fr; gap: 16px; }
          .pricing-grid { grid-template-columns: 1fr; max-width: 420px; }
          .quotes-grid { grid-template-columns: 1fr; }
          .promise-points { gap: 20px; }

          footer { flex-direction: column; align-items: flex-start; padding: 32px 24px; }
          .final-cta { padding: 0 24px 80px; }
        }

        @media (max-width: 480px) {
          .lantern-grid { grid-template-columns: repeat(2, 1fr); gap: 10px; }
          .lantern { padding: 20px 14px; }
          .lantern-icon { font-size: 28px; }
        }
      `}</style>

      {/* Ambient background glow */}
      <div className="ambient" />

      {/* Header */}
      <header className={`site-header${scrolled ? ' scrolled' : ''}`}>
        <Link href="/" className="logo">
          <div className="logo-mark">📚</div>
          My Teachers Toolbox
        </Link>

        <nav className="header-nav">
          <a href="#features">Features</a>
          <a href="#how-it-works">How It Works</a>
          <a href="#pricing">Pricing</a>
          <Link href="/login" className="header-nav" style={{ color: 'var(--text-dim)', textDecoration: 'none', fontSize: '15px', fontWeight: '500', padding: '8px 14px' }}>Sign In</Link>
          <Link href="/signup" className="btn-nav">Start Free Trial</Link>
        </nav>

        <button
          className="hamburger"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Menu"
        >
          <span />
          <span />
          <span />
        </button>
      </header>

      {/* Mobile menu */}
      <div className={`mobile-menu${menuOpen ? ' open' : ''}`}>
        <a href="#features" onClick={() => setMenuOpen(false)}>Features</a>
        <a href="#how-it-works" onClick={() => setMenuOpen(false)}>How It Works</a>
        <a href="#pricing" onClick={() => setMenuOpen(false)}>Pricing</a>
        <Link href="/login" style={{ color: 'var(--text-dim)', textDecoration: 'none', fontSize: '17px', fontWeight: '500', padding: '12px 0', borderBottom: '1px solid var(--border)' }}>Sign In</Link>
        <Link href="/signup" className="btn-mobile-cta" style={{ background: 'var(--accent)', color: 'white', textAlign: 'center', padding: '14px', borderRadius: '12px', marginTop: '8px', fontWeight: '600', textDecoration: 'none', display: 'block' }}>
          Start Free Trial
        </Link>
      </div>

      <div className="page">

        {/* ── HERO ── */}
        <section className="hero">
          <div className="hero-badge">✦ Built for K–5 teachers</div>
          <h1>
            A toolbox that feels like<br />
            a <em>breath of fresh air.</em>
          </h1>
          <p className="hero-sub">
            Everything you need to plan, communicate, and teach — all in one place. Not overwhelming. Not complicated. Just ready when you are.
          </p>
          <div className="hero-ctas">
            <Link href="/signup" className="btn-primary">Come on in — it&apos;s free →</Link>
            <a href="#features" className="btn-ghost">See what&apos;s inside ›</a>
          </div>
          <p className="hero-note">14-day free trial &nbsp;·&nbsp; No credit card needed &nbsp;·&nbsp; Cancel any time</p>
        </section>

        {/* ── SCROLLING TOOL CHIPS ── */}
        <div className="tools-scroll-wrap">
          <div className="tools-track">
            {[
              ['📅','Week Planner'],['🚨','Emergency Toolkit'],['💌','Parent Emails'],
              ['📋','Sub Plans'],['📊','Rubric Generator'],['🧘','SEL Support'],
              ['👥','Grade Teams'],['🎯','Standards Search'],['📦','Inventory Tracker'],
              ['⏰','Time Savers'],['📰','Newsletters'],['🗣️','Conference Kit'],
              ['🏥','Medical Log'],['📈','Data Meeting Prep'],['🌐','Translation Helper'],
              ['📅','Week Planner'],['🚨','Emergency Toolkit'],['💌','Parent Emails'],
              ['📋','Sub Plans'],['📊','Rubric Generator'],['🧘','SEL Support'],
              ['👥','Grade Teams'],['🎯','Standards Search'],['📦','Inventory Tracker'],
              ['⏰','Time Savers'],['📰','Newsletters'],['🗣️','Conference Kit'],
              ['🏥','Medical Log'],['📈','Data Meeting Prep'],['🌐','Translation Helper'],
            ].map(([icon, label], i) => (
              <div key={i} className="tool-chip">
                <span className="chip-icon">{icon}</span>
                {label}
              </div>
            ))}
          </div>
        </div>

        {/* ── FEATURES ── */}
        <section id="features" className="section reveal">
          <div className="section-eyebrow">50+ tools, one login</div>
          <h2 className="section-heading">Everything you need, <em>right here.</em></h2>
          <p className="section-body">
            They&apos;re all set up, ready to go, and built the way teachers actually work — not the way software people think teachers work.
          </p>
          <div className="lantern-grid">
            {[
              { icon: '📅', title: 'Week Planner', desc: 'AI-generated lesson plans in minutes. Standards-aligned, grade-perfect, and actually usable on Monday morning.' },
              { icon: '🚨', title: 'Emergency Toolkit', desc: 'Sub plans, behavior support, safety logs, SEL tools — every "oh no" moment has a solution ready.' },
              { icon: '💌', title: 'Parent Communication', desc: 'Email templates, newsletters, conference kits. Professional messages drafted in seconds.' },
              { icon: '📊', title: 'Assessment Crunch', desc: 'Rubric generator, grade calculator, data meeting prep. Make assessment time manageable.' },
              { icon: '🧘', title: 'SEL & Student Support', desc: 'Check-in tools, calming strategies, referral templates for when students need more.' },
              { icon: '👥', title: 'Grade Teams', desc: 'Share lesson plans and resources with your team. No more emailing attachments back and forth.' },
              { icon: '🎯', title: 'Standards Library', desc: 'Search any standard for your state and grade. Always accurate, always state-specific.' },
              { icon: '⏰', title: 'Time Savers', desc: 'Automated reminders, batch tasks, and quick wins to claw back hours every week.' },
            ].map((item, i) => (
              <div key={i} className="lantern">
                <div className="lantern-icon">{item.icon}</div>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── PROMISE STRIP ── */}
        <div className="promise-strip reveal">
          <h2 className="section-heading">Powerful tools. <em>Simple start.</em></h2>
          <p className="section-body">
            We know the last thing you need is another complicated platform to figure out. Everything is set up and ready to go the moment you sign in.
          </p>
          <div className="promise-points">
            {['Ready to use in 5 minutes', 'No setup or training needed', '14-day free trial', 'No credit card required', 'Cancel any time'].map(p => (
              <span key={p} className="promise-point"><span className="promise-dot" />{p}</span>
            ))}
          </div>
        </div>

        {/* ── HOW IT WORKS ── */}
        <section id="how-it-works" className="section reveal">
          <div className="section-eyebrow">How it works</div>
          <h2 className="section-heading">Up and running in <em>minutes.</em></h2>
          <p className="section-body">No tutorials, no onboarding calls, no setup wizards. Three steps and you&apos;re in.</p>
          <div className="steps-grid">
            {[
              { n: '01', title: 'Sign up', body: "Create your free account in under a minute. Tell us your grade level and school — that's it. Everything configures itself around you." },
              { n: '02', title: 'Walk in', body: 'Your dashboard is ready. Lesson planner, emergency toolkit, parent communication tools — everything is organized and waiting for you.' },
              { n: '03', title: 'Get your time back', body: 'Generate a week of lesson plans. Draft a parent email. Build your sub packet. Hours of work done in minutes. Every single week.' },
            ].map((s, i) => (
              <div key={i} className="step">
                <div className="step-number">{s.n}</div>
                <h3>{s.title}</h3>
                <p>{s.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── THE REAL STORY ── */}
        <section className="section reveal">
          <div className="honest-block">
            <div className="honest-inner">
              <div className="honest-mark">❤️</div>
              <p className="honest-text">
                This toolbox was built with the help of my wife Criste, who has been teaching
                elementary school for over 20 years. She uses it every single day. Every tool
                in here came from a real problem she faced in a real classroom — the frantic
                Sunday night lesson planning, the last-minute sub day, the parent email she
                didn&apos;t know how to start. We built this because it matters to us that
                it actually helps.
              </p>
              <div className="honest-sig">— Chris &amp; Criste Allen</div>
            </div>
          </div>
        </section>

                {/* ── PRICING ── */}
        <section id="pricing" className="section reveal">
          <div className="section-eyebrow">Pricing</div>
          <h2 className="section-heading">Simple, honest <em>pricing.</em></h2>
          <p className="section-body">Try everything free for 14 days. No credit card needed.</p>
          <div className="pricing-grid">
            <div className="pricing-card">
              <h3>Essential</h3>
              <div className="pricing-price">
                <span className="price-amount">$19.99</span>
                <span className="price-period">/month</span>
              </div>
              <div className="pricing-trial">Start with a 14-day free trial</div>
              <ul className="pricing-features">
                <li>Up to 20 AI lesson plans/month</li>
                <li>Full Emergency Toolkit</li>
                <li>Standards search & alignment</li>
                <li>Newsletter & email builder</li>
                <li>PDF exports</li>
                <li>Tech tutorials library</li>
              </ul>
              <Link href="/signup" className="btn-pricing secondary">Start Free Trial</Link>
            </div>
            <div className="pricing-card featured">
              <div className="pricing-badge">Most Popular</div>
              <h3>Professional</h3>
              <div className="pricing-price">
                <span className="price-amount">$29.99</span>
                <span className="price-period">/month</span>
              </div>
              <div className="pricing-trial">Start with a 14-day free trial</div>
              <ul className="pricing-features">
                <li>Unlimited AI lesson plans</li>
                <li>Everything in Essential, plus:</li>
                <li>Student team collaboration</li>
                <li>Grade team resource sharing</li>
                <li>Downloadable materials generation</li>
                <li>AI activity library</li>
                <li>Conference prep tools</li>
                <li>Priority support</li>
              </ul>
              <Link href="/signup" className="btn-pricing primary">Start Free Trial</Link>
            </div>
          </div>
        </section>

        {/* ── FINAL CTA ── */}
        <section className="final-cta reveal">
          <h2>Your classroom is <span>ready.</span></h2>
          <p>Come on in and see everything we&apos;ve set up for you.</p>
          <Link href="/signup" className="btn-primary">Start Free — No Credit Card</Link>
          <p className="final-note">14-day free trial &nbsp;·&nbsp; Cancel any time &nbsp;·&nbsp; No credit card required</p>
        </section>

        {/* ── FOOTER ── */}
        <footer>
          <Link href="/" className="footer-logo">
            <span>📚</span> My Teachers Toolbox
          </Link>
          <nav>
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
            <Link href="/refund">Refund Policy</Link>
            <Link href="/faq">FAQ</Link>
            <Link href="/contact">Contact</Link>
            <Link href="/blog">Blog</Link>
          </nav>
          <span className="footer-copy">© {new Date().getFullYear()} Allen Code Co.</span>
        </footer>

      </div>

      {/* Scroll reveal handled in useEffect above */}
    </>
  )
}
