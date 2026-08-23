import { MetadataRoute } from 'next'

/**
 * PWA / home-screen manifest.
 *
 * Auto-detected by Next.js and linked into <head> as
 * <link rel="manifest" href="/manifest.webmanifest">. Governs what shows
 * up if a teacher adds the site to their phone's home screen (icon, name,
 * launch behavior) and is also one of the signals mobile search results
 * use to decide whether a site is "app-like."
 *
 * Icons point at app/icon-192/route.ts and app/icon-512/route.ts, which
 * render the same brand mark used everywhere else (see
 * lib/seo/og-image-content.tsx) since no logo image file exists in the repo.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'My Teachers Toolbox',
    short_name: 'MTT',
    description:
      'AI-powered lesson planning and classroom management platform built for elementary (K-5) teachers.',
    start_url: '/',
    display: 'standalone',
    background_color: '#0a0f1e',
    theme_color: '#0a0f1e',
    icons: [
      {
        src: '/icon-192',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/icon-512',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
  }
}
