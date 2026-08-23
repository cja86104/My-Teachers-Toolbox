import { ImageResponse } from 'next/og'
import { ShareCard } from '@/lib/seo/og-image-content'

export const runtime = 'edge'
export const alt = 'My Teachers Toolbox — AI Lesson Plans & Survival System for Teachers'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default async function Image() {
  return new ImageResponse(<ShareCard />, { ...size })
}
