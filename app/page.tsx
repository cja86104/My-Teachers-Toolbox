import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Check, Zap, Users, Brain, Clock, Sparkles } from 'lucide-react'
import Link from 'next/link'

export default async function HomePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (user) {
    redirect('/dashboard')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-200 via-rose-200 to-purple-300">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="text-center space-y-8 max-w-5xl mx-auto">
          <div className="inline-block px-4 py-2 bg-white/60 backdrop-blur-sm rounded-full text-sm font-medium text-slate-700 mb-4">
            🎉 The all-in-one platform teachers actually need
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold bg-gradient-to-r from-orange-600 via-rose-600 to-purple-600 bg-clip-text text-transparent leading-tight">
            Stop Drowning in<br />Teacher Tasks
          </h1>
          
          <p className="text-xl md:text-2xl text-slate-800 max-w-3xl mx-auto leading-relaxed">
            AI-powered lesson plans in 90 seconds. Emergency sub plans at 5am. Behavior plans, parent emails, IEP goal tracking, team collaboration, and <span className="font-semibold">50+ tools</span> that actually understand what teachers need.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-6">
            <Link href="/signup">
              <Button
                size="lg"
                className="bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white text-lg px-10 py-7 shadow-xl hover:shadow-2xl transition-all hover:scale-105"
              >
                <Sparkles className="mr-2 h-5 w-5" />
                Start Free 14-Day Trial
              </Button>
            </Link>
            <Link href="/login">
              <Button
                size="lg"
                variant="outline"
                className="border-2 border-slate-400 bg-white/60 text-slate-900 text-lg px-10 py-7 hover:bg-white/80"
              >
                Sign In
              </Button>
            </Link>
          </div>
          
          <p className="text-slate-600 text-sm">No credit card required • Full access for 14 days</p>
        </div>
      </div>

      {/* Problem/Solution Section */}
      <div className="container mx-auto px-4 py-12">
        <div className="bg-white/40 backdrop-blur-sm rounded-3xl p-8 md:p-12 max-w-6xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 text-center mb-4">
            Built by Teachers Who Get It
          </h2>
          <p className="text-lg text-slate-700 text-center max-w-3xl mx-auto mb-12">
            Sunday night panic planning. The 5am "I'm sick" text. The parent who needs a conference <em>today</em>. 
            The IEP meeting you forgot about. We've been there. That's why we built this.
          </p>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="text-center p-6">
              <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-orange-400 to-rose-400 flex items-center justify-center">
                <Brain className="h-8 w-8 text-white" />
              </div>
              <h3 className="font-bold text-slate-900 text-lg mb-2">AI That Actually Helps</h3>
              <p className="text-slate-600 text-sm">Not generic garbage. Real, classroom-ready lesson plans with differentiation, materials lists, and management tips.</p>
            </div>
            
            <div className="text-center p-6">
              <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-red-400 to-pink-400 flex items-center justify-center">
                <Zap className="h-8 w-8 text-white" />
              </div>
              <h3 className="font-bold text-slate-900 text-lg mb-2">Emergency Ready</h3>
              <p className="text-slate-600 text-sm">Sub plans, behavior interventions, incident reports, medical logs, calming strategies—all one click away at 5am.</p>
            </div>
            
            <div className="text-center p-6">
              <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-blue-400 to-purple-400 flex items-center justify-center">
                <Users className="h-8 w-8 text-white" />
              </div>
              <h3 className="font-bold text-slate-900 text-lg mb-2">Team Collaboration</h3>
              <p className="text-slate-600 text-sm">Share with your grade team. Track students across specialists. Everyone on the same page, finally.</p>
            </div>
            
            <div className="text-center p-6">
              <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-green-400 to-teal-400 flex items-center justify-center">
                <Clock className="h-8 w-8 text-white" />
              </div>
              <h3 className="font-bold text-slate-900 text-lg mb-2">Hours Back</h3>
              <p className="text-slate-600 text-sm">Teachers report saving 5-10 hours per week. That's your Sunday back. That's dinner with your family.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Features Showcase */}
      <div className="container mx-auto px-4 py-16">
        <h2 className="text-3xl md:text-4xl font-bold text-slate-900 text-center mb-4">
          50+ Tools. One Toolbox.
        </h2>
        <p className="text-lg text-slate-700 text-center max-w-2xl mx-auto mb-12">
          Everything you need for every situation. No more juggling 12 different apps.
        </p>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {/* AI Lesson Planner */}
          <Card className="bg-white/70 backdrop-blur-sm border-0 shadow-xl hover:shadow-2xl transition-all hover:scale-[1.02]">
            <CardContent className="p-6">
              <div className="text-3xl mb-3">🧠</div>
              <h3 className="font-bold text-slate-900 text-xl mb-2">AI Week Planner</h3>
              <p className="text-slate-600 mb-4">Complete weekly lesson plans in 90 seconds. Standards-aligned, differentiated, with materials and management tips.</p>
              <div className="flex flex-wrap gap-2">
                <span className="text-xs bg-orange-100 text-orange-700 px-2 py-1 rounded-full">Lesson Generation</span>
                <span className="text-xs bg-orange-100 text-orange-700 px-2 py-1 rounded-full">PDF Export</span>
                <span className="text-xs bg-orange-100 text-orange-700 px-2 py-1 rounded-full">Materials Download</span>
              </div>
            </CardContent>
          </Card>

          {/* Emergency Toolkit */}
          <Card className="bg-white/70 backdrop-blur-sm border-0 shadow-xl hover:shadow-2xl transition-all hover:scale-[1.02]">
            <CardContent className="p-6">
              <div className="text-3xl mb-3">🚨</div>
              <h3 className="font-bold text-slate-900 text-xl mb-2">Emergency Toolkit</h3>
              <p className="text-slate-600 mb-4">10 categories of "oh no" solutions. Sub plans, behavior interventions, incident reports, medical logs, and more.</p>
              <div className="flex flex-wrap gap-2">
                <span className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded-full">Sub Plans</span>
                <span className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded-full">Behavior Plans</span>
                <span className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded-full">Safety Logs</span>
              </div>
            </CardContent>
          </Card>

          {/* Student Teams */}
          <Card className="bg-white/70 backdrop-blur-sm border-0 shadow-xl hover:shadow-2xl transition-all hover:scale-[1.02]">
            <CardContent className="p-6">
              <div className="text-3xl mb-3">👥</div>
              <h3 className="font-bold text-slate-900 text-xl mb-2">Student Teams</h3>
              <p className="text-slate-600 mb-4">Track individual students across your whole team. Notes, goals, communications, and action items in one place.</p>
              <div className="flex flex-wrap gap-2">
                <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded-full">IEP Goals</span>
                <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded-full">Team Notes</span>
                <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded-full">Action Items</span>
              </div>
            </CardContent>
          </Card>

          {/* Communication Hub */}
          <Card className="bg-white/70 backdrop-blur-sm border-0 shadow-xl hover:shadow-2xl transition-all hover:scale-[1.02]">
            <CardContent className="p-6">
              <div className="text-3xl mb-3">💬</div>
              <h3 className="font-bold text-slate-900 text-xl mb-2">Communication Hub</h3>
              <p className="text-slate-600 mb-4">AI newsletters, parent email templates, conference prep kits, and translation tools. Never stare at a blank email again.</p>
              <div className="flex flex-wrap gap-2">
                <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full">Newsletters</span>
                <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full">Conference Prep</span>
                <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full">Templates</span>
              </div>
            </CardContent>
          </Card>

          {/* SEL & Support */}
          <Card className="bg-white/70 backdrop-blur-sm border-0 shadow-xl hover:shadow-2xl transition-all hover:scale-[1.02]">
            <CardContent className="p-6">
              <div className="text-3xl mb-3">💚</div>
              <h3 className="font-bold text-slate-900 text-xl mb-2">SEL & Student Support</h3>
              <p className="text-slate-600 mb-4">Calming strategies, check-in tools, referral templates, and reset toolkits for those tough days.</p>
              <div className="flex flex-wrap gap-2">
                <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">Calming Tools</span>
                <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">Check-ins</span>
                <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">Referrals</span>
              </div>
            </CardContent>
          </Card>

          {/* Grade Team */}
          <Card className="bg-white/70 backdrop-blur-sm border-0 shadow-xl hover:shadow-2xl transition-all hover:scale-[1.02]">
            <CardContent className="p-6">
              <div className="text-3xl mb-3">🤝</div>
              <h3 className="font-bold text-slate-900 text-xl mb-2">Grade Team Sharing</h3>
              <p className="text-slate-600 mb-4">Share lesson plans, activities, and resources with your grade team. Stop reinventing the wheel.</p>
              <div className="flex flex-wrap gap-2">
                <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-1 rounded-full">Resource Sharing</span>
                <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-1 rounded-full">Comments</span>
                <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-1 rounded-full">Version History</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* More features list */}
        <div className="mt-12 max-w-4xl mx-auto">
          <div className="bg-white/50 backdrop-blur-sm rounded-2xl p-8">
            <h3 className="font-bold text-slate-900 text-xl mb-6 text-center">Plus everything else you need...</h3>
            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4 text-sm">
              <div className="flex items-center gap-2 text-slate-700"><Check className="h-4 w-4 text-green-500" /> Activity Library</div>
              <div className="flex items-center gap-2 text-slate-700"><Check className="h-4 w-4 text-green-500" /> Standards Search</div>
              <div className="flex items-center gap-2 text-slate-700"><Check className="h-4 w-4 text-green-500" /> Rubric Generator</div>
              <div className="flex items-center gap-2 text-slate-700"><Check className="h-4 w-4 text-green-500" /> Grade Calculator</div>
              <div className="flex items-center gap-2 text-slate-700"><Check className="h-4 w-4 text-green-500" /> Pacing Guides</div>
              <div className="flex items-center gap-2 text-slate-700"><Check className="h-4 w-4 text-green-500" /> Inventory Tracker</div>
              <div className="flex items-center gap-2 text-slate-700"><Check className="h-4 w-4 text-green-500" /> Tech Tutorials</div>
              <div className="flex items-center gap-2 text-slate-700"><Check className="h-4 w-4 text-green-500" /> Allergy Cards</div>
              <div className="flex items-center gap-2 text-slate-700"><Check className="h-4 w-4 text-green-500" /> Indoor Recess Ideas</div>
              <div className="flex items-center gap-2 text-slate-700"><Check className="h-4 w-4 text-green-500" /> Data Meeting Prep</div>
              <div className="flex items-center gap-2 text-slate-700"><Check className="h-4 w-4 text-green-500" /> Parent Contact Log</div>
              <div className="flex items-center gap-2 text-slate-700"><Check className="h-4 w-4 text-green-500" /> And 40+ more...</div>
            </div>
          </div>
        </div>
      </div>

      {/* Pricing Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Simple Pricing. No Surprises.</h2>
          <p className="text-xl text-slate-700">Try everything free for 14 days. Then pick your plan.</p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {/* Essential Plan */}
          <Card className="bg-white/80 backdrop-blur-sm border-2 border-slate-200 shadow-xl">
            <CardContent className="p-8">
              <h3 className="text-2xl font-bold text-slate-900 mb-2">Essential</h3>
              <p className="text-slate-600 mb-4">Everything you need to save hours every week</p>
              <div className="mb-6">
                <span className="text-5xl font-bold text-slate-900">$19.99</span>
                <span className="text-slate-600">/month</span>
              </div>
              <p className="text-sm text-green-600 font-medium mb-6">✓ 14-day free trial included</p>
              
              <ul className="space-y-3 mb-8">
                <li className="flex items-start gap-3">
                  <Check className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
                  <span className="text-slate-700">Up to 20 AI lesson plans/month</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
                  <span className="text-slate-700">Full Emergency Toolkit access</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
                  <span className="text-slate-700">Standards search & alignment</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
                  <span className="text-slate-700">Newsletter & email builder</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
                  <span className="text-slate-700">PDF exports</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
                  <span className="text-slate-700">Tech tutorials library</span>
                </li>
              </ul>
              
              <Link href="/signup" className="block">
                <Button className="w-full bg-slate-900 hover:bg-slate-800 text-white py-6">
                  Start Free Trial
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Professional Plan */}
          <Card className="bg-gradient-to-br from-orange-50 to-rose-50 border-2 border-orange-400 shadow-xl relative">
            <div className="absolute -top-4 left-1/2 -translate-x-1/2">
              <span className="bg-gradient-to-r from-orange-500 to-rose-500 text-white text-sm font-bold px-4 py-1.5 rounded-full shadow-lg">
                BEST VALUE
              </span>
            </div>
            <CardContent className="p-8">
              <h3 className="text-2xl font-bold text-slate-900 mb-2">Professional</h3>
              <p className="text-slate-600 mb-4">Unlimited power for serious teachers</p>
              <div className="mb-6">
                <span className="text-5xl font-bold text-slate-900">$29.99</span>
                <span className="text-slate-600">/month</span>
              </div>
              <p className="text-sm text-green-600 font-medium mb-6">✓ 14-day free trial included</p>
              
              <ul className="space-y-3 mb-8">
                <li className="flex items-start gap-3">
                  <Check className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
                  <span className="text-slate-700"><strong>Unlimited</strong> AI lesson plans</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
                  <span className="text-slate-700">Everything in Essential, plus:</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
                  <span className="text-slate-700">Student team collaboration</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
                  <span className="text-slate-700">Grade team resource sharing</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
                  <span className="text-slate-700">Downloadable materials generation</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
                  <span className="text-slate-700">AI activity library</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
                  <span className="text-slate-700">Conference prep tools</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
                  <span className="text-slate-700">Priority support</span>
                </li>
              </ul>
              
              <Link href="/signup" className="block">
                <Button className="w-full bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white py-6">
                  Start Free Trial
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Final CTA */}
      <div className="container mx-auto px-4 py-16">
        <div className="bg-gradient-to-r from-orange-400 to-rose-400 rounded-3xl p-8 md:p-12 text-center max-w-4xl mx-auto shadow-2xl">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Get Your Sundays Back
          </h2>
          <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
            Join thousands of teachers who stopped drowning and started thriving. 
            14 days free. Cancel anytime. No credit card required.
          </p>
          <Link href="/signup">
            <Button
              size="lg"
              className="bg-white text-slate-900 hover:bg-slate-100 text-lg px-10 py-7 shadow-xl"
            >
              <Sparkles className="mr-2 h-5 w-5" />
              Start Your Free Trial
            </Button>
          </Link>
        </div>
      </div>

      {/* Footer */}
      <div className="container mx-auto px-4 py-8 border-t border-slate-300/50">
        <div className="text-center text-slate-600">
          <p>© 2025 My Teachers Toolbox. All rights reserved.</p>
          <p className="mt-2 text-sm">
            Questions? <a href="mailto:support@myteacherstoolbox.com" className="text-orange-600 hover:underline">support@myteacherstoolbox.com</a>
          </p>
        </div>
      </div>
    </div>
  )
}