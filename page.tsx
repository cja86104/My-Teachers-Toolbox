import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import {
  BookOpen,
  Clock,
  Sparkles,
  Users,
  Shield,
  Zap,
  CheckCircle,
  Star,
  ArrowRight,
  GraduationCap,
  Calendar,
  FileText,
  MessageSquare,
  Heart,
} from 'lucide-react'

export default async function HomePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (user) {
    redirect('/dashboard')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 overflow-hidden">
      {/* Animated background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-orange-500/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute top-1/2 -left-40 w-96 h-96 bg-rose-500/20 rounded-full blur-3xl animate-pulse delay-1000" />
        <div className="absolute -bottom-40 right-1/3 w-80 h-80 bg-purple-500/20 rounded-full blur-3xl animate-pulse delay-500" />
      </div>

      {/* Navigation */}
      <nav className="relative z-10 container mx-auto px-6 py-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 via-rose-500 to-purple-500 flex items-center justify-center">
              <BookOpen className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold text-white">My Teachers Toolbox</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/login">
              <Button variant="ghost" className="text-white/80 hover:text-white hover:bg-white/10">
                Sign In
              </Button>
            </Link>
            <Link href="/signup">
              <Button className="bg-gradient-to-r from-orange-500 via-rose-500 to-purple-500 hover:from-orange-600 hover:via-rose-600 hover:to-purple-600 text-white border-0">
                Get Started Free
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative z-10 container mx-auto px-6 pt-20 pb-32">
        <div className="max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 mb-8">
            <Sparkles className="w-4 h-4 text-orange-400" />
            <span className="text-sm text-white/90">AI-Powered Teaching Assistant</span>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
            <span className="text-white">Your Teaching Day,</span>
            <br />
            <span className="bg-gradient-to-r from-orange-400 via-rose-400 to-purple-400 bg-clip-text text-transparent">
              Transformed
            </span>
          </h1>
          
          <p className="text-xl md:text-2xl text-white/70 mb-10 max-w-3xl mx-auto leading-relaxed">
            From lesson plans to parent emails, emergency sub plans to behavior strategies—
            everything you need in one intelligent toolkit built by teachers, for teachers.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
            <Link href="/signup">
              <Button size="lg" className="bg-gradient-to-r from-orange-500 via-rose-500 to-purple-500 hover:from-orange-600 hover:via-rose-600 hover:to-purple-600 text-white text-lg px-8 py-6 h-auto shadow-2xl shadow-rose-500/25">
                Start Free Trial
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10 text-lg px-8 py-6 h-auto backdrop-blur-sm">
                Watch Demo
              </Button>
            </Link>
          </div>

          {/* Social proof */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6 text-white/60">
            <div className="flex -space-x-2">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-400 to-rose-400 border-2 border-slate-900 flex items-center justify-center text-white text-xs font-medium">
                  {['JD', 'MK', 'SL', 'AR', 'TC'][i]}
                </div>
              ))}
            </div>
            <div className="flex items-center gap-1">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-5 h-5 fill-orange-400 text-orange-400" />
              ))}
            </div>
            <span>Loved by 2,000+ elementary teachers</span>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="relative z-10 border-y border-white/10 bg-white/5 backdrop-blur-sm">
        <div className="container mx-auto px-6 py-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { value: '90sec', label: 'Average Plan Time' },
              { value: '10+', label: 'Hours Saved Weekly' },
              { value: '50+', label: 'Emergency Tools' },
              { value: '98%', label: 'Teacher Satisfaction' },
            ].map((stat, i) => (
              <div key={i} className="text-center">
                <div className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-orange-400 to-rose-400 bg-clip-text text-transparent">
                  {stat.value}
                </div>
                <div className="text-white/60 mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="relative z-10 container mx-auto px-6 py-24">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Everything You Need, Nothing You Don&apos;t
          </h2>
          <p className="text-xl text-white/60 max-w-2xl mx-auto">
            Built from real classroom needs, our tools solve the problems teachers actually face every day.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {[
            {
              icon: Calendar,
              title: 'AI Lesson Planning',
              description: 'Generate standards-aligned, differentiated lesson plans in 90 seconds. Complete with activities, assessments, and materials.',
              gradient: 'from-blue-500 to-cyan-500',
            },
            {
              icon: FileText,
              title: 'Emergency Sub Plans',
              description: 'One-click sub plans that actually work. Includes seating charts, schedules, and activities subs can run independently.',
              gradient: 'from-orange-500 to-rose-500',
            },
            {
              icon: Users,
              title: 'Behavior Support',
              description: 'Behavior plans, reset toolkits, and de-escalation strategies. Evidence-based approaches that work.',
              gradient: 'from-purple-500 to-pink-500',
            },
            {
              icon: MessageSquare,
              title: 'Parent Communication',
              description: 'Email templates, conference prep kits, and translation tools. Communicate professionally in seconds.',
              gradient: 'from-green-500 to-emerald-500',
            },
            {
              icon: Shield,
              title: 'Safety & Medical',
              description: 'Incident logs, medical trackers, and emergency procedures. Stay organized and compliant.',
              gradient: 'from-red-500 to-orange-500',
            },
            {
              icon: Zap,
              title: 'Time Savers',
              description: 'Batch task processing, automated reminders, and quick win strategies. Get more done in less time.',
              gradient: 'from-yellow-500 to-orange-500',
            },
          ].map((feature, i) => (
            <div
              key={i}
              className="group p-6 rounded-2xl bg-white/5 backdrop-blur-sm border border-white/10 hover:border-white/20 hover:bg-white/10 transition-all duration-300"
            >
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                <feature.icon className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">{feature.title}</h3>
              <p className="text-white/60 leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="relative z-10 container mx-auto px-6 py-24">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              From Overwhelmed to Organized in Minutes
            </h2>
            <p className="text-xl text-white/60">
              Three simple steps to transform your teaching workflow
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                title: 'Tell Us Your Needs',
                description: 'Enter your grade level, subject, and what you need help with. Our AI understands teacher-speak.',
              },
              {
                step: '02',
                title: 'AI Does the Heavy Lifting',
                description: 'Our teacher-trained AI generates customized, classroom-ready content in seconds.',
              },
              {
                step: '03',
                title: 'Use & Customize',
                description: 'Use as-is or tweak to perfection. Print, share with your team, or save for later.',
              },
            ].map((item, i) => (
              <div key={i} className="relative">
                <div className="text-6xl font-bold text-white/10 mb-4">{item.step}</div>
                <h3 className="text-xl font-semibold text-white mb-2">{item.title}</h3>
                <p className="text-white/60">{item.description}</p>
                {i < 2 && (
                  <div className="hidden md:block absolute top-8 -right-4 text-white/20">
                    <ArrowRight className="w-8 h-8" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="relative z-10 container mx-auto px-6 py-24">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Teachers Love Us
            </h2>
            <p className="text-xl text-white/60">
              Join thousands of educators who&apos;ve reclaimed their time
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                quote: "I used to spend my entire Sunday planning. Now I'm done before my coffee gets cold. This is a game-changer.",
                author: 'Sarah M.',
                role: '3rd Grade Teacher, Texas',
              },
              {
                quote: "The emergency sub plans saved me when I got sick. My sub said they were the best plans she'd ever received!",
                author: 'Michael R.',
                role: '5th Grade Teacher, California',
              },
              {
                quote: "Parent communication used to stress me out. Now I have professional emails ready in seconds. Worth every penny.",
                author: 'Jennifer L.',
                role: '2nd Grade Teacher, Florida',
              },
            ].map((testimonial, i) => (
              <div
                key={i}
                className="p-6 rounded-2xl bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-sm border border-white/10"
              >
                <div className="flex gap-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 fill-orange-400 text-orange-400" />
                  ))}
                </div>
                <p className="text-white/80 mb-6 leading-relaxed">&ldquo;{testimonial.quote}&rdquo;</p>
                <div>
                  <div className="font-semibold text-white">{testimonial.author}</div>
                  <div className="text-white/50 text-sm">{testimonial.role}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Preview */}
      <section className="relative z-10 container mx-auto px-6 py-24">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Simple, Teacher-Friendly Pricing
            </h2>
            <p className="text-xl text-white/60">
              Start free, upgrade when you&apos;re ready
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {/* Free Plan */}
            <div className="p-8 rounded-2xl bg-white/5 backdrop-blur-sm border border-white/10">
              <div className="text-white/60 font-medium mb-2">Free Forever</div>
              <div className="text-4xl font-bold text-white mb-6">$0<span className="text-lg font-normal text-white/60">/month</span></div>
              <ul className="space-y-3 mb-8">
                {['5 AI lesson plans/month', 'Basic emergency tools', 'Email templates', 'Community support'].map((feature, i) => (
                  <li key={i} className="flex items-center gap-3 text-white/80">
                    <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />
                    {feature}
                  </li>
                ))}
              </ul>
              <Link href="/signup">
                <Button className="w-full bg-white/10 hover:bg-white/20 text-white border border-white/20">
                  Get Started Free
                </Button>
              </Link>
            </div>

            {/* Pro Plan */}
            <div className="p-8 rounded-2xl bg-gradient-to-br from-orange-500/20 via-rose-500/20 to-purple-500/20 backdrop-blur-sm border border-rose-500/30 relative">
              <div className="absolute -top-3 right-6 px-3 py-1 rounded-full bg-gradient-to-r from-orange-500 to-rose-500 text-white text-sm font-medium">
                Most Popular
              </div>
              <div className="text-rose-300 font-medium mb-2">Teacher Pro</div>
              <div className="text-4xl font-bold text-white mb-6">$9.99<span className="text-lg font-normal text-white/60">/month</span></div>
              <ul className="space-y-3 mb-8">
                {['Unlimited AI lesson plans', 'All 50+ emergency tools', 'Team collaboration', 'Priority support', 'Export to PDF/Word', 'Custom branding'].map((feature, i) => (
                  <li key={i} className="flex items-center gap-3 text-white/80">
                    <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />
                    {feature}
                  </li>
                ))}
              </ul>
              <Link href="/signup">
                <Button className="w-full bg-gradient-to-r from-orange-500 via-rose-500 to-purple-500 hover:from-orange-600 hover:via-rose-600 hover:to-purple-600 text-white">
                  Start 14-Day Free Trial
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="relative z-10 container mx-auto px-6 py-24">
        <div className="max-w-4xl mx-auto text-center">
          <div className="p-12 rounded-3xl bg-gradient-to-br from-orange-500/20 via-rose-500/20 to-purple-500/20 backdrop-blur-sm border border-white/10">
            <Heart className="w-12 h-12 text-rose-400 mx-auto mb-6" />
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              You Became a Teacher to Make a Difference
            </h2>
            <p className="text-xl text-white/70 mb-8 max-w-2xl mx-auto">
              Not to spend your evenings buried in paperwork. Let us handle the busy work so you can focus on what matters most—your students.
            </p>
            <Link href="/signup">
              <Button size="lg" className="bg-gradient-to-r from-orange-500 via-rose-500 to-purple-500 hover:from-orange-600 hover:via-rose-600 hover:to-purple-600 text-white text-lg px-8 py-6 h-auto shadow-2xl shadow-rose-500/25">
                Join 2,000+ Teachers Today
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/10 bg-black/20 backdrop-blur-sm">
        <div className="container mx-auto px-6 py-12">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-500 via-rose-500 to-purple-500 flex items-center justify-center">
                <BookOpen className="w-4 h-4 text-white" />
              </div>
              <span className="font-semibold text-white">My Teachers Toolbox</span>
            </div>
            <div className="flex items-center gap-6 text-white/60 text-sm">
              <Link href="#" className="hover:text-white transition-colors">Privacy</Link>
              <Link href="#" className="hover:text-white transition-colors">Terms</Link>
              <Link href="#" className="hover:text-white transition-colors">Support</Link>
              <Link href="#" className="hover:text-white transition-colors">Contact</Link>
            </div>
            <div className="text-white/40 text-sm">
              © 2024 My Teachers Toolbox. Made with ❤️ for teachers.
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
