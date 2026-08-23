import { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft, Mail, MessageSquare, Clock } from 'lucide-react'
import { Button } from '@/components/ui/button'

export const metadata: Metadata = {
  title: 'Contact Us | My Teachers Toolbox',
  description: 'Get in touch with the My Teachers Toolbox team',
  alternates: {
    canonical: 'https://myteacherstoolbox.com/contact',
  },
}

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 via-sky-100 to-blue-200">
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <Link 
          href="/" 
          className="inline-flex items-center text-slate-600 hover:text-slate-900 mb-8"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Home
        </Link>

        <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Contact Us</h1>
          <p className="text-slate-500 mb-8">We'd love to hear from you. Here's how to reach us.</p>

          <div className="grid md:grid-cols-2 gap-8 mb-12">
            {/* Email Support */}
            <div className="p-6 bg-gradient-to-br from-blue-50 to-sky-50 rounded-xl border border-blue-200">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-sky-400 rounded-lg flex items-center justify-center mb-4">
                <Mail className="h-6 w-6 text-white" />
              </div>
              <h2 className="text-xl font-bold text-slate-900 mb-2">Email Support</h2>
              <p className="text-slate-600 mb-4">
                For general questions, technical support, or account issues.
              </p>
              <a 
                href="mailto:support@myteacherstoolbox.com"
                className="text-blue-600 hover:text-blue-700 font-medium"
              >
                support@myteacherstoolbox.com
              </a>
            </div>

            {/* Response Time */}
            <div className="p-6 bg-slate-50 rounded-xl border border-slate-200">
              <div className="w-12 h-12 bg-slate-200 rounded-lg flex items-center justify-center mb-4">
                <Clock className="h-6 w-6 text-slate-600" />
              </div>
              <h2 className="text-xl font-bold text-slate-900 mb-2">Response Time</h2>
              <p className="text-slate-600 mb-2">
                <strong>Subscribers:</strong> Within 24 hours
              </p>
              <p className="text-slate-600">
                <strong>Free trials &amp; general enquiries:</strong> Within 48 hours
              </p>
              <p className="text-sm text-slate-500 mt-4">
                Monday - Friday, 9am - 5pm EST
              </p>
            </div>
          </div>

          {/* Common Topics */}
          <div className="mb-12">
            <h2 className="text-2xl font-bold text-slate-900 mb-6">How Can We Help?</h2>
            <div className="grid md:grid-cols-2 gap-4">
              <a 
                href="mailto:support@myteacherstoolbox.com?subject=Technical Issue"
                className="p-4 border border-slate-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-colors"
              >
                <h3 className="font-semibold text-slate-900">🔧 Technical Issue</h3>
                <p className="text-sm text-slate-600">Something not working right? Let us know.</p>
              </a>
              
              <a 
                href="mailto:support@myteacherstoolbox.com?subject=Billing Question"
                className="p-4 border border-slate-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-colors"
              >
                <h3 className="font-semibold text-slate-900">💳 Billing Question</h3>
                <p className="text-sm text-slate-600">Questions about your subscription or payments.</p>
              </a>
              
              <a 
                href="mailto:support@myteacherstoolbox.com?subject=Feature Request"
                className="p-4 border border-slate-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-colors"
              >
                <h3 className="font-semibold text-slate-900">💡 Feature Request</h3>
                <p className="text-sm text-slate-600">Have an idea to make the tool better?</p>
              </a>
              
              <a 
                href="mailto:support@myteacherstoolbox.com?subject=School/District Pricing"
                className="p-4 border border-slate-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-colors"
              >
                <h3 className="font-semibold text-slate-900">🏫 School/District Pricing</h3>
                <p className="text-sm text-slate-600">Interested in team or site licenses?</p>
              </a>
              
              <a 
                href="mailto:support@myteacherstoolbox.com?subject=Refund Request"
                className="p-4 border border-slate-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-colors"
              >
                <h3 className="font-semibold text-slate-900">↩️ Refund Request</h3>
                <p className="text-sm text-slate-600">30-day money-back guarantee, no questions asked.</p>
              </a>
              
              <a 
                href="mailto:support@myteacherstoolbox.com?subject=Partnership Inquiry"
                className="p-4 border border-slate-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-colors"
              >
                <h3 className="font-semibold text-slate-900">🤝 Partnership</h3>
                <p className="text-sm text-slate-600">Interested in working together?</p>
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="border-t border-slate-200 pt-8">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Quick Links</h2>
            <div className="flex flex-wrap gap-4">
              <Link href="/faq" className="text-blue-600 hover:text-blue-700">
                FAQ →
              </Link>
              <Link href="/refund" className="text-blue-600 hover:text-blue-700">
                Refund Policy →
              </Link>
              <Link href="/privacy" className="text-blue-600 hover:text-blue-700">
                Privacy Policy →
              </Link>
              <Link href="/terms" className="text-blue-600 hover:text-blue-700">
                Terms of Service →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
