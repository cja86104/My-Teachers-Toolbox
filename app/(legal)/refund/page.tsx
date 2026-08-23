import { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export const metadata: Metadata = {
  title: 'Refund Policy | My Teachers Toolbox',
  description: 'Refund Policy for My Teachers Toolbox',
  alternates: {
    canonical: 'https://myteacherstoolbox.com/refund',
  },
}

export default function RefundPolicyPage() {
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
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Refund Policy</h1>
          <p className="text-slate-500 mb-8">Last updated: December 26, 2024</p>

          <div className="prose prose-slate max-w-none">
            <h2>Our Commitment to You</h2>
            <p>
              We want you to be completely satisfied with My Teachers Toolbox. We understand that 
              choosing the right tools for your classroom is an important decision, which is why 
              we offer a generous refund policy.
            </p>

            <h2>30-Day Money-Back Guarantee</h2>
            <p>
              If you're not satisfied with My Teachers Toolbox for any reason, you can request a 
              full refund within <strong>30 days</strong> of your first paid subscription payment.
            </p>
            <p>
              This guarantee applies to:
            </p>
            <ul>
              <li>First-time subscribers only</li>
              <li>Both billing intervals — $10.00/month and $69.00/year</li>
              <li>Your first payment only</li>
            </ul>

            <h2>How to Request a Refund</h2>
            <p>
              To request a refund within your 30-day guarantee period:
            </p>
            <ol>
              <li>Email us at <a href="mailto:support@myteacherstoolbox.com">support@myteacherstoolbox.com</a></li>
              <li>Include your account email address</li>
              <li>Let us know you'd like a refund (no explanation required)</li>
            </ol>
            <p>
              We'll process your refund within 5-10 business days. The refund will be credited to 
              your original payment method.
            </p>

            <h2>After 30 Days</h2>
            <p>
              After the 30-day guarantee period:
            </p>
            <ul>
              <li>Monthly subscription fees are non-refundable</li>
              <li>You can cancel your subscription at any time</li>
              <li>When you cancel, you'll retain access until the end of your current billing period</li>
              <li>We do not provide partial refunds for unused portions of a billing period</li>
            </ul>

            <h2>Free Trial</h2>
            <p>
              We offer a 14-day free trial for new users. During the trial:
            </p>
            <ul>
              <li>No payment is required to start</li>
              <li>You have full access to try the features</li>
              <li>You can cancel anytime during the trial with no charge</li>
              <li>If you don't subscribe, your trial simply ends - no charges, no hassle</li>
            </ul>

            <h2>Cancellation</h2>
            <p>
              You can cancel your subscription at any time:
            </p>
            <ol>
              <li>Go to Settings → Subscription in your account</li>
              <li>Click "Manage Subscription"</li>
              <li>Follow the prompts to cancel</li>
            </ol>
            <p>
              Or email us at support@myteacherstoolbox.com and we'll cancel it for you.
            </p>

            <h2>Exceptions</h2>
            <p>
              We reserve the right to refuse refunds in cases of:
            </p>
            <ul>
              <li>Abuse of the refund policy (e.g., repeated subscriptions and refund requests)</li>
              <li>Violation of our Terms of Service</li>
              <li>Fraudulent activity</li>
            </ul>

            <h2>Contact Us</h2>
            <p>
              If you have any questions about our refund policy, please contact us:
            </p>
            <ul>
              <li><strong>Email:</strong> support@myteacherstoolbox.com</li>
              <li><strong>Response Time:</strong> Within 24-48 hours on business days</li>
            </ul>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mt-8">
              <h3 className="text-lg font-semibold text-blue-800 mb-2">💡 Our Promise</h3>
              <p className="text-blue-700 mb-0">
                We're teachers too. We built this tool to help, not to cause stress. If something 
                isn't working for you, just reach out. We'll make it right.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
