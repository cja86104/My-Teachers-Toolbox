import { ImageResponse } from 'next/og'
import { BrandMark } from '@/lib/seo/og-image-content'

export const runtime = 'edge'
export const size = { width: 180, height: 180 }
export const contentType = 'image/png'

export default async function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '100%',
          height: '100%',
          backgroundColor: '#0a0f1e',
        }}
      >
        <BrandMark size={132} />
      </div>
    ),
    { ...size }
  )
}
