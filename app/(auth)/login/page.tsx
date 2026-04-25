import { Metadata } from "next";
import Link from "next/link";
import { BookOpen } from "lucide-react";
import { LoginForm } from "@/components/auth/login-form";

/**
 * Login page metadata.
 *
 * SEO POSTURE: noindex
 *   Login pages are functional, not informational. They have no value as
 *   search results — anyone landing on /login from Google search has
 *   already bypassed the marketing context that explains what the product
 *   is. They also tend to outrank the landing page on branded queries
 *   because login pages accumulate inbound links faster (every "Sign In"
 *   link in marketing materials, footers, embedded widgets, and bookmarks
 *   counts as a link signal). The combination is bad: login wins on
 *   "my teachers toolbox" search → user lands on a login form → user
 *   bounces because they don't know what they're being asked to log into.
 *
 *   Setting `robots: { index: false, follow: true }` tells Google to drop
 *   /login from its search index while continuing to follow links on the
 *   page (the link to /signup, the brand link to /). That preserves
 *   PageRank flow internally without the page itself appearing in
 *   results. Bookmarking /login still works for users — that path is
 *   purely about search visibility.
 *
 * SITEMAP COORDINATION
 *   /login was also removed from app/sitemap.ts. Sitemaps are crawl
 *   hints — there is no point asking Google to crawl a page we
 *   immediately tell it not to index.
 */
export const metadata: Metadata = {
  title: "Login - My Teachers Toolbox",
  description: "Sign in to your My Teachers Toolbox account.",
  robots: {
    index: false,
    follow: true,
    googleBot: {
      index: false,
      follow: true,
    },
  },
};

export default function LoginPage() {
  return (
    <div className="container flex h-screen w-screen flex-col items-center justify-center">
      <div className="mx-auto flex w-full flex-col justify-center space-y-6 sm:w-[350px]">
        <div className="flex flex-col space-y-2 text-center">
          <Link
            href="/"
            className="flex items-center justify-center gap-2 mb-6"
          >
            <BookOpen className="h-6 w-6" />
            <span className="font-bold text-xl">My Teachers Toolbox</span>
          </Link>
          <h1 className="text-2xl font-semibold tracking-tight">
            Welcome back
          </h1>
          <p className="text-sm text-muted-foreground">
            Enter your email to sign in to your account
          </p>
        </div>
        <LoginForm />
        <p className="px-8 text-center text-sm text-muted-foreground">
          <Link
            href="/signup"
            className="hover:text-brand underline underline-offset-4"
          >
            Don&apos;t have an account? Sign Up
          </Link>
        </p>
      </div>
    </div>
  );
}
