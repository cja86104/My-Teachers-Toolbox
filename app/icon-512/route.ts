import { createElement } from 'react'
import { ImageResponse } from 'next/og'
import { BrandMark } from '@/lib/seo/og-image-content'

// PWA manifest icon (512x512). Referenced directly by app/manifest.ts.
// Not a Next.js file-metadata convention name (that's `icon.tsx` /
// `apple-icon.tsx`), just a plain Route Handler that renders a PNG so the
// manifest has a real image URL to point at.
export const runtime = 'edge'

const SIZE = 512

export async function GET() {
  return new ImageResponse(
    createElement(
      'div',
      {
        style: {
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '100%',
          height: '100%',
          backgroundColor: '#0a0f1e',
        },
      },
      createElement(BrandMark, { size: Math.round(SIZE * 0.73) })
    ),
    { width: SIZE, height: SIZE }
  )
}
