import { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export const metadata: Metadata = {
  title: 'Privacy Policy | My Teachers Toolbox',
  description: 'Privacy Policy for My Teachers Toolbox',
  alternates: {
    canonical: 'https://myteacherstoolbox.com/privacy',
  },
}

export default function PrivacyPolicyPage() {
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
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Privacy Policy</h1>
          <p className="text-slate-500 mb-8">Last updated: August 26, 2026</p>

          <div className="prose prose-slate max-w-none">
            <h2>1. Introduction</h2>
            <p>
              Allen Code Co LLC ("Company," "we," "us," or "our") operates My Teachers Toolbox 
              (the "Service"). This Privacy Policy explains how we collect, use, disclose, and safeguard 
              your information when you use our Service.
            </p>
            <p>
              Please read this Privacy Policy carefully. By using the Service, you consent to the 
              collection and use of information in accordance with this policy.
            </p>

            <h2>2. Information We Collect</h2>
            
            <h3>2.1 Information You Provide</h3>
            <p>We collect information you provide directly to us, including:</p>
            <ul>
              <li><strong>Account Information:</strong> Name, email address, password, school name, grade level, state, and subjects taught</li>
              <li><strong>Profile Information:</strong> Teaching preferences, curriculum standards preferences</li>
              <li><strong>Payment Information:</strong> Billing address and payment method details (processed securely by Stripe)</li>
              <li><strong>Lesson Plan Data:</strong> Topics, standards, objectives, and other inputs for AI-generated content</li>
              <li><strong>Student Information:</strong> Student names, notes, goals, and other data you choose to enter (optional)</li>
              <li><strong>Communication Data:</strong> Newsletter content, parent communication templates, and team messages</li>
              <li><strong>Support Communications:</strong> Messages and feedback you send to us</li>
            </ul>

            <h3>2.2 Information Collected Automatically</h3>
            <p>When you use our Service, we automatically collect certain information:</p>
            <ul>
              <li><strong>Usage Data:</strong> Pages visited, features used, time spent on the Service, lesson plans created</li>
              <li><strong>Device Information:</strong> Browser type, operating system, device type</li>
              <li><strong>Log Data:</strong> IP address, access times, referring URLs</li>
              <li><strong>Cookies and Similar Technologies:</strong> We use cookies to maintain your session and preferences</li>
            </ul>

            <h2>3. How We Use Your Information</h2>
            <p>We use the information we collect to:</p>
            <ul>
              <li>Provide, maintain, and improve the Service</li>
              <li>Process transactions and send related information</li>
              <li>Generate AI-powered lesson plans and educational content based on your inputs</li>
              <li>Send you technical notices, updates, security alerts, and support messages</li>
              <li>Respond to your comments, questions, and customer service requests</li>
              <li>Monitor and analyze trends, usage, and activities</li>
              <li>Personalize and improve your experience</li>
              <li>Detect, investigate, and prevent fraudulent or unauthorized activities</li>
            </ul>

            <h2>4. How We Share Your Information</h2>
            <p>We may share your information in the following circumstances:</p>

            <h3>4.1 Service Providers</h3>
            <p>We share information with third-party service providers who perform services on our behalf:</p>
            <ul>
              <li><strong>Supabase:</strong> Database hosting and authentication</li>
              <li><strong>Stripe:</strong> Payment processing (no classroom or student data)</li>
              <li><strong>Vercel:</strong> Website hosting</li>
              <li><strong>OpenRouter:</strong> Routing of AI text generation requests to the model providers below</li>
              <li><strong>DeepSeek:</strong> AI content generation (lesson plans, newsletters, emails, Emergency Toolkit documents)</li>
              <li><strong>Perplexity:</strong> Standards search and alignment</li>
              <li><strong>Groq:</strong> Voice transcription, when you use a voice feature</li>
              <li><strong>OpenAI:</strong> Text embeddings only, used to make your own saved material searchable</li>
              <li><strong>Google:</strong> Google Drive, and only for users who choose to connect it. A document is sent only when you save that document to your Drive. See our <Link href="/student-data" className="text-blue-600 hover:text-blue-700">Student Data Policy</Link> for the exact permission requested</li>
            </ul>
            <p>
              These providers are bound by contractual obligations to keep your information confidential 
              and use it only for the purposes for which we disclose it to them.
            </p>

            <h3>4.2 AI Processing</h3>
            <p>
              When you use our AI features, the inputs you supply for that request (such as lesson plan 
              topics, standards, and objectives) are sent to the provider handling it — in most cases 
              DeepSeek by way of OpenRouter, Perplexity for standards search, or Groq for voice 
              transcription. Each provider processes that data according to its own privacy policy.
            </p>
            <p>
              We do not attach your student roster, your saved student records, or any other stored data 
              to an AI request; only what that specific tool needs is sent. Student personally 
              identifiable information (PII) therefore reaches an AI provider only if you type it into 
              that request yourself. We do not use your content, or your students' information, to train 
              any AI model. See our <Link href="/student-data" className="text-blue-600 hover:text-blue-700">Student Data Policy</Link> for 
              a fuller explanation.
            </p>

            <h3>4.3 Team Collaboration</h3>
            <p>
              If you use our team features, information you choose to share (such as lesson plans or 
              resources) will be visible to other members of your team. You control what you share 
              with your team.
            </p>

            <h3>4.4 Legal Requirements</h3>
            <p>
              We may disclose your information if required to do so by law or in response to valid 
              requests by public authorities (e.g., a court or government agency).
            </p>

            <h3>4.5 Business Transfers</h3>
            <p>
              If we are involved in a merger, acquisition, or sale of assets, your information may be 
              transferred as part of that transaction. We will notify you of any change in ownership 
              or uses of your information.
            </p>


            <h2>5. Google Drive and Google User Data</h2>
            <p>
              Connecting Google Drive is entirely optional. Nothing in this section
              applies to you unless you choose to connect it, and you can disconnect at
              any time from Settings &rarr; Privacy.
            </p>

            <h3>5.1 What We Request</h3>
            <p>We ask Google for two permissions and no others:</p>
            <ul>
              <li>
                <strong>See, edit, create and delete only the specific Google Drive files
                you use with this app</strong> (<code>drive.file</code>). This is Google&rsquo;s
                narrowest Drive permission. It grants access <em>only</em> to files this app
                itself creates in your Drive. We cannot see, open, search or list any other
                file in your Drive &mdash; not files you created yourself, and not files
                created by any other app.
              </li>
              <li>
                <strong>Your Google account email address</strong>
                (<code>userinfo.email</code>). We request this for one reason: so we can show
                you which Google account is connected. Without it, a teacher who connected a
                personal account by mistake would have no way to tell.
              </li>
            </ul>

            <h3>5.2 What We Do With It</h3>
            <p>
              When you choose &ldquo;Save to Google Drive&rdquo; on a document, activity or
              week plan, our server builds that one file and uploads it to your Drive as a
              Google Doc. The upload is the only Drive operation we ever perform. We do not
              read files back, we do not browse your Drive, and we do not modify or delete
              anything after it is created &mdash; the file is yours from that moment on.
            </p>
            <p>
              We never send your Google user data to an AI provider, and we never use it to
              train any model.
            </p>

            <h3>5.3 What We Store</h3>
            <p>To keep the connection working between visits, we store:</p>
            <ul>
              <li>
                <strong>Your Google refresh token, encrypted.</strong> It is encrypted with
                AES-256-GCM before it is written to our database, using a key held only in
                our server environment. Anyone reading the database without that key sees
                unusable ciphertext.
              </li>
              <li><strong>Your Google account email address</strong>, so we can show you which account is connected.</li>
              <li><strong>The permission you granted</strong>, and the dates you connected and last used the connection.</li>
            </ul>
            <p>
              We do <strong>not</strong> store the contents of any file we create in your
              Drive, and we keep no copy of it after the upload completes.
            </p>

            <h3>5.4 Disconnecting</h3>
            <p>
              Disconnecting from Settings &rarr; Privacy revokes our access with Google and
              then deletes the stored connection, including the encrypted token. You can also
              revoke access directly from your
              {' '}
              <a
                href="https://myaccount.google.com/permissions"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-700"
              >
                Google account permissions page
              </a>
              . Files already saved to your Drive are yours and are not affected &mdash;
              disconnecting does not remove them.
            </p>

            <h3>5.5 Limited Use</h3>
            <p>
              My Teachers Toolbox&rsquo;s use and transfer of information received from Google
              APIs adheres to the
              {' '}
              <a
                href="https://developers.google.com/terms/api-services-user-data-policy"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-700"
              >
                Google API Services User Data Policy
              </a>
              , including the Limited Use requirements. Specifically, we do not transfer
              Google user data to others except as necessary to provide or improve this
              feature, to comply with applicable law, or as part of a merger, acquisition or
              sale of assets with notice to you; we do not use Google user data for
              advertising; we do not allow humans to read your Google user data unless we
              have your affirmative agreement for specific messages, it is necessary for
              security purposes such as investigating abuse, to comply with applicable law,
              or the data has been aggregated and anonymised; and we do not use Google user
              data to develop, improve or train generalised artificial intelligence or
              machine learning models.
            </p>
            <h2>6. Data Retention</h2>
            <p>
              We retain your information for as long as your account is active or as needed to provide 
              you the Service. We will retain and use your information as necessary to comply with our 
              legal obligations, resolve disputes, and enforce our agreements.
            </p>
            <p>
              If you delete your account, we will delete your personal information within 30 days, 
              except for information we are required to retain for legal or legitimate business purposes.
            </p>

            <h2>7. Data Security</h2>
            <p>
              We implement appropriate technical and organizational measures to protect your information 
              against unauthorized access, alteration, disclosure, or destruction. These measures include:
            </p>
            <ul>
              <li>Encryption of data in transit (HTTPS/TLS)</li>
              <li>Encryption of data at rest</li>
              <li>Secure password hashing</li>
              <li>Regular security assessments</li>
              <li>Access controls and authentication</li>
            </ul>
            <p>
              However, no method of transmission over the Internet or electronic storage is 100% secure. 
              While we strive to protect your information, we cannot guarantee its absolute security.
            </p>

            <h2>8. Your Rights and Choices</h2>
            
            <h3>7.1 Access and Update</h3>
            <p>
              You can access and update your account information at any time through your account settings.
            </p>

            <h3>7.2 Data Export</h3>
            <p>
              You can export your data (lesson plans, student information, etc.) through the settings 
              page in your account.
            </p>

            <h3>7.3 Account Deletion</h3>
            <p>
              You can request deletion of your account by contacting us at support@myteacherstoolbox.com. 
              We will delete your account and associated data within 30 days of your request.
            </p>

            <h3>7.4 Email Communications</h3>
            <p>
              You can opt out of promotional emails by clicking the "unsubscribe" link in any email. 
              You cannot opt out of transactional emails related to your account or subscription.
            </p>

            <h3>7.5 Cookies</h3>
            <p>
              Most web browsers are set to accept cookies by default. You can set your browser to 
              refuse cookies, but this may affect the functionality of the Service.
            </p>

            <h2>9. Student Data and FERPA</h2>
            <p>
              If you are a teacher using our Service and input student information, you acknowledge that:
            </p>
            <ul>
              <li>You are responsible for obtaining any required consents before entering student data</li>
              <li>You should only enter student information that is necessary for using the Service</li>
              <li>You are responsible for compliance with FERPA and any applicable state student privacy laws</li>
              <li>We act as a "school official" with a "legitimate educational interest" under FERPA</li>
            </ul>
            <p>
              We do not use student data for advertising or marketing purposes. We do not sell student data. 
              We only use student data to provide the Service as directed by you.
            </p>

            <h2>10. Children's Privacy</h2>
            <p>
              Our Service is designed for adult educators and is not intended for use by children under 13. 
              We do not knowingly collect personal information from children under 13. If you are a parent 
              or guardian and believe your child has provided us with personal information, please contact 
              us at support@myteacherstoolbox.com, and we will delete such information.
            </p>
            <p>
              While teachers may enter limited student information for educational purposes, students 
              themselves should not create accounts or directly use the Service.
            </p>

            <h2>11. California Privacy Rights</h2>
            <p>
              If you are a California resident, you have certain rights under the California Consumer 
              Privacy Act (CCPA):
            </p>
            <ul>
              <li>The right to know what personal information we collect, use, and disclose</li>
              <li>The right to request deletion of your personal information</li>
              <li>The right to opt out of the sale of your personal information (we do not sell personal information)</li>
              <li>The right to non-discrimination for exercising your privacy rights</li>
            </ul>
            <p>
              To exercise these rights, contact us at support@myteacherstoolbox.com.
            </p>

            <h2>12. International Users</h2>
            <p>
              Our Service is hosted in the United States. If you access the Service from outside the 
              United States, please be aware that your information may be transferred to, stored, and 
              processed in the United States. By using the Service, you consent to this transfer.
            </p>

            <h2>13. Changes to This Policy</h2>
            <p>
              We may update this Privacy Policy from time to time. We will notify you of any material 
              changes by posting the new Privacy Policy on this page and updating the "Last updated" date. 
              We encourage you to review this Privacy Policy periodically.
            </p>

            <h2>14. Contact Us</h2>
            <p>
              If you have any questions about this Privacy Policy or our data practices, please contact us:
            </p>
            <ul>
              <li><strong>Email:</strong> support@myteacherstoolbox.com</li>
              <li><strong>Website:</strong> https://myteacherstoolbox.com</li>
              <li><strong>Address:</strong> Allen Code Co LLC, Winchester, VA</li>
            </ul>

            <h2>15. Data Protection Officer</h2>
            <p>
              For privacy-related inquiries, you may contact our designated privacy contact at 
              privacy@myteacherstoolbox.com.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
