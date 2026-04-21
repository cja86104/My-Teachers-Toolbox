import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { requireActiveSubscription } from '@/lib/supabase/subscription'
import pdf from 'pdf-parse'
import mammoth from 'mammoth'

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
    const file = formData.get('file') as File
    const grade_level = formData.get('grade_level') as string
    const subject = formData.get('subject') as string
    const document_type = formData.get('document_type') as string
    const description = formData.get('description') as string

    if (!file) {
      return NextResponse.json({ error: 'File is required' }, { status: 400 })
    }

    // Validate file type
    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain'
    ]
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: 'Invalid file type. Please upload PDF, DOC, DOCX, or TXT files.' },
        { status: 400 }
      )
    }

    // Validate file size (10MB max)
    const maxSize = 10 * 1024 * 1024
    if (file.size > maxSize) {
      return NextResponse.json({ error: 'File too large. Maximum size is 10MB.' }, { status: 400 })
    }

    // Extract text content from the file BEFORE uploading
    const rawText = await extractTextFromFile(file)
    const extractedText = cleanExtractedText(rawText)
    
    if (extractedText) {
    } else {
      console.warn(`No text extracted from ${file.name}`)
    }

    // Generate unique file path
    const fileExt = file.name.split('.').pop()?.toLowerCase() || 'pdf'
    const fileName = `${user.id}/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`

    // Map MIME type to simple file type for database constraint
    const fileTypeMap: Record<string, string> = {
      'application/pdf': 'pdf',
      'application/msword': 'doc',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
      'text/plain': 'txt'
    }
    const simpleFileType = fileTypeMap[file.type] || fileExt

    // Upload to Supabase Storage
    const { data: uploadData, error: uploadError } = await supabase.storage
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
        grade_level: grade_level || null,
        subject: subject || null,
        document_type: document_type || 'other',
        description: description || null,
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
    const documentId = searchParams.get('id')

    if (!documentId) {
      return NextResponse.json({ error: 'Document ID is required' }, { status: 400 })
    }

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
