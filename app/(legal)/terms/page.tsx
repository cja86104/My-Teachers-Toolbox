import { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export const metadata: Metadata = {
  title: 'Terms of Service | My Teachers Toolbox',
  description: 'Terms of Service for My Teachers Toolbox',
  alternates: {
    canonical: 'https://myteacherstoolbox.com/terms',
  },
}

export default function TermsOfServicePage() {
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
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Terms of Service</h1>
          <p className="text-slate-500 mb-8">Last updated: December 26, 2024</p>

          <div className="prose prose-slate max-w-none">
            <h2>1. Agreement to Terms</h2>
            <p>
              By accessing or using My Teachers Toolbox ("Service"), operated by Allen Code Co LLC 
              ("Company," "we," "us," or "our"), you agree to be bound by these Terms of Service ("Terms"). 
              If you do not agree to these Terms, you may not access or use the Service.
            </p>

            <h2>2. Description of Service</h2>
            <p>
              My Teachers Toolbox is an AI-powered educational planning platform that provides:
            </p>
            <ul>
              <li>AI-generated lesson plans and educational content</li>
              <li>Emergency planning tools (substitute plans, behavior plans, etc.)</li>
              <li>Communication tools (newsletters, parent emails)</li>
              <li>Team collaboration features</li>
              <li>Student and class management tools</li>
              <li>Document generation and export features</li>
            </ul>

            <h2>3. Account Registration</h2>
            <p>
              To use certain features of the Service, you must register for an account. You agree to:
            </p>
            <ul>
              <li>Provide accurate, current, and complete information during registration</li>
              <li>Maintain and promptly update your account information</li>
              <li>Maintain the security of your password and account</li>
              <li>Accept responsibility for all activities that occur under your account</li>
              <li>Notify us immediately of any unauthorized use of your account</li>
            </ul>
            <p>
              You must be at least 18 years old to create an account. By creating an account, you represent 
              that you are at least 18 years of age.
            </p>

            <h2>4. Subscription Plans and Billing</h2>
            <h3>4.1 Free Trial</h3>
            <p>
              We offer a 14-day free trial for new users. No credit card is required to start your trial. 
              At the end of your trial period, you will need to subscribe to a paid plan to continue using 
              premium features.
            </p>

            <h3>4.2 Subscription Plans</h3>
            <p>
              We offer a single subscription plan, Full Access, at two billing intervals.
              Both include every feature of the Service with no usage limits — the only
              difference between them is how often you are billed:
            </p>
            <ul>
              <li><strong>Monthly:</strong> $10.00 per month</li>
              <li><strong>Yearly:</strong> $69.00 per year</li>
            </ul>

            <h3>4.3 Billing</h3>
            <p>
              Subscriptions are billed in advance for the billing interval you choose, monthly or yearly. Your subscription will automatically 
              renew at the end of each billing period unless you cancel before the renewal date.
            </p>

            <h3>4.4 Cancellation</h3>
            <p>
              You may cancel your subscription at any time through your account settings or by contacting 
              support. Cancellation will take effect at the end of your current billing period. You will 
              retain access to paid features until the end of your billing period.
            </p>

            <h3>4.5 Refunds</h3>
            <p>
              We offer a 30-day money-back guarantee for first-time subscribers. If you are not satisfied 
              with the Service within the first 30 days of your paid subscription, contact us for a full 
              refund. After 30 days, subscription fees are non-refundable.
            </p>

            <h2>5. AI-Generated Content</h2>
            <p>
              Our Service uses artificial intelligence to generate educational content including lesson plans, 
              newsletters, behavior plans, and other materials. You acknowledge and agree that:
            </p>
            <ul>
              <li>AI-generated content is provided as a starting point and should be reviewed and modified by you before use</li>
              <li>You are responsible for reviewing all AI-generated content for accuracy, appropriateness, and compliance with your school's policies</li>
              <li>AI-generated content may occasionally contain errors or inappropriate suggestions</li>
              <li>We do not guarantee that AI-generated content will meet specific educational standards or requirements</li>
              <li>You retain full responsibility for any content you use in your classroom or share with students, parents, or colleagues</li>
            </ul>

            <h2>6. User Content and Data</h2>
            <h3>6.1 Your Content</h3>
            <p>
              You retain ownership of any content you create, upload, or input into the Service ("User Content"). 
              By using the Service, you grant us a limited license to process, store, and display your User 
              Content solely for the purpose of providing the Service to you.
            </p>

            <h3>6.2 Student Data</h3>
            <p>
              If you input student information into the Service, you represent that you have obtained all 
              necessary consents and authorizations required by applicable law, including FERPA (Family 
              Educational Rights and Privacy Act) and any applicable state laws. You are responsible for 
              ensuring that your use of the Service complies with your school's or district's data privacy 
              policies.
            </p>

            <h3>6.3 Data Security</h3>
            <p>
              We implement reasonable security measures to protect your data. However, no method of transmission 
              over the Internet or electronic storage is 100% secure. You acknowledge that you provide your 
              data at your own risk.
            </p>

            <h2>7. Acceptable Use</h2>
            <p>You agree not to:</p>
            <ul>
              <li>Use the Service for any illegal purpose or in violation of any laws</li>
              <li>Share your account credentials with others or allow others to access your account</li>
              <li>Attempt to gain unauthorized access to the Service or its related systems</li>
              <li>Use the Service to generate content that is harmful, abusive, or inappropriate for educational settings</li>
              <li>Reverse engineer, decompile, or disassemble any part of the Service</li>
              <li>Use automated systems or software to extract data from the Service ("scraping")</li>
              <li>Resell, redistribute, or sublicense the Service or any content generated by the Service</li>
              <li>Use the Service in any way that could damage, disable, or impair the Service</li>
            </ul>

            <h2>8. Intellectual Property</h2>
            <p>
              The Service, including its original content, features, and functionality, is owned by Allen Code Co LLC 
              and is protected by copyright, trademark, and other intellectual property laws. You may not copy, 
              modify, distribute, sell, or lease any part of the Service without our prior written consent.
            </p>
            <p>
              Content generated by the AI for your use may be used freely in your educational practice. However, 
              the underlying AI models, algorithms, and system remain our exclusive property.
            </p>

            <h2>9. Third-Party Services</h2>
            <p>
              The Service may integrate with or contain links to third-party services. We are not responsible 
              for the content, privacy policies, or practices of third-party services. Your use of third-party 
              services is at your own risk and subject to their terms and conditions.
            </p>

            <h2>10. Disclaimer of Warranties</h2>
            <p>
              THE SERVICE IS PROVIDED "AS IS" AND "AS AVAILABLE" WITHOUT WARRANTIES OF ANY KIND, EITHER 
              EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO IMPLIED WARRANTIES OF MERCHANTABILITY, 
              FITNESS FOR A PARTICULAR PURPOSE, AND NON-INFRINGEMENT. WE DO NOT WARRANT THAT THE SERVICE 
              WILL BE UNINTERRUPTED, SECURE, OR ERROR-FREE.
            </p>

            <h2>11. Limitation of Liability</h2>
            <p>
              TO THE MAXIMUM EXTENT PERMITTED BY LAW, [YOUR COMPANY NAME] LLC SHALL NOT BE LIABLE FOR ANY 
              INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, OR ANY LOSS OF PROFITS 
              OR REVENUES, WHETHER INCURRED DIRECTLY OR INDIRECTLY, OR ANY LOSS OF DATA, USE, GOODWILL, 
              OR OTHER INTANGIBLE LOSSES, RESULTING FROM:
            </p>
            <ul>
              <li>Your use or inability to use the Service</li>
              <li>Any unauthorized access to or use of our servers and/or any personal information stored therein</li>
              <li>Any errors or omissions in AI-generated content</li>
              <li>Any content or conduct of any third party on the Service</li>
            </ul>
            <p>
              IN NO EVENT SHALL OUR TOTAL LIABILITY EXCEED THE AMOUNT YOU PAID US IN THE TWELVE (12) MONTHS 
              PRECEDING THE CLAIM.
            </p>

            <h2>12. Indemnification</h2>
            <p>
              You agree to indemnify, defend, and hold harmless Allen Code Co LLC and its officers, 
              directors, employees, and agents from any claims, liabilities, damages, losses, and expenses, 
              including reasonable attorneys' fees, arising out of or in any way connected with your access 
              to or use of the Service, your violation of these Terms, or your violation of any rights of 
              another party.
            </p>

            <h2>13. Termination</h2>
            <p>
              We may terminate or suspend your account and access to the Service immediately, without prior 
              notice or liability, for any reason, including if you breach these Terms. Upon termination, 
              your right to use the Service will immediately cease. You may export your data before 
              termination through the account settings.
            </p>

            <h2>14. Changes to Terms</h2>
            <p>
              We reserve the right to modify these Terms at any time. We will notify you of any material 
              changes by posting the new Terms on this page and updating the "Last updated" date. Your 
              continued use of the Service after such changes constitutes your acceptance of the new Terms.
            </p>

            <h2>15. Governing Law</h2>
            <p>
              These Terms shall be governed by and construed in accordance with the laws of the Commonwealth 
              of Virginia, without regard to its conflict of law provisions. Any disputes arising under 
              these Terms shall be resolved in the state or federal courts located in Virginia.
            </p>

            <h2>16. Contact Us</h2>
            <p>
              If you have any questions about these Terms, please contact us at:
            </p>
            <ul>
              <li>Email: support@myteacherstoolbox.com</li>
              <li>Website: https://myteacherstoolbox.com</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
