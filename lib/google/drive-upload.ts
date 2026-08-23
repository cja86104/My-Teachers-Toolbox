import 'server-only'

/**
 * Uploads a document into a teacher's own Google Drive as a native Google Doc.
 *
 * ── How the conversion works ─────────────────────────────────────────────────
 * We send .docx bytes but declare the TARGET mimeType as
 * application/vnd.google-apps.document. Drive converts on ingest, so what lands
 * in the teacher's Drive is a real Google Doc she can open and edit — not a
 * .docx attachment she has to convert herself. That conversion is the entire
 * point of the integration; without it this is just a download with extra steps.
 *
 * ── Scope reminder ───────────────────────────────────────────────────────────
 * drive.file grants per-file access to files this app creates. That is enough
 * to create a file and read back its link, and is deliberately not enough to
 * list, open or touch anything else the teacher owns.
 */

const UPLOAD_ENDPOINT =
  'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,webViewLink'

const DOCX_MIME =
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
const GOOGLE_DOC_MIME = 'application/vnd.google-apps.document'

export interface DriveUploadResult {
  id: string
  name: string
  webViewLink: string
}

/** Raised when Google rejects the upload, so callers can map status to message. */
export class DriveUploadError extends Error {
  readonly status: number
  constructor(status: number, message: string) {
    super(message)
    this.name = 'DriveUploadError'
    this.status = status
  }
}

export async function uploadDocxAsGoogleDoc(params: {
  accessToken: string
  fileName: string
  docx: ArrayBuffer
}): Promise<DriveUploadResult> {
  const boundary = `mtt-${crypto.randomUUID()}`

  const metadata = {
    name: params.fileName,
    mimeType: GOOGLE_DOC_MIME,
  }

  // Multipart/related built by hand rather than with FormData: Drive's
  // multipart upload requires the metadata part to be the first body part with
  // its own Content-Type, which FormData's field encoding does not produce.
  const encoder = new TextEncoder()
  const head = encoder.encode(
    `--${boundary}\r\n` +
      'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
      `${JSON.stringify(metadata)}\r\n` +
      `--${boundary}\r\n` +
      `Content-Type: ${DOCX_MIME}\r\n\r\n`,
  )
  const tail = encoder.encode(`\r\n--${boundary}--\r\n`)

  const body = new Uint8Array(head.length + params.docx.byteLength + tail.length)
  body.set(head, 0)
  body.set(new Uint8Array(params.docx), head.length)
  body.set(tail, head.length + params.docx.byteLength)

  const response = await fetch(UPLOAD_ENDPOINT, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${params.accessToken}`,
      'Content-Type': `multipart/related; boundary=${boundary}`,
    },
    body,
  })

  if (!response.ok) {
    // Status only. Drive error bodies can echo request context.
    throw new DriveUploadError(
      response.status,
      `Google Drive rejected the upload (status ${response.status}).`,
    )
  }

  const data = (await response.json()) as Partial<DriveUploadResult>

  if (!data.id || !data.webViewLink) {
    throw new DriveUploadError(
      502,
      'Google Drive accepted the upload but returned no file link.',
    )
  }

  return {
    id: data.id,
    name: data.name ?? params.fileName,
    webViewLink: data.webViewLink,
  }
}
