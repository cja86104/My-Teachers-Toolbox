/**
 * Shared visual for every generated brand image: the Open Graph / Twitter
 * share card (app/opengraph-image.tsx, app/twitter-image.tsx), the apple
 * touch icon (app/apple-icon.tsx), and the PWA manifest icons
 * (app/icon-192/route.tsx, app/icon-512/route.tsx).
 *
 * There is no logo image file anywhere in this repo — the mark shown in
 * the site header (app/_landing/Logo.tsx) is drawn with CSS, not a PNG/SVG.
 * This recreates that same mark (sky-500 rounded square, white bar near
 * the top, dark bar near the bottom) using the constrained inline-style
 * subset that @vercel/og's ImageResponse supports, so every generated
 * brand image matches what's actually on the live site instead of
 * introducing a new, separate visual identity.
 *
 * Kept in one place so a future palette/logo change only needs one edit.
 */

const NAVY = '#0a0f1e'
const SKY = '#0ea5e9'
const SKY_LIGHT = '#38bdf8'
const SLATE_300 = '#cbd5e1'

/**
 * The logo mark alone — a rounded sky-500 square with the two bars.
 * Used standalone for icon.tsx / apple-icon.tsx / manifest icons, and
 * inline (smaller) inside the full share-card layout below.
 */
export function BrandMark({ size }: { size: number }) {
  return (
    <div
      style={{
        display: 'flex',
        position: 'relative',
        width: size,
        height: size,
        borderRadius: size * 0.22,
        backgroundColor: SKY,
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: size * 0.22,
          right: size * 0.22,
          top: size * 0.22,
          height: Math.max(2, size * 0.07),
          borderRadius: size * 0.035,
          backgroundColor: 'rgba(255,255,255,0.92)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: size * 0.25,
          right: size * 0.25,
          bottom: size * 0.22,
          height: Math.max(3, size * 0.2),
          borderRadius: size * 0.045,
          backgroundColor: NAVY,
        }}
      />
    </div>
  )
}

/**
 * Full 1200x630 share-card layout: brand mark + wordmark + tagline, on
 * the site's dark navy background. Used by both opengraph-image.tsx and
 * twitter-image.tsx (Twitter's summary_large_image card uses the same
 * 1200x630 aspect ratio, so one layout covers both).
 */
export function ShareCard() {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        width: '100%',
        height: '100%',
        backgroundColor: NAVY,
        padding: '80px 96px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
        <BrandMark size={84} />
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', fontSize: 40, fontWeight: 700, color: '#ffffff' }}>
            My Teachers Toolbox
          </div>
          <div
            style={{
              display: 'flex',
              marginTop: 6,
              fontSize: 18,
              fontWeight: 600,
              letterSpacing: 4,
              color: SKY_LIGHT,
            }}
          >
            K&ndash;5
          </div>
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          marginTop: 56,
          fontSize: 52,
          lineHeight: 1.15,
          fontWeight: 700,
          color: '#ffffff',
          maxWidth: 920,
        }}
      >
        AI lesson plans & a survival system for elementary teachers.
      </div>

      <div
        style={{
          display: 'flex',
          marginTop: 28,
          fontSize: 26,
          color: SLATE_300,
        }}
      >
        Sub plans, parent emails, and emergency tools &mdash; handled in seconds.
      </div>
    </div>
  )
}
