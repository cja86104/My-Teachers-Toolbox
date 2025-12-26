import { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft, HelpCircle } from 'lucide-react'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"

export const metadata: Metadata = {
  title: 'FAQ | My Teachers Toolbox',
  description: 'Frequently asked questions about My Teachers Toolbox',
}

const faqs = [
  {
    category: "Getting Started",
    questions: [
      {
        q: "How does the 14-day free trial work?",
        a: "Sign up with just your email - no credit card required. You'll have full access to all features for 14 days. At the end of your trial, you can choose to subscribe or your account will simply become inactive. No surprise charges, ever."
      },
      {
        q: "Do I need to be tech-savvy to use this?",
        a: "Not at all! We designed My Teachers Toolbox to be as simple as possible. If you can type a topic and click a button, you can generate a full week of lesson plans. We also have tutorials to help you get started."
      },
      {
        q: "What grade levels does this work for?",
        a: "We're optimized for K-5 elementary teachers, but our AI can generate content for any grade level. Just specify your grade when creating lesson plans, and the content will be age-appropriate."
      },
    ]
  },
  {
    category: "AI & Lesson Plans",
    questions: [
      {
        q: "How does the AI lesson plan generator work?",
        a: "Just enter your topic, standards, and any special notes. Our AI (powered by Claude) generates a complete lesson plan with objectives, activities, differentiation strategies, materials lists, and assessment ideas. Most plans are ready in under 90 seconds."
      },
      {
        q: "Can I edit the AI-generated content?",
        a: "Absolutely! Every lesson plan is fully editable. You can modify any section, regenerate specific parts, or use our AI refine tool to adjust the tone, length, or focus of any section."
      },
      {
        q: "Is the AI content aligned to standards?",
        a: "Yes! You can select your state standards, and the AI will align the lesson content accordingly. We support Common Core, state-specific standards, and NGSS for science."
      },
      {
        q: "What if the AI generates something I don't like?",
        a: "Just regenerate! Each generation is unique. You can also use the refine tool to make specific adjustments like 'make this more hands-on' or 'simplify the vocabulary.'"
      },
    ]
  },
  {
    category: "Pricing & Billing",
    questions: [
      {
        q: "What's the difference between Essential and Professional?",
        a: "Essential ($19.99/month) gives you 20 AI lesson plans per month plus full access to emergency tools, standards search, and newsletters. Professional ($29.99/month) gives you unlimited lesson plans plus team collaboration, student tracking, and priority support."
      },
      {
        q: "Can I change my plan later?",
        a: "Yes! You can upgrade or downgrade at any time through your account settings. Changes take effect at your next billing cycle."
      },
      {
        q: "Do you offer school or district pricing?",
        a: "Yes! Contact us at support@myteacherstoolbox.com for team pricing. We offer discounts for schools purchasing 5+ licenses."
      },
      {
        q: "What's your refund policy?",
        a: "We offer a 30-day money-back guarantee for first-time subscribers. If you're not happy, just email us within 30 days for a full refund. No questions asked."
      },
    ]
  },
  {
    category: "Features",
    questions: [
      {
        q: "What are Emergency Tools?",
        a: "Emergency Tools are our collection of 'oh no' solutions - things you need fast when something unexpected happens. Sub plans at 5am, behavior plans for a challenging student, incident reports, medical logs, calming strategies, and more. All available with one click."
      },
      {
        q: "How does team collaboration work?",
        a: "With Professional, you can create Grade Teams to share lesson plans and resources with colleagues, and Student Teams to collaborate with specialists on individual students. Everything stays private unless you choose to share."
      },
      {
        q: "Can I export my lesson plans?",
        a: "Yes! Export to PDF for printing or save to your account for future reference. You can also download materials lists and activity sheets."
      },
      {
        q: "Is there a mobile app?",
        a: "My Teachers Toolbox works great on mobile browsers - no app needed. Just go to myteacherstoolbox.com on your phone and log in. We're fully responsive, so you can create lesson plans from anywhere."
      },
    ]
  },
  {
    category: "Privacy & Security",
    questions: [
      {
        q: "Is my data secure?",
        a: "Yes. We use industry-standard encryption, secure authentication, and never sell your data. Read our full Privacy Policy for details."
      },
      {
        q: "What about student data?",
        a: "We take student privacy seriously. Student data you enter is encrypted and only accessible to you and teammates you explicitly share with. We're FERPA-compliant and never use student data for training AI or any other purpose."
      },
      {
        q: "Can I delete my data?",
        a: "Yes. You can export your data anytime from Settings, and you can request full account deletion by emailing support@myteacherstoolbox.com."
      },
    ]
  },
  {
    category: "Support",
    questions: [
      {
        q: "How do I get help?",
        a: "Email us at support@myteacherstoolbox.com. Professional subscribers get priority support with responses within 24 hours. We also have tutorials built into the app."
      },
      {
        q: "Do you offer training?",
        a: "We have built-in tutorials and we're happy to schedule a quick walkthrough for schools. Contact us for details."
      },
    ]
  },
]

export default function FAQPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-100 via-rose-100 to-purple-100">
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <Link 
          href="/" 
          className="inline-flex items-center text-slate-600 hover:text-slate-900 mb-8"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Home
        </Link>

        <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-gradient-to-br from-orange-400 to-rose-400 rounded-lg">
              <HelpCircle className="h-6 w-6 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-slate-900">FAQ</h1>
          </div>
          <p className="text-slate-500 mb-8">Frequently asked questions about My Teachers Toolbox</p>

          <div className="space-y-8">
            {faqs.map((section, sectionIndex) => (
              <div key={sectionIndex}>
                <h2 className="text-xl font-bold text-slate-900 mb-4 pb-2 border-b border-slate-200">
                  {section.category}
                </h2>
                <Accordion type="single" collapsible className="w-full">
                  {section.questions.map((faq, faqIndex) => (
                    <AccordionItem key={faqIndex} value={`${sectionIndex}-${faqIndex}`}>
                      <AccordionTrigger className="text-left text-slate-900 hover:text-orange-600">
                        {faq.q}
                      </AccordionTrigger>
                      <AccordionContent className="text-slate-600">
                        {faq.a}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </div>
            ))}
          </div>

          <div className="mt-12 p-6 bg-gradient-to-r from-orange-50 to-rose-50 rounded-xl border border-orange-200">
            <h3 className="text-lg font-semibold text-slate-900 mb-2">Still have questions?</h3>
            <p className="text-slate-600 mb-4">
              We're here to help! Reach out to our support team.
            </p>
            <a 
              href="mailto:support@myteacherstoolbox.com"
              className="inline-flex items-center text-orange-600 hover:text-orange-700 font-medium"
            >
              support@myteacherstoolbox.com →
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
