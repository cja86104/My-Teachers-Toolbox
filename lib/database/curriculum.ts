import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'

/**
 * Represents a curriculum unit with standards and essential questions
 */
export interface CurriculumUnit {
  id: string
  name: string
  description: string | null
  start_week: number
  end_week: number
  standards: string[] | null
  essential_questions: string[] | null
  resources: string[] | null
}

/**
 * Represents a curriculum map (year-long plan)
 */
export interface CurriculumMap {
  id: string
  name: string
  description: string | null
  grade_level: string
  subject: string
  school_year: string
  curriculum_units: CurriculumUnit[]
}

/**
 * Represents an uploaded curriculum document with extracted text
 */
export interface CurriculumDocument {
  id: string
  file_name: string
  document_type: string
  grade_level: string | null
  subject: string | null
  description: string | null
  extracted_text: string | null
}

/**
 * Complete curriculum context for AI prompts
 */
export interface CurriculumContext {
  /** Curriculum maps with units, standards, and essential questions */
  maps: CurriculumMap[]
  /** Uploaded documents with extracted text */
  documents: CurriculumDocument[]
  /** Formatted text ready for AI prompt injection */
  promptText: string
  /** Summary stats */
  stats: {
    totalMaps: number
    totalUnits: number
    totalDocuments: number
    totalStandards: number
    hasContent: boolean
  }
}

/**
 * Options for fetching curriculum context
 */
export interface CurriculumFetchOptions {
  /** User ID to fetch curriculum for */
  userId: string
  /** Optional grade level filter (e.g., "3", "K", "5") */
  gradeLevel?: string
  /** Optional subject filter (e.g., "Math", "ELA") */
  subject?: string
  /** Maximum characters of document text to include (default: 50000) */
  maxDocumentTextLength?: number
  /** Whether to include full document text (default: true) */
  includeDocumentText?: boolean
}

/**
 * Fetches all relevant curriculum data for a user
 * Used to inject curriculum context into AI prompts
 */
export async function getCurriculumContext(
  options: CurriculumFetchOptions
): Promise<CurriculumContext> {
  const {
    userId,
    gradeLevel,
    subject,
    maxDocumentTextLength = 50000,
    includeDocumentText = true,
  } = options

  const adminClient = createAdminClient()

  // Fetch curriculum maps with units
  let mapsQuery = adminClient
    .from('curriculum_maps')
    .select(`
      id,
      name,
      description,
      grade_level,
      subject,
      school_year,
      curriculum_units (
        id,
        name,
        description,
        start_week,
        end_week,
        standards,
        essential_questions,
        resources
      )
    `)
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  // Apply filters if provided
  if (gradeLevel) {
    mapsQuery = mapsQuery.eq('grade_level', gradeLevel)
  }
  if (subject) {
    mapsQuery = mapsQuery.eq('subject', subject)
  }

  const { data: mapsData, error: mapsError } = await mapsQuery

  if (mapsError) {
    console.error('Error fetching curriculum maps:', mapsError)
  }

  const maps: CurriculumMap[] = (mapsData || []).map((map) => ({
    id: map.id,
    name: map.name,
    description: map.description,
    grade_level: map.grade_level,
    subject: map.subject,
    school_year: map.school_year,
    curriculum_units: (map.curriculum_units || []).sort(
      (a: CurriculumUnit, b: CurriculumUnit) => a.start_week - b.start_week
    ),
  }))

  // Fetch curriculum documents
  let docsQuery = adminClient
    .from('curriculum_documents')
    .select('id, file_name, document_type, grade_level, subject, extracted_text')
    .eq('user_id', userId)
    .order('uploaded_at', { ascending: false })

  // Apply filters if provided
  if (gradeLevel) {
    docsQuery = docsQuery.or(`grade_level.eq.${gradeLevel},grade_level.is.null`)
  }
  if (subject) {
    docsQuery = docsQuery.or(`subject.eq.${subject},subject.is.null`)
  }

  const { data: docsData, error: docsError } = await docsQuery

  if (docsError) {
    console.error('Error fetching curriculum documents:', docsError)
  }

  const documents: CurriculumDocument[] = (docsData || []).map((doc) => ({
    id: doc.id,
    file_name: doc.file_name,
    document_type: doc.document_type,
    grade_level: doc.grade_level,
    subject: doc.subject,
    description: null,
    extracted_text: includeDocumentText ? doc.extracted_text : null,
  }))

  // Calculate stats
  const totalUnits = maps.reduce((sum, map) => sum + map.curriculum_units.length, 0)
  const totalStandards = maps.reduce(
    (sum, map) =>
      sum + map.curriculum_units.reduce((uSum, unit) => uSum + (unit.standards?.length || 0), 0),
    0
  )

  const stats = {
    totalMaps: maps.length,
    totalUnits,
    totalDocuments: documents.length,
    totalStandards,
    hasContent: maps.length > 0 || documents.length > 0,
  }

  // Build prompt text
  const promptText = buildCurriculumPromptText(maps, documents, maxDocumentTextLength)

  return {
    maps,
    documents,
    promptText,
    stats,
  }
}

/**
 * Builds formatted text for injection into AI prompts
 */
function buildCurriculumPromptText(
  maps: CurriculumMap[],
  documents: CurriculumDocument[],
  maxDocumentTextLength: number
): string {
  const sections: string[] = []

  // Add curriculum maps section
  if (maps.length > 0) {
    const mapsSection: string[] = ['=== TEACHER\'S CURRICULUM MAPS ===']
    
    for (const map of maps) {
      mapsSection.push(`\n## ${map.name} (${map.subject}, Grade ${map.grade_level}, ${map.school_year})`)
      
      if (map.description) {
        mapsSection.push(`Description: ${map.description}`)
      }

      if (map.curriculum_units.length > 0) {
        mapsSection.push('\nUnits:')
        
        for (const unit of map.curriculum_units) {
          mapsSection.push(`\n### Unit: ${unit.name} (Weeks ${unit.start_week}-${unit.end_week})`)
          
          if (unit.description) {
            mapsSection.push(`Description: ${unit.description}`)
          }
          
          if (unit.standards && unit.standards.length > 0) {
            mapsSection.push(`Standards: ${unit.standards.join(', ')}`)
          }
          
          if (unit.essential_questions && unit.essential_questions.length > 0) {
            mapsSection.push(`Essential Questions:`)
            unit.essential_questions.forEach((q) => mapsSection.push(`  - ${q}`))
          }
        }
      }
    }
    
    sections.push(mapsSection.join('\n'))
  }

  // Add documents section
  if (documents.length > 0) {
    const docsSection: string[] = ['=== UPLOADED CURRICULUM DOCUMENTS ===']
    
    let totalTextLength = 0
    
    for (const doc of documents) {
      const docHeader = `\n## Document: ${doc.file_name}`
      const docMeta: string[] = []
      
      if (doc.document_type && doc.document_type !== 'other') {
        docMeta.push(`Type: ${doc.document_type}`)
      }
      if (doc.grade_level) {
        docMeta.push(`Grade: ${doc.grade_level}`)
      }
      if (doc.subject) {
        docMeta.push(`Subject: ${doc.subject}`)
      }
      if (doc.description) {
        docMeta.push(`Description: ${doc.description}`)
      }
      
      docsSection.push(docHeader)
      if (docMeta.length > 0) {
        docsSection.push(docMeta.join(' | '))
      }
      
      // Add extracted text if available and within limit
      if (doc.extracted_text) {
        const remainingSpace = maxDocumentTextLength - totalTextLength
        
        if (remainingSpace > 500) {
          let textToAdd = doc.extracted_text
          
          if (textToAdd.length > remainingSpace) {
            textToAdd = textToAdd.substring(0, remainingSpace) + '\n[...document truncated...]'
          }
          
          docsSection.push('\nContent:')
          docsSection.push(textToAdd)
          totalTextLength += textToAdd.length
        } else {
          docsSection.push('[Document text omitted - context limit reached]')
        }
      }
    }
    
    sections.push(docsSection.join('\n'))
  }

  if (sections.length === 0) {
    return ''
  }

  return `
╔════════════════════════════════════════════════════════════════╗
║  TEACHER'S CURRICULUM CONTEXT - USE THIS INFORMATION FIRST!   ║
║  The following is from the teacher's uploaded district         ║
║  curriculum, pacing guides, and planning documents.            ║
║  PRIORITIZE this content over generic standards.               ║
╚════════════════════════════════════════════════════════════════╝

${sections.join('\n\n')}

═══════════════════════════════════════════════════════════════════
END OF CURRICULUM CONTEXT - Reference this when creating content!
═══════════════════════════════════════════════════════════════════
`
}

/**
 * Gets a simplified curriculum summary (no full document text)
 * Useful for quick context checks
 */
export async function getCurriculumSummary(
  userId: string,
  gradeLevel?: string,
  subject?: string
): Promise<{ hasContent: boolean; summary: string }> {
  const context = await getCurriculumContext({
    userId,
    gradeLevel,
    subject,
    includeDocumentText: false,
  })

  if (!context.stats.hasContent) {
    return {
      hasContent: false,
      summary: 'No curriculum documents or maps uploaded.',
    }
  }

  const parts: string[] = []
  
  if (context.stats.totalMaps > 0) {
    parts.push(
      `${context.stats.totalMaps} curriculum map(s) with ${context.stats.totalUnits} unit(s) and ${context.stats.totalStandards} standard(s)`
    )
  }
  
  if (context.stats.totalDocuments > 0) {
    parts.push(`${context.stats.totalDocuments} uploaded document(s)`)
  }

  return {
    hasContent: true,
    summary: parts.join(', '),
  }
}

/**
 * Gets standards from user's curriculum maps for a specific subject
 */
export async function getCurriculumStandards(
  userId: string,
  gradeLevel?: string,
  subject?: string
): Promise<string[]> {
  const context = await getCurriculumContext({
    userId,
    gradeLevel,
    subject,
    includeDocumentText: false,
  })

  const standards = new Set<string>()
  
  for (const map of context.maps) {
    for (const unit of map.curriculum_units) {
      if (unit.standards) {
        for (const standard of unit.standards) {
          standards.add(standard)
        }
      }
    }
  }

  return Array.from(standards)
}

/**
 * Gets the current unit based on week number
 */
export async function getCurrentCurriculumUnit(
  userId: string,
  gradeLevel: string,
  subject: string,
  weekNumber: number
): Promise<CurriculumUnit | null> {
  const context = await getCurriculumContext({
    userId,
    gradeLevel,
    subject,
    includeDocumentText: false,
  })

  for (const map of context.maps) {
    for (const unit of map.curriculum_units) {
      if (weekNumber >= unit.start_week && weekNumber <= unit.end_week) {
        return unit
      }
    }
  }

  return null
}
