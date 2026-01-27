import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { GoogleAnalytics } from "@/components/analytics/GoogleAnalytics";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "My Teachers Toolbox - AI Lesson Plans & Emergency Sub Plans for Teachers",
  description:
    "Save 5-10 hours every week with AI-powered lesson plans in 90 seconds. Emergency sub plans, behavior plans, parent emails, IEP tracking, and 50+ tools built for teachers.",
  keywords: [
    "teacher tools",
    "lesson plan generator",
    "AI lesson plans",
    "sub plans",
    "emergency sub plans",
    "teacher planning",
    "elementary teacher",
    "classroom management",
    "teacher resources",
  ],
  authors: [{ name: "My Teachers Toolbox" }],
  creator: "My Teachers Toolbox",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://myteacherstoolbox.com",
    siteName: "My Teachers Toolbox",
    title: "My Teachers Toolbox - AI Lesson Plans in 90 Seconds",
    description:
      "Stop drowning in teacher tasks. AI-powered lesson plans, emergency sub plans, and 50+ tools that actually understand what teachers need.",
    images: [
      {
        url: "https://myteacherstoolbox.com/og-image.png",
        width: 1200,
        height: 630,
        alt: "My Teachers Toolbox - Save hours every week",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "My Teachers Toolbox - AI Lesson Plans in 90 Seconds",
    description:
      "Stop drowning in teacher tasks. AI-powered lesson plans, emergency sub plans, and 50+ tools for teachers.",
    images: ["https://myteacherstoolbox.com/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="icon" href="/favicon.ico" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <meta name="theme-color" content="#f97316" />
      </head>
      <body className={inter.className}>
        <GoogleAnalytics measurementId="G-LBELSYZPEC" />
        {children}
        <Toaster />
      </body>
    </html>
  );
}
