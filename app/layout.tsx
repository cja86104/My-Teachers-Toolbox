import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { Analytics } from "@vercel/analytics/next";

const inter = Inter({ subsets: ["latin"] });

const BASE_URL = "https://myteacherstoolbox.com";

/**
 * Root metadata defaults.
 *
 * metadataBase anchors every relative URL used anywhere in the app's
 * metadata (canonical links, Open Graph/Twitter image paths, etc.) to
 * https://myteacherstoolbox.com. Without it, pages that don't set their
 * own metadataBase (most legal/utility pages) fall back to
 * http://localhost:3000 at build time, which is wrong in production.
 * Pages that already set their own metadataBase (home, /parents, /demo)
 * are unaffected — a segment's own value always wins over this default.
 *
 * openGraph/twitter here are deliberately minimal — no title, description,
 * url, or images. Next.js falls back to a page's own top-level `title`/
 * `description` for og:title/og:description when a segment's openGraph
 * object doesn't set them, so every page keeps its own correct title
 * automatically. type/locale/siteName/card just fill in the parts that
 * would otherwise be missing on the ~7 pages (contact, privacy, terms,
 * refund, help, faq, signup) that don't define their own openGraph block
 * at all. The actual preview image comes from app/opengraph-image.tsx /
 * app/twitter-image.tsx (a separate Next.js file convention that applies
 * site-wide on its own, so it isn't affected by whether a page defines
 * its own `openGraph` object).
 *
 * Deliberately NOT doing a title.template here: every existing page
 * already appends " | My Teachers Toolbox" (or " - My Teachers Toolbox")
 * to its own title by hand. Adding a template on top would double it up
 * ("Contact Us | My Teachers Toolbox | My Teachers Toolbox").
 */
export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: "My Teachers Toolbox - Complete New Teacher Survival System",
  description:
    "AI-powered platform that guides new elementary teachers through every aspect of their overwhelming day",
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "My Teachers Toolbox",
    // Explicit, not inferred: Facebook's Sharing Debugger flags og:image as
    // an "Inferred Property" warning unless an image is named directly in
    // the resolved openGraph object — the opengraph-image.tsx file
    // convention generates the image itself, but doesn't reliably satisfy
    // that check on its own, so it's named here too. Pages that define
    // their own `openGraph` object (home, /parents, /schools, /demo,
    // /our-story, /student-data, /accessibility, every blog post) repeat
    // this same block, because a segment's own openGraph object replaces
    // this default rather than merging with it.
    images: [
      {
        url: `${BASE_URL}/opengraph-image`,
        width: 1200,
        height: 630,
        alt: "My Teachers Toolbox — AI Lesson Plans & Survival System for Teachers",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: [`${BASE_URL}/opengraph-image`],
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  // Matches the hero section's background (#0a0f1e) so mobile browser
  // chrome (Android address bar, iOS status bar tint) reads as part of
  // the page instead of default white/gray.
  themeColor: '#0a0f1e',
};

/**
 * Sitewide Organization structured data.
 *
 * Rendered once here instead of once per page, so every page on the site
 * carries the same entity declaration. This is what lets Google associate
 * the domain with a single named organization instead of treating every
 * page as an anonymous document — it's also what several individual pages
 * were already referencing as `publisher`/`author` (e.g. the blog post
 * Article schema, the SoftwareApplication schema on the homepage) without
 * there being a single canonical Organization declaration anywhere. No
 * `sameAs` (social profile links) included — none are confirmed, and
 * listing unverified profile URLs would misrepresent the brand's actual
 * social presence.
 */
const organizationJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'My Teachers Toolbox',
  url: BASE_URL,
  logo: `${BASE_URL}/icon-512`,
  description:
    'AI-powered platform that guides new elementary teachers through every aspect of their overwhelming day',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className} suppressHydrationWarning>
        <script
          type="application/ld+json"
          // eslint-disable-next-line react/no-danger -- JSON-LD structured data is a documented Next.js pattern; payload is a static, server-controlled object literal with no user input. See https://nextjs.org/docs/app/guides/json-ld
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        {children}
        <Toaster />
        <Analytics />
      </body>
    </html>
  );
}
