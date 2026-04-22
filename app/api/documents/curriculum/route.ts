import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { requireActiveSubscription } from '@/lib/supabase/subscription'
import pdf from 'pdf-parse'
import mammoth from 'mammoth'

/**
 * Allowed values for the curriculum metadata fields. Kept in sync with
 * components/documents/my-curriculum.tsx (DOCUMENT_TYPES and GRADE_LEVELS).
 * If either list changes, update both files together.
 */
const DOCUMENT_TYPES = [
  'pacing_guide',
  'scope_sequence',
  'curriculum_map',
  'standards_doc',
  'unit_plan',
  'district_guide',
  'other',
] as const

const GRADE_LEVELS = ['K', '1', '2', '3', '4', '5', '6', 'multi'] as const

/**
 * Zod schema for the non-file fields of the upload. The file itself is
 * validated imperatively below (instanceof File + MIME allowlist + size cap)
 * because Zod's role here is to validate user-supplied metadata, not the
 * binary payload.
 */
const CurriculumFieldsSchema = z.object({
  grade_level: z.enum(GRADE_LEVELS).optional(),
  subject: z.string().trim().min(1).max(100).optional(),
  document_type: z.enum(DOCUMENT_TYPES).default('other'),
  description: z.string().trim().max(2_000).optional(),
})

/**
 * Normalize a FormData entry to `string | undefined`. Missing fields,
 * non-string entries (e.g. a File sent under a text field name), and
 * whitespace-only strings all collapse to `undefined` so the Zod schema
 * can use `.optional()` / `.default()` uniformly.
 */
function normalizeFormField(
  value: FormDataEntryValue | null,
): string | undefined {
  if (typeof value !== 'string') return undefined
  const trimmed = value.trim()
  return trimmed === '' ? undefined : trimmed
}

/** Zod schema for DELETE query parameters. */
const DeleteQuerySchema = z.object({
  id: z.string().uuid().max(100),
})

/** Allowed MIME types for curriculum uploads. */
const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
] as const

type AllowedMimeType = (typeof ALLOWED_MIME_TYPES)[number]

/** Type predicate narrowing a raw string to AllowedMimeType. The cast inside
 *  is a readonly-widening cast, not a suppression — Array.includes on a
 *  narrow readonly tuple rejects arbitrary string arguments without it. */
function isAllowedMime(value: string): value is AllowedMimeType {
  return (ALLOWED_MIME_TYPES as readonly string[]).includes(value)
}

/** Map MIME type to simple file type string for the `file_type` DB column. */
const FILE_TYPE_MAP: Record<AllowedMimeType, string> = {
  'application/pdf': 'pdf',
  'application/msword': 'doc',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
    'docx',
  'text/plain': 'txt',
}

/** Maximum upload size in bytes (10 MB). */
const MAX_FILE_SIZE = 10 * 1024 * 1024

/** Maximum file name length stored in DB. */
const MAX_FILE_NAME_LENGTH = 255

/**
 * Extract text content from uploaded files
 * Supports: PDF, DOCX, DOC, TXT
 */
async function extractTextFromFile(file: File): Promise<string | null> {
  try {
    const buffer = Buffer.from(await file.arrayBuffer())

    if (file.type === 'application/pdf') {
      // Extract text from PDF
      const pdfData = await pdf(buffer)
      return pdfData.text?.trim() || null
    }

    if (
      file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
      file.type === 'application/msword'
    ) {
      // Extract text from DOCX/DOC using mammoth
      const result = await mammoth.extractRawText({ buffer })
      return result.value?.trim() || null
    }

    if (file.type === 'text/plain') {
      // Plain text - just decode
      return buffer.toString('utf-8').trim()
    }

    return null
  } catch (error) {
    console.error('Text extraction error:', error)
    return null
  }
}

/**
 * Clean and truncate extracted text for storage
 * Removes excessive whitespace and limits to reasonable size
 */
function cleanExtractedText(text: string | null, maxLength: number = 500000): string | null {
  if (!text) return null

  // Normalize whitespace - replace multiple spaces/newlines with single space
  let cleaned = text
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim()

  // Truncate if too long (500KB text limit)
  if (cleaned.length > maxLength) {
    cleaned = cleaned.substring(0, maxLength) + '\n\n[Document truncated due to length...]'
  }

  return cleaned || null
}

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const subscriptionBlock = await requireActiveSubscription(supabase, user.id)
    if (subscriptionBlock) return subscriptionBlock

    const { data: documents, error } = await supabase
      .from('curriculum_documents')
      .select('*')
      .eq('user_id', user.id)
      .order('uploaded_at', { ascending: false })

    if (error) {
      console.error('Error fetching documents:', error)
      return NextResponse.json({ error: 'Failed to fetch documents' }, { status: 500 })
    }

    return NextResponse.json({ documents: documents || [] })

  } catch (error) {
    console.error('Curriculum fetch error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch curriculum' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const subscriptionBlock = await requireActiveSubscription(supabase, user.id)
    if (subscriptionBlock) return subscriptionBlock

    const formData = await request.formData()

    // Validate the uploaded file: must be a File instance, must be one of the
    // allowed MIME types, must fit under the size cap, and must have a
    // reasonably sized file name for DB storage.
    const fileEntry = formData.get('file')
    if (!(fileEntry instanceof File)) {
      return NextResponse.json({ error: 'File is required' }, { status: 400 })
    }
    const file = fileEntry

    if (!isAllowedMime(file.type)) {
      return NextResponse.json(
        { error: 'Invalid file type. Please upload PDF, DOC, DOCX, or TXT files.' },
        { status: 400 }
      )
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ error: 'File too large. Maximum size is 10MB.' }, { status: 400 })
    }

    if (file.name.length > MAX_FILE_NAME_LENGTH) {
      return NextResponse.json(
        { error: `File name too long. Maximum is ${MAX_FILE_NAME_LENGTH} characters.` },
        { status: 400 }
      )
    }

    // Validate the accompanying metadata fields. Empty/missing fields
    // normalize to undefined so Zod's .optional()/.default() apply uniformly.
    const fieldsResult = CurriculumFieldsSchema.safeParse({
      grade_level: normalizeFormField(formData.get('grade_level')),
      subject: normalizeFormField(formData.get('subject')),
      document_type: normalizeFormField(formData.get('document_type')),
      description: normalizeFormField(formData.get('description')),
    })
    if (!fieldsResult.success) {
      return NextResponse.json(
        {
          error: 'Invalid request body',
          details: fieldsResult.error.flatten().fieldErrors,
        },
        { status: 400 }
      )
    }
    const { grade_level, subject, document_type, description } = fieldsResult.data

    // Extract text content from the file BEFORE uploading
    const rawText = await extractTextFromFile(file)
    const extractedText = cleanExtractedText(rawText)

    if (!extractedText) {
      console.warn(`No text extracted from ${file.name}`)
    }

    // Generate unique file path. Extension is derived from the MIME type map
    // (which we've already validated against the allowlist) rather than from
    // the client-supplied file name, so the storage path is never influenced
    // by user input beyond the user.id scope prefix.
    const simpleFileType = FILE_TYPE_MAP[file.type]
    const fileName = `${user.id}/${Date.now()}-${Math.random().toString(36).substring(7)}.${simpleFileType}`

    // Upload to Supabase Storage
    const { error: uploadError } = await supabase.storage
      .from('curriculum-documents')
      .upload(fileName, file, {
        contentType: file.type,
        upsert: false
      })

    if (uploadError) {
      console.error('Upload error:', uploadError)
      return NextResponse.json({ error: 'Failed to upload file' }, { status: 500 })
    }

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from('curriculum-documents')
      .getPublicUrl(fileName)

    // Save document record to database WITH extracted text
    const { data: document, error: dbError } = await supabase
      .from('curriculum_documents')
      .insert({
        user_id: user.id,
        file_name: file.name,
        file_path: fileName,
        file_url: publicUrl,
        file_type: simpleFileType,
        file_size: file.size,
        grade_level: grade_level ?? null,
        subject: subject ?? null,
        document_type: document_type,
        description: description ?? null,
        extracted_text: extractedText,
        uploaded_at: new Date().toISOString(),
      })
      .select()
      .single()

    if (dbError) {
      console.error('Database error:', dbError)
      // Try to delete uploaded file if database insert fails
      await supabase.storage.from('curriculum-documents').remove([fileName])
      return NextResponse.json({ error: 'Failed to save document record' }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      document,
      text_extracted: !!extractedText,
      text_length: extractedText?.length || 0,
      message: extractedText
        ? `Document uploaded and ${extractedText.length.toLocaleString()} characters extracted`
        : 'Document uploaded (no text extracted)'
    })

  } catch (error) {
    console.error('Curriculum upload error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to upload curriculum' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const subscriptionBlock = await requireActiveSubscription(supabase, user.id)
    if (subscriptionBlock) return subscriptionBlock

    const { searchParams } = new URL(request.url)
    const queryResult = DeleteQuerySchema.safeParse({
      id: searchParams.get('id') ?? undefined,
    })
    if (!queryResult.success) {
      return NextResponse.json(
        {
          error: 'Invalid request',
          details: queryResult.error.flatten().fieldErrors,
        },
        { status: 400 }
      )
    }
    const { id: documentId } = queryResult.data

    // Get document to find file path
    const { data: document, error: fetchError } = await supabase
      .from('curriculum_documents')
      .select('file_path')
      .eq('id', documentId)
      .eq('user_id', user.id)
      .single()

    if (fetchError || !document) {
      return NextResponse.json({ error: 'Document not found' }, { status: 404 })
    }

    // Delete from storage
    const { error: storageError } = await supabase.storage
      .from('curriculum-documents')
      .remove([document.file_path])

    if (storageError) {
      console.error('Storage delete error:', storageError)
    }

    // Delete from database
    const { error: dbError } = await supabase
      .from('curriculum_documents')
      .delete()
      .eq('id', documentId)
      .eq('user_id', user.id)

    if (dbError) {
      console.error('Database delete error:', dbError)
      return NextResponse.json({ error: 'Failed to delete document' }, { status: 500 })
    }

    return NextResponse.json({ success: true, message: 'Document deleted' })

  } catch (error) {
    console.error('Curriculum delete error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to delete curriculum' },
      { status: 500 }
    )
  }
}
