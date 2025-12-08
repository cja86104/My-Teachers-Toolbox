import { Button } from '@/components/ui/button'
import { BookOpen, Calendar, FileText, Sparkles } from 'lucide-react'
import Link from 'next/link'

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <BookOpen className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold">My Teachers Toolbox</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/login">
              <Button variant="ghost">Sign In</Button>
            </Link>
            <Link href="/signup">
              <Button>Get Started</Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <section className="container mx-auto px-4 py-24 text-center">
          <div className="mx-auto max-w-3xl space-y-6">
            <h1 className="text-5xl font-bold tracking-tight">
              Complete Lesson Plans in{' '}
              <span className="text-primary">20 Minutes</span>
            </h1>
            <p className="text-xl text-muted-foreground">
              AI-powered lesson planning system built specifically for elementary teachers.
              Get your entire week planned with differentiated materials, bell ringers, and everything you need.
            </p>
            <div className="flex justify-center gap-4 pt-4">
              <Link href="/signup">
                <Button size="lg">
                  Start Planning Free
                </Button>
              </Link>
              <Link href="/login">
                <Button size="lg" variant="outline">
                  Sign In
                </Button>
              </Link>
            </div>
          </div>
        </section>

        <section className="border-t bg-secondary/50 py-24">
          <div className="container mx-auto px-4">
            <h2 className="mb-12 text-center text-3xl font-bold">
              Everything You Need, Already Done
            </h2>
            <div className="grid gap-8 md:grid-cols-3">
              <div className="space-y-3 rounded-lg border bg-card p-6">
                <Calendar className="h-10 w-10 text-primary" />
                <h3 className="text-xl font-semibold">Complete Week Plans</h3>
                <p className="text-muted-foreground">
                  Full 5-day lesson plans with every subject, every day. Bell ringers, morning circles, transitions, and more.
                </p>
              </div>
              <div className="space-y-3 rounded-lg border bg-card p-6">
                <FileText className="h-10 w-10 text-primary" />
                <h3 className="text-xl font-semibold">Differentiated Materials</h3>
                <p className="text-muted-foreground">
                  Automatic differentiation for below, on-level, and above students. Printables ready to download.
                </p>
              </div>
              <div className="space-y-3 rounded-lg border bg-card p-6">
                <Sparkles className="h-10 w-10 text-primary" />
                <h3 className="text-xl font-semibold">SEL Integration</h3>
                <p className="text-muted-foreground">
                  Daily bell ringers, morning circles, and closing activities focused on social-emotional learning.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="py-24">
          <div className="container mx-auto px-4 text-center">
            <h2 className="mb-6 text-3xl font-bold">
              Built for Elementary Teachers, By Teachers
            </h2>
            <p className="mx-auto mb-8 max-w-2xl text-lg text-muted-foreground">
              We understand pacing guides, standards, and the reality of classroom teaching.
              This isn't generic AI - it's designed specifically for K-5 classrooms.
            </p>
            <Link href="/signup">
              <Button size="lg">
                Try It Free Today
              </Button>
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t py-8">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>&copy; 2024 My Teachers Toolbox. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}