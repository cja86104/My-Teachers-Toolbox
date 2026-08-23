import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { requireActiveSubscription } from '@/lib/supabase/subscription'
import { parseRequestBody } from '@/lib/validation/request'
import { refreshAccessToken } from '@/lib/google/drive-config'
import { getDriveRefreshToken } from '@/lib/google/connection-store'
import { DriveUploadError, uploadDocxAsGoogleDoc } from '@/lib/google/drive-upload'
import { DocumentExporter } from '@/lib/export/document-exporter'

export const maxDuration = 60

/**
 * Saves a generated document into the teacher's Google Drive as a Google Doc.
 *
 * The .docx is built HERE from the validated document structure rather than
 * accepted as an upload from the browser. That keeps the server from
 * forwarding arbitrary client-supplied bytes to a third party under the
 * teacher's own credentials, and means the file in Drive is built by the same
 * code as the file behind the Download button.
 */

const TableContentSchema = z.object({
  headers: z.array(z.string().max(500)).max(20).optional(),
  rows: z.array(z.array(z.string().max(2_000)).max(20)).max(200).optional(),
})

const SectionSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('text'),
    section_title: z.string().max(500),
    content: z.string().max(20_000),
  }),
  z.object({
    type: z.literal('grid'),
    section_title: z.string().max(500),
    content: z.string().max(20_000),
  }),
  z.object({
    type: z.literal('table'),
    section_title: z.string().max(500),
    content: TableContentSchema,
  }),
  z.object({
    type: z.literal('form_fields'),
    section_title: z.string().max(500),
    content: z
      .array(
        z.object({
          label: z.string().max(500),
          width: z.enum(['full', 'half', 'third']).optional(),
        }),
      )
      .max(100),
  }),
  z.object({
    type: z.literal('checklist'),
    section_title: z.string().max(500),
    content: z.array(z.object({ item: z.string().max(2_000) })).max(200),
  }),
])

const SaveSchema = z.object({
  document: z.object({
    title: z.string().min(1).max(300),
    description: z.string().max(2_000),
    content: z.object({
      header: z.string().max(1_000),
      sections: z.array(SectionSchema).max(60),
      footer: z.string().max(1_000).optional(),
    }),
    print_instructions: z.string().max(2_000).optional(),
    usage_tips: z.array(z.string().max(1_000)).max(50).optional(),
  }),
})

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const subscriptionBlock = await requireActiveSubscription(supabase, user.id)
    if (subscriptionBlock) return subscriptionBlock

    const { data: body, response: invalid } = await parseRequestBody(
      request,
      SaveSchema,
    )
    if (invalid) return invalid

    const refreshToken = await getDriveRefreshToken(user.id)
    if (!refreshToken) {
      // 409 rather than 403: the request is legitimate, the account simply has
      // no Drive connected yet. The client turns this into a Connect prompt.
      return NextResponse.json(
        { error: 'Google Drive is not connected.', code: 'not_connected' },
        { status: 409 },
      )
    }

    const accessToken = await refreshAccessToken(refreshToken)

    const exporter = new DocumentExporter(body.document)
    const docxBlob = await exporter.toDOCX()

    const result = await uploadDocxAsGoogleDoc({
      accessToken,
      fileName: body.document.title,
      docx: await docxBlob.arrayBuffer(),
    })

    return NextResponse.json({
      saved: true,
      name: result.name,
      webViewLink: result.webViewLink,
    })
  } catch (error) {
    if (error instanceof DriveUploadError) {
      console.error('[google/drive/save] Upload rejected:', error.message)
      return NextResponse.json(
        { error: 'Google Drive would not accept the file. Please try again.' },
        { status: 502 },
      )
    }

    // A refresh that fails usually means the teacher revoked access from their
    // Google account page. Say so plainly rather than showing a generic error —
    // the fix is to reconnect, and she cannot guess that.
    const message = error instanceof Error ? error.message : 'unknown error'
    if (message.includes('token refresh failed')) {
      console.error('[google/drive/save] Refresh token rejected by Google.')
      return NextResponse.json(
        {
          error:
            'Your Google Drive connection is no longer valid. Please reconnect it.',
          code: 'reauth_required',
        },
        { status: 409 },
      )
    }

    console.error('[google/drive/save] Failed:', message)
    return NextResponse.json(
      { error: 'Could not save to Google Drive.' },
      { status: 500 },
    )
  }
}
