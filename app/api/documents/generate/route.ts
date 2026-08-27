export const maxDuration = 300

import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { requireActiveSubscription } from '@/lib/supabase/subscription'
import { parseRequestBody } from '@/lib/validation/request'
import { generateJSONWithAI, type AITier } from '@/lib/ai/deepseek'
import { recordAIUsage } from '@/lib/ai/usage'
import { toSSEResponse } from '@/lib/ai/sse'
import { parseAIResponse } from '@/lib/api-utils'

const DOCUMENT_CATEGORY_KEYS = [
  'administrative',
  'printables',
  'student_forms',
  'organizers',
  'permissions',
  'checklists',
  'rewards',
  'data_tracking',
] as const

type DocumentCategoryKey = (typeof DOCUMENT_CATEGORY_KEYS)[number]

const POSTRequestSchema = z.object({
  document_type: z.string().min(1).max(500),
  // Optional because document_type is free text and the picker's category
  // filter can be "all". When the client does know the category it is
  // authoritative; otherwise resolveCategory falls back to matching the typed
  // string against the example lists below.
  category: z.enum(DOCUMENT_CATEGORY_KEYS).optional(),
  grade_level: z.string().max(100).optional(),
  subject: z.string().max(500).optional(),
  school_name: z.string().max(500).optional(),
  teacher_name: z.string().max(500).optional(),
  specific_details: z.string().max(5_000).optional(),
  include_fields: z.string().max(5_000).optional(),
})

// Document categories that DON'T overlap with other app features
const DOCUMENT_CATEGORIES = {
  administrative: {
    name: 'Administrative & Tracking',
    examples: ['Attendance sheet', 'Sign-in/out log', 'Lunch count form', 'Grade book template', 'Missing work tracker', 'Dismissal list', 'Bus roster', 'Carpool list']
  },
  printables: {
    name: 'Classroom Printables',
    examples: ['Seating chart', 'Schedule poster', 'Hall pass', 'Name tags', 'Labels', 'Classroom job chart', 'Birthday chart', 'Calendar template']
  },
  student_forms: {
    name: 'Student Forms',
    examples: ['Behavior contract', 'Reflection sheet', 'Goal setting sheet', 'Self-assessment', 'Reading log', 'Book report template', 'Homework tracker', 'Assignment planner']
  },
  organizers: {
    name: 'Graphic Organizers',
    examples: ['Story map', 'Venn diagram', 'KWL chart', 'Cause and effect', 'Main idea web', 'Sequence chart', 'Character traits map', 'Compare/contrast']
  },
  permissions: {
    name: 'Permission & Paperwork',
    examples: ['Field trip permission slip', 'Photo release form', 'Volunteer sign-up', 'Supply list', 'Donation request', 'Technology agreement', 'Library card form']
  },
  checklists: {
    name: 'Checklists & Routines',
    examples: ['Morning routine checklist', 'End of day checklist', 'Packing up checklist', 'Center rotation chart', 'Clean up checklist', 'Writing process checklist', 'Math problem checklist']
  },
  rewards: {
    name: 'Rewards & Incentives',
    examples: ['Punch card', 'Reward chart', 'Prize menu', 'Positive note home', 'Achievement certificate', 'Star chart', 'Brag tag template', 'Class reward tracker']
  },
  data_tracking: {
    name: 'Data & Progress Tracking',
    examples: ['Sight word tracker', 'Math fact tracker', 'Fluency tracker', 'Skill mastery checklist', 'IEP goal tracker', 'Intervention log', 'Anecdotal notes template', 'Conference notes']
  }
}

// This one route spans three tiers, because its eight categories differ in
// stakes rather than in shape: an IEP goal tracker and a punch card are the
// same API call and should not be the same model.
const CATEGORY_TIER: Record<DocumentCategoryKey, AITier> = {
  data_tracking: 'pro',
  permissions: 'bilingual',
  administrative: 'lite',
  printables: 'lite',
  student_forms: 'lite',
  organizers: 'lite',
  checklists: 'lite',
  rewards: 'lite',
}

// Resolves the tier for a request, in descending order of confidence:
// an explicit category, then an exact match against the example documents the
// picker offers (most documents are created by clicking one), then a default.
//
// The default is 'pro' rather than the majority 'lite' because the cost of
// guessing wrong is asymmetric. Unmatched free text is as likely to be
// "IEP goal tracker for Marcus" as it is to be a name tag, and routing
// compliance-adjacent paperwork to the cheapest tier is the worse error.
function resolveCategory(
  documentType: string,
  explicit: DocumentCategoryKey | undefined,
): { category: DocumentCategoryKey | null; tier: AITier } {
  if (explicit) return { category: explicit, tier: CATEGORY_TIER[explicit] }

  const needle = documentType.trim().toLowerCase()
  for (const key of DOCUMENT_CATEGORY_KEYS) {
    const matched = DOCUMENT_CATEGORIES[key].examples.some(
      (example) => example.toLowerCase() === needle,
    )
    if (matched) return { category: key, tier: CATEGORY_TIER[key] }
  }

  return { category: null, tier: 'pro' }
}

export async function POST(request: NextRequest) {
  const startTime = Date.now()
  
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const subscriptionBlock = await requireActiveSubscription(supabase, user.id)
    if (subscriptionBlock) return subscriptionBlock

    const { data: body, response: invalid } = await parseRequestBody(
      request,
      POSTRequestSchema,
    )
    if (invalid) return invalid
    const {
      document_type,
      category,
      grade_level,
      subject,
      school_name,
      teacher_name,
      specific_details,
      include_fields,
    } = body

    const systemPrompt = `You are an expert educational document designer creating professional, ready-to-use classroom documents for teachers.

CRITICAL REQUIREMENTS:
1. Create COMPLETE, PROFESSIONAL documents ready for immediate use
2. Include appropriate fields, headers, and formatting
3. Use clear, teacher-friendly language
4. Make it PRINTABLE - consider layout and spacing
5. Include all necessary sections for the document type

DOCUMENT CONTEXT:
- Grade Level: ${grade_level || 'Not specified'}
- Subject: ${subject || 'General'}
- School Name: ${school_name || '[School Name]'}
- Teacher Name: ${teacher_name || '[Teacher Name]'}
- Specific Details: ${specific_details || 'None provided'}
- Requested Fields: ${include_fields || 'Standard fields'}

RESPONSE FORMAT:
Return a JSON object with this structure:
{
  "title": "Document title",
  "description": "Brief description of what this document is for",
  "content": {
    "header": "Header text with school/teacher info",
    "sections": [
      {
        "section_title": "Section name or empty string",
        "content": "The actual content - can be text, table data, form fields, etc.",
        "type": "text|table|form_fields|checklist|grid"
      }
    ],
    "footer": "Footer text if applicable"
  },
  "print_instructions": "Any special printing instructions (landscape, card stock, etc.)",
  "usage_tips": ["Tip 1 for using this document", "Tip 2"]
}

For tables, format content as:
{
  "headers": ["Column1", "Column2"],
  "rows": [["data", "data"], ["data", "data"]]
}

For form_fields, format content as:
[
  {"label": "Field Label", "type": "text|date|checkbox|signature", "width": "full|half|third"}
]

For checklists, format content as:
[
  {"item": "Checklist item", "checked": false}
]

Make documents that teachers will LOVE to use - professional, practical, and beautiful.`

    const userMessage = `Create a professional ${document_type} document for a ${grade_level || 'K-6'} classroom.

${specific_details ? `Specific requirements: ${specific_details}` : ''}

Make it complete and ready to print.`

    const { tier } = resolveCategory(document_type, category)

    const response = await generateJSONWithAI(systemPrompt, userMessage, 4096, undefined, {
      tier,
    })

    // Cost/usage audit trail. Recorded immediately after the call because
    // the OpenRouter bill is incurred here — a parse failure further down
    // does not make the spend disappear, and must not hide it from
    // api_usage. recordAIUsage never throws.
    await recordAIUsage({
      userId: user.id,
      actionType: 'document_generation',
      usage: response.usage,
      model: response.model,
      route: '/api/documents/generate',
    })

    const content = response.content
    if (!content) {
      throw new Error('Unexpected response type')
    }

    const data = parseAIResponse<Record<string, unknown>>(content)
    const processingTime = Date.now() - startTime

    return toSSEResponse(JSON.stringify({
      ...data,
      usage: {
        input_tokens: response.usage.input_tokens,
        output_tokens: response.usage.output_tokens,
        cache_creation_input_tokens: response.usage.cache_creation_input_tokens,
        cache_read_input_tokens: response.usage.cache_read_input_tokens,
        processing_time_ms: processingTime,
      }
    }))

  } catch (error) {
    console.error('Document generation error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to generate document' },
      { status: 500 }
    )
  }
}

// GET endpoint returns available categories
export async function GET() {
  try {
    return NextResponse.json({ categories: DOCUMENT_CATEGORIES })
  } catch (error) {
    console.error('Document categories GET error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch document categories' },
      { status: 500 }
    )
  }
}
