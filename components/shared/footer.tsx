'use client'

import Link from 'next/link'
import { BookOpen } from 'lucide-react'

export function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="border-t border-slate-300/50 bg-white/30 backdrop-blur-sm">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand */}
          <div className="col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="p-2 rounded-lg bg-gradient-to-br from-blue-500 to-sky-500">
                <BookOpen className="h-5 w-5 text-white" />
              </div>
              <span className="font-bold text-lg bg-gradient-to-r from-blue-600 to-sky-600 bg-clip-text text-transparent">
                My Teachers Toolbox
              </span>
            </div>
            <p className="text-slate-600 text-sm">
              AI-powered tools that help teachers save time and teach better.
            </p>
          </div>

          {/* Product */}
          <div>
            <h4 className="font-semibold text-slate-900 mb-4">Product</h4>
            <ul className="space-y-2">
              <li>
                <Link href="/signup" className="text-slate-600 hover:text-blue-600 text-sm transition-colors">
                  Start Free Trial
                </Link>
              </li>
              <li>
                <Link href="/login" className="text-slate-600 hover:text-blue-600 text-sm transition-colors">
                  Sign In
                </Link>
              </li>
              <li>
                <Link href="/#pricing" className="text-slate-600 hover:text-blue-600 text-sm transition-colors">
                  Pricing
                </Link>
              </li>
              <li>
                <Link href="/#tools" className="text-slate-600 hover:text-blue-600 text-sm transition-colors">
                  Features
                </Link>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="font-semibold text-slate-900 mb-4">Support</h4>
            <ul className="space-y-2">
              <li>
                <a 
                  href="mailto:support@myteacherstoolbox.com" 
                  className="text-slate-600 hover:text-blue-600 text-sm transition-colors"
                >
                  Contact Us
                </a>
              </li>
              <li>
                <Link href="/refund" className="text-slate-600 hover:text-blue-600 text-sm transition-colors">
                  Refund Policy
                </Link>
              </li>
              <li>
                <a 
                  href="mailto:support@myteacherstoolbox.com?subject=Bug Report" 
                  className="text-slate-600 hover:text-blue-600 text-sm transition-colors"
                >
                  Report a Bug
                </a>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="font-semibold text-slate-900 mb-4">Legal</h4>
            <ul className="space-y-2">
              <li>
                <Link href="/terms" className="text-slate-600 hover:text-blue-600 text-sm transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="text-slate-600 hover:text-blue-600 text-sm transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/refund" className="text-slate-600 hover:text-blue-600 text-sm transition-colors">
                  Refund Policy
                </Link>
              </li>
              <li>
                <Link href="/student-data" className="text-slate-600 hover:text-blue-600 text-sm transition-colors">
                  Student Data Policy
                </Link>
              </li>
              <li>
                <Link href="/accessibility" className="text-slate-600 hover:text-blue-600 text-sm transition-colors">
                  Accessibility
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom */}
        <div className="pt-8 border-t border-slate-300/50">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-slate-600 text-sm">
              © {currentYear} My Teachers Toolbox. All rights reserved.
            </p>
            <div className="flex items-center gap-6">
              <Link href="/terms" className="text-slate-500 hover:text-blue-600 text-sm transition-colors">
                Terms
              </Link>
              <Link href="/privacy" className="text-slate-500 hover:text-blue-600 text-sm transition-colors">
                Privacy
              </Link>
              <a 
                href="mailto:support@myteacherstoolbox.com" 
                className="text-slate-500 hover:text-blue-600 text-sm transition-colors"
              >
                support@myteacherstoolbox.com
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
