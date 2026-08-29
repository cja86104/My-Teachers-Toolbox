import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { Resend } from 'resend'
import { parseRequestBody } from '@/lib/validation/request'

// POST /api/contact
//
// Sends the /contact page form to Chris via Resend. My Teachers Toolbox has
// no actively-monitored support inbox the way chris@allencodeco.com is, so
// -- same as the other Allen Code Co. products -- this lands in Chris's
// inbox directly rather than support@myteacherstoolbox.com.
//
// Required environment variables (set in Vercel project settings, never in code):
//   RESEND_API_KEY       Resend API key
//   CONTACT_FROM_EMAIL   A sender address on a domain verified in Resend,
//                        e.g. "My Teachers Toolbox <notifications@myteacherstoolbox.com>"
//   CONTACT_TO_EMAIL     Where messages should land (falls back to
//                        chris@allencodeco.com if unset)

const TOPICS = [
  'General',
  'Technical Issue',
  'Billing Question',
  'Feature Request',
  'School/District Pricing',
  'Refund Request',
  'Partnership Inquiry',
] as const

const ContactSchema = z
  .object({
    name: z.string().trim().min(1).max(200),
    email: z.string().trim().email().max(320),
    topic: z.enum(TOPICS).default('General'),
    message: z.string().trim().min(10).max(5_000),
  })
  .strict()

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

export async function POST(request: NextRequest) {
  const resendApiKey = process.env.RESEND_API_KEY
  const fromEmail = process.env.CONTACT_FROM_EMAIL

  if (!resendApiKey || !fromEmail) {
    console.error('Missing RESEND_API_KEY or CONTACT_FROM_EMAIL environment variable')
    return NextResponse.json(
      { error: 'Contact form is not configured yet.' },
      { status: 500 },
    )
  }

  const { data, response } = await parseRequestBody(request, ContactSchema)
  if (response) return response

  const { name, email, topic, message } = data
  const toEmail = process.env.CONTACT_TO_EMAIL || 'chris@allencodeco.com'
  const resend = new Resend(resendApiKey)

  try {
    const { error } = await resend.emails.send({
      from: fromEmail,
      to: toEmail,
      replyTo: email,
      subject: `MTT contact form: ${topic} — ${name}`,
      text: `From: ${name} <${email}>\nTopic: ${topic}\n\n${message}`,
      html: `
        <p><strong>From:</strong> ${escapeHtml(name)} &lt;${escapeHtml(email)}&gt;</p>
        <p><strong>Topic:</strong> ${escapeHtml(topic)}</p>
        <p>${escapeHtml(message).replace(/\n/g, '<br/>')}</p>
      `,
    })

    if (error) {
      console.error('Resend send failed:', error)
      return NextResponse.json(
        { error: 'Could not send your message. Please email support@myteacherstoolbox.com directly.' },
        { status: 502 },
      )
    }

    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('Resend send threw:', err)
    return NextResponse.json(
      { error: 'Could not send your message. Please email support@myteacherstoolbox.com directly.' },
      { status: 502 },
    )
  }
}
