import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { BookOpen, Calendar, Users, Zap, AlertCircle, MessageSquare, Sparkles, CheckCircle } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'

export default async function HomePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-950 via-rose-950 to-purple-950">
      {/* Navigation */}
      <nav className="border-b border-orange-800/30 backdrop-blur-sm bg-slate-950/30 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-gradient-to-br from-orange-500 to-purple-600">
              <BookOpen className="h-5 w-5 text-white" />
            </div>
            <span className="font-bold text-xl bg-gradient-to-r from-orange-300 to-purple-300 bg-clip-text text-transparent">
              My Teachers Toolbox
            </span>
          </div>
          <div className="flex gap-3">
            {user ? (
              <>
                <Button variant="ghost" asChild className="hover:bg-orange-900/20 text-orange-100">
                  <Link href="/dashboard">Dashboard</Link>
                </Button>
                <form action="/api/auth/signout" method="POST">
                  <Button variant="ghost" type="submit" className="hover:bg-orange-900/20 text-orange-100">Sign Out</Button>
                </form>
              </>
            ) : (
              <>
                <Button variant="ghost" asChild className="hover:bg-orange-900/20 text-orange-100">
                  <Link href="/login">Login</Link>
                </Button>
                <Button asChild className="bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white">
                  <Link href="/signup">Get Started Free</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </nav>

      <main className="container mx-auto px-4 py-20">
        {/* Hero Section */}
        <div className="max-w-5xl mx-auto text-center space-y-8 mb-24">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-orange-500/20 to-purple-500/20 border border-orange-400/30 mb-4">
            <Sparkles className="h-4 w-4 text-orange-300" />
            <span className="text-sm text-orange-100">The Complete New Teacher Survival System</span>
          </div>

          <h1 className="text-6xl md:text-7xl font-bold tracking-tight">
            <span className="bg-gradient-to-r from-orange-200 to-rose-200 bg-clip-text text-transparent">
              Stop Drowning in
            </span>
            <br />
            <span className="bg-gradient-to-r from-orange-400 via-rose-400 to-purple-400 bg-clip-text text-transparent">
              Lesson Planning
            </span>
          </h1>
                    
          <p className="text-xl text-orange-100/80 max-w-3xl mx-auto leading-relaxed">
            AI-powered minute-by-minute guidance for new elementary teachers. 
            Not another boring planner—<span className="text-orange-300 font-semibold">actual classroom survival tools</span> that work.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <Button size="lg" asChild className="text-lg px-8 py-6 bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 shadow-lg shadow-orange-500/30 text-white">
              <Link href="/signup">
                Start Free Trial
                <Sparkles className="ml-2 h-5 w-5" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild className="text-lg px-8 py-6 border-orange-400/30 hover:bg-orange-900/20 text-orange-100">
              <Link href="/login">Sign In</Link>
            </Button>
          </div>

          <p className="text-sm text-orange-200/60">
            5 free lesson plans per month • No credit card required • Built by teachers
          </p>
        </div>

        {/* Features Grid */}
        <div className="max-w-6xl mx-auto mb-24">
          <h2 className="text-3xl font-bold text-center mb-12 bg-gradient-to-r from-orange-300 to-rose-300 bg-clip-text text-transparent">
            Everything You Need to Survive Your First Year
          </h2>
          
          <div className="grid md:grid-cols-3 gap-6">
            {/* Feature 1 - Orange */}
            <div className="group relative bg-gradient-to-br from-slate-900/80 to-slate-900/40 p-6 rounded-xl border border-orange-500/30 hover:border-orange-400/50 transition-all hover:shadow-xl hover:shadow-orange-500/20 backdrop-blur-sm">
              <div className="absolute inset-0 bg-gradient-to-br from-orange-500/10 to-transparent rounded-xl opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="relative">
                <div className="p-3 bg-gradient-to-br from-orange-500/20 to-orange-600/10 rounded-lg w-fit mb-4 group-hover:from-orange-500/30 group-hover:to-orange-600/20 transition-all">
                  <Calendar className="h-8 w-8 text-orange-300" />
                </div>
                <h3 className="font-semibold text-xl mb-2 text-orange-50">AI Week Planning</h3>
                <p className="text-orange-100/70 leading-relaxed">
                  Complete 5-day plans with standards, differentiation, and materials—generated in 20 minutes.
                </p>
              </div>
            </div>

            {/* Feature 2 - Rose */}
            <div className="group relative bg-gradient-to-br from-slate-900/80 to-slate-900/40 p-6 rounded-xl border border-rose-500/30 hover:border-rose-400/50 transition-all hover:shadow-xl hover:shadow-rose-500/20 backdrop-blur-sm">
              <div className="absolute inset-0 bg-gradient-to-br from-rose-500/10 to-transparent rounded-xl opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="relative">
                <div className="p-3 bg-gradient-to-br from-rose-500/20 to-rose-600/10 rounded-lg w-fit mb-4 group-hover:from-rose-500/30 group-hover:to-rose-600/20 transition-all">
                  <Zap className="h-8 w-8 text-rose-300" />
                </div>
                <h3 className="font-semibold text-xl mb-2 text-rose-50">Daily Runsheet</h3>
                <p className="text-rose-100/70 leading-relaxed">
                  Minute-by-minute guidance with what to say, do, and watch for. No more guessing.
                </p>
              </div>
            </div>

            {/* Feature 3 - Purple */}
            <div className="group relative bg-gradient-to-br from-slate-900/80 to-slate-900/40 p-6 rounded-xl border border-purple-500/30 hover:border-purple-400/50 transition-all hover:shadow-xl hover:shadow-purple-500/20 backdrop-blur-sm">
              <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-transparent rounded-xl opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="relative">
                <div className="p-3 bg-gradient-to-br from-purple-500/20 to-purple-600/10 rounded-lg w-fit mb-4 group-hover:from-purple-500/30 group-hover:to-purple-600/20 transition-all">
                  <AlertCircle className="h-8 w-8 text-purple-300" />
                </div>
                <h3 className="font-semibold text-xl mb-2 text-purple-50">Emergency Tools</h3>
                <p className="text-purple-100/70 leading-relaxed">
                  Lesson ended early? Tech failed? Class is chaos? Instant backup plans.
                </p>
              </div>
            </div>

            {/* Feature 4 - Amber */}
            <div className="group relative bg-gradient-to-br from-slate-900/80 to-slate-900/40 p-6 rounded-xl border border-amber-500/30 hover:border-amber-400/50 transition-all hover:shadow-xl hover:shadow-amber-500/20 backdrop-blur-sm">
              <div className="absolute inset-0 bg-gradient-to-br from-amber-500/10 to-transparent rounded-xl opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="relative">
                <div className="p-3 bg-gradient-to-br from-amber-500/20 to-amber-600/10 rounded-lg w-fit mb-4 group-hover:from-amber-500/30 group-hover:to-amber-600/20 transition-all">
                  <BookOpen className="h-8 w-8 text-amber-300" />
                </div>
                <h3 className="font-semibold text-xl mb-2 text-amber-50">500+ Activities</h3>
                <p className="text-amber-100/70 leading-relaxed">
                  Bell ringers, brain breaks, transitions—all pre-loaded and ready to use.
                </p>
              </div>
            </div>

            {/* Feature 5 - Pink */}
            <div className="group relative bg-gradient-to-br from-slate-900/80 to-slate-900/40 p-6 rounded-xl border border-pink-500/30 hover:border-pink-400/50 transition-all hover:shadow-xl hover:shadow-pink-500/20 backdrop-blur-sm">
              <div className="absolute inset-0 bg-gradient-to-br from-pink-500/10 to-transparent rounded-xl opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="relative">
                <div className="p-3 bg-gradient-to-br from-pink-500/20 to-pink-600/10 rounded-lg w-fit mb-4 group-hover:from-pink-500/30 group-hover:to-pink-600/20 transition-all">
                  <MessageSquare className="h-8 w-8 text-pink-300" />
                </div>
                <h3 className="font-semibold text-xl mb-2 text-pink-50">Parent Communication</h3>
                <p className="text-pink-100/70 leading-relaxed">
                  Email templates, newsletters, and conference prep—never start from scratch.
                </p>
              </div>
            </div>

            {/* Feature 6 - Violet */}
            <div className="group relative bg-gradient-to-br from-slate-900/80 to-slate-900/40 p-6 rounded-xl border border-violet-500/30 hover:border-violet-400/50 transition-all hover:shadow-xl hover:shadow-violet-500/20 backdrop-blur-sm">
              <div className="absolute inset-0 bg-gradient-to-br from-violet-500/10 to-transparent rounded-xl opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="relative">
                <div className="p-3 bg-gradient-to-br from-violet-500/20 to-violet-600/10 rounded-lg w-fit mb-4 group-hover:from-violet-500/30 group-hover:to-violet-600/20 transition-all">
                  <Users className="h-8 w-8 text-violet-300" />
                </div>
                <h3 className="font-semibold text-xl mb-2 text-violet-50">Team Collaboration</h3>
                <p className="text-violet-100/70 leading-relaxed">
                  Share plans with grade-level teams. Divide labor, multiply success.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Why Different Section */}
        <div className="max-w-4xl mx-auto mb-24">
          <div className="relative p-8 md:p-12 rounded-2xl bg-gradient-to-br from-slate-900/60 to-slate-900/40 border border-orange-600/30 backdrop-blur-sm">
            <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 via-rose-500/5 to-purple-500/5 rounded-2xl" />
            <div className="relative">
              <h2 className="text-3xl font-bold mb-8 text-center bg-gradient-to-r from-orange-300 to-purple-300 bg-clip-text text-transparent">
                Why This Is Actually Different
              </h2>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="mt-1 p-1 rounded-full bg-red-500/20">
                    <div className="w-2 h-2 rounded-full bg-red-400" />
                  </div>
                  <div>
                    <span className="text-orange-100"><strong className="text-red-400">NOT</strong> just another lesson planner</span>
                    <span className="text-orange-200/60 text-sm ml-2">(those are free and worthless)</span>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <CheckCircle className="h-5 w-5 text-orange-400 mt-0.5 flex-shrink-0" />
                  <span className="text-orange-100"><strong className="text-orange-300">ACTUALLY</strong> tells you what to say and do minute-by-minute</span>
                </div>
                
                <div className="flex items-start gap-3">
                  <CheckCircle className="h-5 w-5 text-orange-400 mt-0.5 flex-shrink-0" />
                  <span className="text-orange-100">Classroom management strategies embedded naturally</span>
                </div>
                
                <div className="flex items-start gap-3">
                  <CheckCircle className="h-5 w-5 text-orange-400 mt-0.5 flex-shrink-0" />
                  <span className="text-orange-100">Realistic time estimates (not wishful thinking)</span>
                </div>
                
                <div className="flex items-start gap-3">
                  <CheckCircle className="h-5 w-5 text-orange-400 mt-0.5 flex-shrink-0" />
                  <span className="text-orange-100">Emergency backup plans for when things go wrong</span>
                </div>
                
                <div className="flex items-start gap-3">
                  <CheckCircle className="h-5 w-5 text-orange-400 mt-0.5 flex-shrink-0" />
                  <span className="text-orange-100">Built by teachers who survived, for teachers who will</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Final CTA */}
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-4xl font-bold mb-4 bg-gradient-to-r from-orange-300 to-rose-300 bg-clip-text text-transparent">
            Ready to Stop Surviving and Start Thriving?
          </h2>
          <p className="text-orange-100/80 mb-8 text-lg">
            Join teachers who are saving 10+ hours every week with AI-powered planning.
          </p>
          <Button size="lg" asChild className="text-lg px-8 py-6 bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 shadow-lg shadow-orange-500/30 text-white">
            <Link href="/signup">
              Get Started Free
              <Sparkles className="ml-2 h-5 w-5" />
            </Link>
          </Button>
          <p className="text-sm text-orange-200/60 mt-4">
            5 free lesson plans per month • No credit card • Cancel anytime
          </p>
        </div>
      </main>

      <footer className="border-t border-orange-800/30 mt-24 py-8 bg-slate-950/30">
        <div className="container mx-auto px-4 text-center text-orange-200/60">
          <p>&copy; 2024 My Teachers Toolbox. Built for new teachers, by teachers.</p>
        </div>
      </footer>
    </div>
  )
}