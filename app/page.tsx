import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

export default async function HomePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (user) {
    redirect('/dashboard')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-100 via-rose-100 to-purple-100">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center space-y-8 max-w-4xl mx-auto">
          <h1 className="text-6xl font-bold bg-gradient-to-r from-orange-600 via-rose-600 to-purple-600 bg-clip-text text-transparent">
            My Teachers Toolbox
          </h1>
          <p className="text-2xl text-slate-900">
            AI-Powered Lesson Planning for Elementary Teachers
          </p>
          <p className="text-lg text-slate-900 max-w-2xl mx-auto">
            Create detailed, classroom-ready lesson plans in minutes. Save time, reduce stress, and focus on what matters most - your students.
          </p>
          
          <div className="flex gap-4 justify-center pt-8">
            <Link href="/login">
              <Button
                size="lg"
                className="bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-slate-900 text-lg px-8 py-6"
              >
                Get Started
              </Button>
            </Link>
            <Link href="/login">
              <Button
                size="lg"
                variant="outline"
                className="border-2 border-slate-300 text-slate-900 text-lg px-8 py-6"
              >
                Sign In
              </Button>
            </Link>
          </div>

          <div className="grid md:grid-cols-3 gap-8 pt-16">
            <div className="bg-white/60 backdrop-blur-sm rounded-lg p-6 shadow-lg text-slate-900">
              <div className="text-4xl mb-4">⚡</div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">Fast Planning</h3>
              <p className="text-slate-900">
                Generate complete weekly lesson plans in 90 seconds
              </p>
            </div>

            <div className="bg-white/60 backdrop-blur-sm rounded-lg p-6 shadow-lg text-slate-900">
              <div className="text-4xl mb-4">🎯</div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">Standards-Aligned</h3>
              <p className="text-slate-900">
                Built-in standards mapping and differentiation strategies
              </p>
            </div>

            <div className="bg-white/60 backdrop-blur-sm rounded-lg p-6 shadow-lg text-slate-900">
              <div className="text-4xl mb-4">📚</div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">Classroom-Ready</h3>
              <p className="text-slate-900">
                Detailed lesson flows, materials lists, and management tips
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
