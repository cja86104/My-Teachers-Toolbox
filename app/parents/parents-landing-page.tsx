'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { BILLING_OPTIONS, YEARLY_SAVINGS_CENTS, formatCents } from '@/lib/stripe/plan'

export default function ParentsLandingPage() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60)
    window.addEventListener('scroll', onScroll, { passive: true })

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
          --bg:          #0b1228;
          --bg-deep:     #060a1a;
          --bg-card:     rgba(255,255,255,0.04);
          --bg-card-h:   rgba(37,99,235,0.09);
          --border:      rgba(226,232,240,0.08);
          --border-h:    rgba(37,99,235,0.35);
          --text:        #e2e8f0;
          --text-dim:    rgba(226,232,240,0.62);
          --text-faint:  rgba(226,232,240,0.36);
          --accent:      #2563eb;
          --accent-d:    #1d4ed8;
          --accent-glow: rgba(37,99,235,0.35);
          --orange:      #f97316;
          --serif:       'Fraunces', Georgia, serif;
          --sans:        'Plus Jakarta Sans', system-ui, sans-serif;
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
            radial-gradient(ellipse 80vw 60vh at 20% 0%,   rgba(249,115,22,0.05) 0%, transparent 70%),
            radial-gradient(ellipse 60vw 50vh at 85% 80%,  rgba(37,99,235,0.05)  0%, transparent 60%),
            radial-gradient(ellipse 100vw 40vh at 50% 50%, rgba(29,78,216,0.03)  0%, transparent 80%);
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
          background: rgba(249,115,22,0.1);
          border: 1px solid rgba(249,115,22,0.28);
          color: var(--orange);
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
          max-width: 860px;
          margin-bottom: 28px;
          animation: fadeUp 0.7s 0.1s ease both;
        }
        .hero h1 em {
          font-style: italic;
          color: var(--orange);
        }
        .hero h1 .accent-blue {
          font-style: italic;
          color: var(--accent);
        }

        .hero-sub {
          font-size: clamp(17px, 2vw, 20px);
          color: var(--text-dim);
          max-width: 580px;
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
          background: var(--orange);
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
          box-shadow: 0 0 40px rgba(249,115,22,0.35), 0 4px 16px rgba(0,0,0,0.3);
          transition: box-shadow 0.2s, transform 0.15s;
          letter-spacing: -0.2px;
        }
        .btn-primary:hover {
          box-shadow: 0 0 60px rgba(249,115,22,0.5), 0 4px 20px rgba(0,0,0,0.3);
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

        /* ── TRUST BAR ── */
        .trust-bar {
          overflow: hidden;
          margin-bottom: 100px;
          position: relative;
          animation: fadeUp 0.7s 0.45s ease both;
        }
        .trust-bar::before,
        .trust-bar::after {
          content: '';
          position: absolute;
          top: 0; bottom: 0;
          width: 120px;
          z-index: 2;
          pointer-events: none;
        }
        .trust-bar::before {
          left: 0;
          background: linear-gradient(to right, var(--bg), transparent);
        }
        .trust-bar::after {
          right: 0;
          background: linear-gradient(to left, var(--bg), transparent);
        }
        .trust-track {
          display: flex;
          gap: 12px;
          width: max-content;
          animation: scroll 32s linear infinite;
          padding: 0 12px;
        }
        .trust-track:hover { animation-play-state: paused; }
        .trust-chip {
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
          cursor: default;
        }
        .trust-chip .chip-icon { font-size: 16px; }

        @keyframes scroll {
          from { transform: translateX(0); }
          to   { transform: translateX(-50%); }
        }

        /* ── SECTION BASE ── */
        .section {
          max-width: 1080px;
          margin: 0 auto;
          padding: 0 48px 120px;
        }

        .section-eyebrow {
          font-family: var(--serif);
          font-style: italic;
          font-size: 16px;
          color: var(--orange);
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
          color: var(--orange);
        }
        .section-heading .em-blue {
          font-style: italic;
          color: var(--accent);
        }
        .section-body {
          font-size: 17px;
          color: var(--text-dim);
          text-align: center;
          max-width: 540px;
          margin: 0 auto 56px;
          line-height: 1.7;
        }

        /* ── WHAT TEACHERS USE / WHAT PARENTS GET ── */
        .reframe-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 20px;
          margin-bottom: 0;
        }
        .reframe-col {
          background: var(--bg-card);
          border: 1px solid var(--border);
          border-radius: 24px;
          padding: 36px 32px;
        }
        .reframe-col.parent-col {
          background: rgba(249,115,22,0.05);
          border-color: rgba(249,115,22,0.2);
        }
        .reframe-col-label {
          font-size: 12px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 1px;
          color: var(--text-faint);
          margin-bottom: 24px;
        }
        .reframe-col.parent-col .reframe-col-label {
          color: var(--orange);
        }
        .reframe-row {
          display: flex;
          align-items: flex-start;
          gap: 14px;
          padding: 16px 0;
          border-bottom: 1px solid var(--border);
        }
        .reframe-row:last-child { border-bottom: none; }
        .reframe-icon { font-size: 22px; flex-shrink: 0; margin-top: 2px; }
        .reframe-content h4 {
          font-family: var(--serif);
          font-size: 16px;
          font-weight: 600;
          color: var(--text);
          margin-bottom: 4px;
        }
        .reframe-content p {
          font-size: 13px;
          color: var(--text-faint);
          line-height: 1.55;
        }

        /* ── CARD GRID (tools) ── */
        .tools-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 16px;
        }
        .tool-card {
          background: var(--bg-card);
          border: 1px solid var(--border);
          border-radius: 22px;
          padding: 28px 24px;
          transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
          cursor: default;
        }
        .tool-card:hover {
          background: rgba(249,115,22,0.05);
          border-color: rgba(249,115,22,0.25);
          transform: translateY(-6px) scale(1.01);
          box-shadow: 0 16px 40px rgba(249,115,22,0.08);
        }
        .tool-icon { font-size: 34px; margin-bottom: 14px; }
        .tool-card h3 {
          font-family: var(--serif);
          font-size: 17px;
          font-weight: 600;
          color: var(--text);
          margin-bottom: 8px;
        }
        .tool-card p {
          font-size: 13px;
          color: var(--text-faint);
          line-height: 1.6;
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
          background: radial-gradient(ellipse 80% 100% at 50% 0%, rgba(249,115,22,0.04), transparent 70%);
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
          background: var(--orange);
          border-radius: 50%;
          box-shadow: 0 0 10px rgba(249,115,22,0.4);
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
        .step:hover { border-color: rgba(249,115,22,0.3); }
        .step-number {
          font-family: var(--serif);
          font-style: italic;
          font-size: 52px;
          font-weight: 600;
          color: rgba(249,115,22,0.15);
          line-height: 1;
          margin-bottom: 20px;
          transition: color 0.2s;
        }
        .step:hover .step-number { color: rgba(249,115,22,0.35); }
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

        /* ── THE REAL STORY ── */
        .honest-block {
          max-width: 780px;
          margin: 0 auto;
        }
        .honest-inner {
          background: rgba(249,115,22,0.05);
          border: 1px solid rgba(249,115,22,0.2);
          border-radius: 28px;
          padding: 52px 60px;
          text-align: center;
          position: relative;
        }
        .honest-mark {
          font-size: 36px;
          margin-bottom: 24px;
          filter: drop-shadow(0 0 12px rgba(249,115,22,0.4));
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
          color: var(--orange);
          letter-spacing: 0.3px;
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
          background: rgba(249,115,22,0.05);
          border-color: rgba(249,115,22,0.3);
          box-shadow: 0 0 48px rgba(249,115,22,0.06);
        }
        .pricing-badge {
          display: inline-block;
          background: var(--orange);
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
          color: var(--orange);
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
          color: var(--orange);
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
          background: var(--orange);
          color: white;
          box-shadow: 0 0 24px rgba(249,115,22,0.3);
        }
        .btn-pricing.primary:hover {
          box-shadow: 0 0 36px rgba(249,115,22,0.45);
          transform: translateY(-1px);
        }
        .btn-pricing.secondary {
          background: transparent;
          border: 1px solid var(--border);
          color: var(--text-dim);
        }
        .btn-pricing.secondary:hover {
          border-color: rgba(249,115,22,0.3);
          color: var(--text);
        }

        /* ── FAQ ── */
        .faq-list {
          max-width: 680px;
          margin: 0 auto;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .faq-item {
          background: var(--bg-card);
          border: 1px solid var(--border);
          border-radius: 16px;
          padding: 24px 28px;
          transition: border-color 0.2s;
        }
        .faq-item:hover { border-color: rgba(249,115,22,0.2); }
        .faq-q {
          font-family: var(--serif);
          font-size: 17px;
          font-weight: 600;
          color: var(--text);
          margin-bottom: 10px;
        }
        .faq-a {
          font-size: 15px;
          color: var(--text-dim);
          line-height: 1.65;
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
          background: radial-gradient(ellipse 60% 80% at 50% 40%, rgba(249,115,22,0.05), transparent 70%);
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
        .final-cta h2 span { color: var(--orange); }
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

          .reframe-grid { grid-template-columns: 1fr; }
          .tools-grid { grid-template-columns: repeat(2, 1fr); }
          .steps-grid { grid-template-columns: 1fr; gap: 16px; }
          .pricing-grid { grid-template-columns: 1fr; max-width: 420px; }
          .promise-points { gap: 20px; }

          footer { flex-direction: column; align-items: flex-start; padding: 32px 24px; }
          .final-cta { padding: 0 24px 80px; }
          .honest-inner { padding: 36px 28px; }
        }

        @media (max-width: 480px) {
          .tools-grid { grid-template-columns: 1fr; }
          .tool-card { padding: 22px 18px; }
        }
      `}</style>

      {/* Ambient background */}
      <div className="ambient" />

      {/* ── HEADER ── */}
      <header className={`site-header${scrolled ? ' scrolled' : ''}`}>
        <Link href="/" className="logo">
          <div className="logo-mark">📚</div>
          My Teachers Toolbox
        </Link>

        <nav className="header-nav">
          <a href="#what-you-get">What You Get</a>
          <a href="#how-it-works">How It Works</a>
          <a href="#pricing">Pricing</a>
          <Link
            href="/login"
            style={{
              color: 'var(--text-dim)',
              textDecoration: 'none',
              fontSize: '15px',
              fontWeight: '500',
              padding: '8px 14px',
            }}
          >
            Sign In
          </Link>
          <Link href="/signup" className="btn-nav">
            Try It Free
          </Link>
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
        <a href="#what-you-get" onClick={() => setMenuOpen(false)}>What You Get</a>
        <a href="#how-it-works" onClick={() => setMenuOpen(false)}>How It Works</a>
        <a href="#pricing" onClick={() => setMenuOpen(false)}>Pricing</a>
        <Link
          href="/login"
          style={{
            color: 'var(--text-dim)',
            textDecoration: 'none',
            fontSize: '17px',
            fontWeight: '500',
            padding: '12px 0',
            borderBottom: '1px solid var(--border)',
          }}
          onClick={() => setMenuOpen(false)}
        >
          Sign In
        </Link>
        <Link
          href="/signup"
          style={{
            background: 'var(--orange)',
            color: 'white',
            textAlign: 'center',
            padding: '14px',
            borderRadius: '12px',
            marginTop: '8px',
            fontWeight: '600',
            textDecoration: 'none',
            display: 'block',
          }}
          onClick={() => setMenuOpen(false)}
        >
          Try It Free
        </Link>
      </div>

      <div className="page">

        {/* ── HERO ── */}
        <section className="hero">
          <div className="hero-badge">✦ The tool teachers use — now for you</div>
          <h1>
            Your child&apos;s teacher has<br />
            a <em>secret weapon.</em><br />
            <span className="accent-blue">Now you do too.</span>
          </h1>
          <p className="hero-sub">
            My Teachers Toolbox was built for real K–5 classrooms by a real teacher.
            Every tool in it came from an actual problem. Now parents can use the same
            system — to support learning at home, through summer, and beyond.
          </p>
          <div className="hero-ctas">
            <Link href="/signup" className="btn-primary">Try it free for 14 days →</Link>
            <a href="#what-you-get" className="btn-ghost">See what&apos;s inside ›</a>
          </div>
          <p className="hero-note">14-day free trial &nbsp;·&nbsp; No credit card needed &nbsp;·&nbsp; Cancel any time</p>
        </section>

        {/* ── SCROLLING TRUST CHIPS ── */}
        <div className="trust-bar">
          <div className="trust-track">
            {[
              ['📅', 'Weekly Learning Plans'],
              ['🚨', 'Backup Day Ideas'],
              ['💌', 'School Communication'],
              ['📊', 'Progress Tracking'],
              ['🧘', 'Social-Emotional Tools'],
              ['🎯', 'Standards-Aligned'],
              ['📰', 'Weekly Newsletters'],
              ['⏰', 'Time-Saving Shortcuts'],
              ['🗣️', 'Conference Prep'],
              ['🌐', 'Translation Tools'],
              ['📋', 'Activity Plans'],
              ['🏥', 'Health Log'],
              ['📅', 'Weekly Learning Plans'],
              ['🚨', 'Backup Day Ideas'],
              ['💌', 'School Communication'],
              ['📊', 'Progress Tracking'],
              ['🧘', 'Social-Emotional Tools'],
              ['🎯', 'Standards-Aligned'],
              ['📰', 'Weekly Newsletters'],
              ['⏰', 'Time-Saving Shortcuts'],
              ['🗣️', 'Conference Prep'],
              ['🌐', 'Translation Tools'],
              ['📋', 'Activity Plans'],
              ['🏥', 'Health Log'],
            ].map(([icon, label], i) => (
              <div key={i} className="trust-chip">
                <span className="chip-icon">{icon}</span>
                {label}
              </div>
            ))}
          </div>
        </div>

        {/* ── REFRAME: WHAT TEACHERS USE / WHAT PARENTS GET ── */}
        <section id="what-you-get" className="section reveal">
          <div className="section-eyebrow">Built for classrooms. Perfect for home.</div>
          <h2 className="section-heading">
            What teachers use every day —<br />
            <em>translated for you.</em>
          </h2>
          <p className="section-body">
            Every tool was designed by a 20-year elementary teacher.
            None of it requires a teaching degree to use. It just works.
          </p>
          <div className="reframe-grid">
            <div className="reframe-col">
              <div className="reframe-col-label">What teachers use it for</div>
              {[
                { icon: '📅', title: 'Week Planner', desc: 'Planning a full week of standards-aligned lessons in minutes.' },
                { icon: '🚨', title: 'Emergency Toolkit', desc: 'Sub plans and behavior support for unexpected classroom moments.' },
                { icon: '🧘', title: 'SEL Support', desc: 'Check-ins, calming strategies, and emotional support tools.' },
                { icon: '📊', title: 'Assessment Tools', desc: 'Rubric generators, grade calculators, and data prep.' },
                { icon: '💌', title: 'Parent Communication', desc: 'Professional email drafts, newsletters, and conference kits.' },
              ].map((item, i) => (
                <div key={i} className="reframe-row">
                  <span className="reframe-icon">{item.icon}</span>
                  <div className="reframe-content">
                    <h4>{item.title}</h4>
                    <p>{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="reframe-col parent-col">
              <div className="reframe-col-label">How parents use it at home</div>
              {[
                { icon: '📅', title: 'Weekly Learning Schedule', desc: 'Build a structured week of activities tailored to your child\'s grade — no guesswork.' },
                { icon: '🚨', title: 'Rainy Day Rescue', desc: 'Instantly generate enrichment activities when plans fall through or screens need to go off.' },
                { icon: '🧘', title: 'Emotional Check-Ins', desc: 'Tools to talk about big feelings, manage energy, and build resilience — together.' },
                { icon: '📊', title: 'Track Progress', desc: 'Simple ways to see what your child is learning and where they might need extra support.' },
                { icon: '💌', title: 'Talk to Teachers Confidently', desc: 'Walk into every conference and write every school email with clarity and confidence.' },
              ].map((item, i) => (
                <div key={i} className="reframe-row">
                  <span className="reframe-icon">{item.icon}</span>
                  <div className="reframe-content">
                    <h4>{item.title}</h4>
                    <p>{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── TOOLS FOR PARENTS ── */}
        <section className="section reveal">
          <div className="section-eyebrow">50+ tools, one login</div>
          <h2 className="section-heading">Everything a <em>great home</em> needs.</h2>
          <p className="section-body">
            You don&apos;t need to be a teacher. You just need a good system.
            Here&apos;s what&apos;s waiting for you inside.
          </p>
          <div className="tools-grid">
            {[
              {
                icon: '📅',
                title: 'Weekly Learning Plans',
                desc: 'AI-generated activity plans built around your child\'s grade level. Structured, educational, and actually fun.',
              },
              {
                icon: '🎯',
                title: 'Standards-Aligned Activities',
                desc: 'Everything connects to what your child is learning in school — so you\'re reinforcing, not confusing.',
              },
              {
                icon: '🧘',
                title: 'Social & Emotional Tools',
                desc: 'Check-ins, calming activities, and conversations that help kids process their feelings — not just get through them.',
              },
              {
                icon: '📋',
                title: 'Activity Library',
                desc: 'Never stare at a blank screen wondering what to do. Hundreds of age-appropriate activities, ready to go.',
              },
              {
                icon: '💌',
                title: 'School Communication',
                desc: 'Email templates for everything — permission slips, teacher questions, conference follow-ups. Drafted in seconds.',
              },
              {
                icon: '🗣️',
                title: 'Conference Prep',
                desc: 'Walk into every parent-teacher meeting knowing exactly what to ask, what to say, and what to listen for.',
              },
              {
                icon: '📰',
                title: 'Home Newsletters',
                desc: 'Create a weekly family recap of what your child learned — great for grandparents and keeping everyone in the loop.',
              },
              {
                icon: '🌐',
                title: 'Translation Tools',
                desc: 'Communicate clearly in the language that feels most comfortable — for parents and kids both.',
              },
              {
                icon: '⏰',
                title: 'Time Savers',
                desc: 'Every tool is built to save you time, not create more work. Quick, complete, and ready the moment you need it.',
              },
            ].map((item, i) => (
              <div key={i} className="tool-card">
                <div className="tool-icon">{item.icon}</div>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── PROMISE STRIP ── */}
        <div className="promise-strip reveal">
          <h2 className="section-heading">You don&apos;t need a <em>teaching degree.</em></h2>
          <p className="section-body">
            If a classroom of 30 kids can work with it, one child at home is easy.
            Everything is set up and ready the moment you sign in.
          </p>
          <div className="promise-points">
            {[
              'Ready in 5 minutes',
              'No training needed',
              'Built for busy parents',
              '14-day free trial',
              'Cancel any time',
            ].map((p) => (
              <span key={p} className="promise-point">
                <span className="promise-dot" />
                {p}
              </span>
            ))}
          </div>
        </div>

        {/* ── HOW IT WORKS ── */}
        <section id="how-it-works" className="section reveal">
          <div className="section-eyebrow">How it works</div>
          <h2 className="section-heading">Up and running in <em>minutes.</em></h2>
          <p className="section-body">
            No tutorials, no setup calls, no complicated onboarding. Three steps and you&apos;re in.
          </p>
          <div className="steps-grid">
            {[
              {
                n: '01',
                title: 'Create your account',
                body: "Sign up free in under a minute. Tell us your child's grade level and you're done. The whole toolbox configures itself around them.",
              },
              {
                n: '02',
                title: 'Walk right in',
                body: "Your dashboard is ready immediately. Weekly planner, activity library, communication tools — everything is organized and waiting.",
              },
              {
                n: '03',
                title: 'Feel the difference',
                body: "Build a week of learning activities. Draft that email to the teacher. Prep for the conference. Hours of searching — gone. Every single week.",
              },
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
                My wife Criste has been teaching elementary school for over 20 years.
                Every single tool in this toolbox came from a real problem she faced
                in a real classroom. She still uses it every day. We built it because
                we wanted something that actually helps — not something that looks
                good in a demo. That same care is here for you, too.
              </p>
              <div className="honest-sig">— Chris &amp; Criste Allen</div>
            </div>
          </div>
        </section>

        {/* ── PRICING ── */}
        {/* One plan, two billing cadences. The feature list is repeated in both
            cards on purpose — seeing it twice, identical, is the clearest way to
            say that yearly buys nothing extra beyond a lower price. */}
        <section id="pricing" className="section reveal">
          <div className="section-eyebrow">Pricing</div>
          <h2 className="section-heading">Simple, honest <em>pricing.</em></h2>
          <p className="section-body">
            One plan, two ways to pay — and they include exactly the same thing.
            Try everything free for 14 days. No credit card needed. No surprises.
          </p>
          <div className="pricing-grid">
            <div className="pricing-card">
              <h3>Monthly</h3>
              <div className="pricing-price">
                <span className="price-amount">{BILLING_OPTIONS.monthly.price}</span>
                <span className="price-period">/month</span>
              </div>
              <div className="pricing-trial">Start with a 14-day free trial</div>
              <ul className="pricing-features">
                <li>Unlimited AI activity plans</li>
                <li>Full activity &amp; learning library</li>
                <li>Standards search &amp; alignment</li>
                <li>Social-emotional tools</li>
                <li>Downloadable materials &amp; PDF exports</li>
                <li>Newsletter &amp; email builder</li>
                <li>Translation tools</li>
                <li>Priority support</li>
              </ul>
              <Link href="/signup" className="btn-pricing secondary">
                Start Free Trial
              </Link>
            </div>
            <div className="pricing-card featured">
              <div className="pricing-badge">Save {formatCents(YEARLY_SAVINGS_CENTS)}</div>
              <h3>Yearly</h3>
              <div className="pricing-price">
                <span className="price-amount">{BILLING_OPTIONS.yearly.price}</span>
                <span className="price-period">/year</span>
              </div>
              <div className="pricing-trial">Start with a 14-day free trial</div>
              <ul className="pricing-features">
                <li>Unlimited AI activity plans</li>
                <li>Full activity &amp; learning library</li>
                <li>Standards search &amp; alignment</li>
                <li>Social-emotional tools</li>
                <li>Downloadable materials &amp; PDF exports</li>
                <li>Newsletter &amp; email builder</li>
                <li>Translation tools</li>
                <li>Priority support</li>
              </ul>
              <Link href="/signup" className="btn-pricing primary">
                Start Free Trial
              </Link>
            </div>
          </div>
          <p className="section-body">
            Yearly costs {formatCents(YEARLY_SAVINGS_CENTS)} less than twelve monthly
            payments — handy if you&apos;d rather not pay through the summer.
          </p>
        </section>

        {/* ── FAQ ── */}
        <section className="section reveal">
          <div className="section-eyebrow">Questions</div>
          <h2 className="section-heading">Things parents <em>usually ask.</em></h2>
          <p className="section-body">
            Honest answers. No marketing spin.
          </p>
          <div className="faq-list">
            {[
              {
                q: "Do I need a teaching background to use this?",
                a: "Not at all. The whole point is that you don't. Everything is written in plain language, pre-built, and ready to use. If you can send an email and follow a recipe, you can use this.",
              },
              {
                q: "Is this the same app teachers use?",
                a: "Yes — exactly the same. No watered-down version. The same tools a real classroom teacher uses every day are available to you. We've just written this page to explain what they mean for parents.",
              },
              {
                q: "Will this actually help over summer?",
                a: "Summer slide is real — kids can lose months of learning progress during break. Having a simple, structured routine with good activities makes a big difference. This makes building that routine easy.",
              },
              {
                q: "What age or grade is this for?",
                a: "My Teachers Toolbox is built around K–5 (kindergarten through 5th grade). You tell us your child's grade when you sign up, and the tools adjust accordingly.",
              },
              {
                q: "Can I cancel if it's not for me?",
                a: "Yes, any time. No questions, no hoops to jump through. You can also try everything free for 14 days before you're ever charged a cent.",
              },
            ].map((item, i) => (
              <div key={i} className="faq-item">
                <div className="faq-q">{item.q}</div>
                <div className="faq-a">{item.a}</div>
              </div>
            ))}
          </div>
        </section>

        {/* ── FINAL CTA ── */}
        <section className="final-cta reveal">
          <h2>
            Your child deserves<br />
            <span>your best.</span>
          </h2>
          <p>
            And your best just got a whole lot easier.
          </p>
          <Link href="/signup" className="btn-primary">
            Start Free — No Credit Card
          </Link>
          <p className="final-note">
            14-day free trial &nbsp;·&nbsp; Cancel any time &nbsp;·&nbsp; No credit card required
          </p>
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
    </>
  )
}
