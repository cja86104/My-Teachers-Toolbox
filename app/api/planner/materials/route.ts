export const maxDuration = 300

import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { requireActiveSubscription } from '@/lib/supabase/subscription'
import { parseRequestBody } from '@/lib/validation/request'
import { generateWithAI } from '@/lib/ai/deepseek'
import { recordAIUsage } from '@/lib/ai/usage'
import { toSSEResponse } from '@/lib/ai/sse'

const POSTRequestSchema = z.object({
  material: z.string().min(1).max(500),
  subject: z.string().min(1).max(500),
  gradeLevel: z.string().min(1).max(100),
  lessonContext: z.string().max(5_000).optional(),
  objectives: z.array(z.string().max(500)).max(50).optional(),
})

// Materials that CAN be generated (printable/digital)
const GENERATABLE_KEYWORDS = [
  'worksheet', 'organizer', 'ticket', 'chart', 'rubric', 'checklist',
  'strips', 'cards', 'assessment', 'quiz', 'test', 'problems', 'passage',
  'questions', 'list', 'prompt', 'activity', 'game', 'bingo', 'matching',
  'sorting', 'sequencing', 'template', 'form', 'tracker', 'log', 'certificate',
  'award', 'label', 'sign', 'poster', 'diagram', 'timeline', 'map', 'web',
  'venn', 'kwl', 't-chart', 'anchor', 'reference', 'fact', 'practice'
]

// Physical materials that CANNOT be generated
const PHYSICAL_ONLY = [
  'marker', 'pencil', 'pen', 'crayon', 'scissors', 'glue', 'tape',
  'whiteboard', 'easel', 'projector', 'computer', 'tablet', 'manipulative',
  'block', 'cube', 'counter', 'dice', 'spinner', 'book', 'textbook',
  'novel', 'folder', 'binder', 'sticky note', 'post-it', 'timer', 'clock',
  'highlighter', 'eraser', 'ruler', 'protractor', 'calculator', 'chair',
  'desk', 'table', 'carpet', 'bucket', 'bin', 'container', 'journal',
  'notebook', 'paper'
]

function canGenerate(material: string): boolean {
  const lower = material.toLowerCase()
  const isPhysical = PHYSICAL_ONLY.some(p => lower.includes(p))
  if (isPhysical && !GENERATABLE_KEYWORDS.some(g => lower.includes(g))) {
    return false
  }
  return GENERATABLE_KEYWORDS.some(g => lower.includes(g)) || lower.length > 3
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

    const { data: body, response: invalid } = await parseRequestBody(
      request,
      POSTRequestSchema,
    )
    if (invalid) return invalid
    const { material, subject, gradeLevel, lessonContext, objectives } = body

    if (!canGenerate(material)) {
      return NextResponse.json({ error: 'This is a physical material that cannot be generated digitally' }, { status: 400 })
    }

    // DYNAMIC PROMPT - AI decides the best format
    const systemPrompt = `You are an EXPERT elementary curriculum designer creating PROFESSIONAL, PRINT-READY classroom materials.

YOUR TASK: Analyze what "${material}" is and create the BEST possible printable version.

CRITICAL REQUIREMENTS:
1. FILL THE ENTIRE PAGE - maximize value for teachers
2. PROFESSIONAL QUALITY - like published curriculum materials
3. VISUALLY ENGAGING - appropriate for elementary students
4. IMMEDIATELY USABLE - zero modifications needed
5. AGE-APPROPRIATE for Grade ${gradeLevel}

STEP 1: Determine the best FORMAT for "${material}":

FORMAT OPTIONS (pick the most appropriate):
- "strips" = Individual cut-out strips (sentences, phrases, sequence steps) - use for anything that students physically arrange, sort, or sequence. 10-12 strips.
- "cards" = Grid of cards to cut apart (vocabulary, task cards, math facts, game cards, matching). 12-16 cards.
- "graphic_organizer" = Visual thinking tool (webs, Venn diagrams, T-charts, KWL, cause/effect, story maps, flow charts). 4-6 sections with writing space.
- "worksheet" = Practice problems, fill-in-blank, short answer. 12-20 problems.
- "anchor_chart" = Classroom poster/reference (rules, steps, examples). Large text, 3-5 sections.
- "checklist" = Self-monitoring list with checkboxes. 10-15 items grouped into sections.
- "rubric" = Assessment scoring guide. 4-5 criteria with 4 levels each.
- "exit_ticket" = Quick assessment (2-3 questions). Include 2 copies per page.
- "reference" = Fact chart, multiplication table, number line, alphabet chart.
- "game" = Bingo board, spinner, game board elements.

STEP 2: Generate COMPLETE content in this JSON structure:

{
  "title": "Engaging, specific title",
  "format": "strips|cards|graphic_organizer|worksheet|anchor_chart|checklist|rubric|exit_ticket|reference|game",
  "teacherNote": "Quick setup/usage tip",
  "content": { ...format-specific content below... }
}

CONTENT STRUCTURES BY FORMAT:

For "strips":
{ "strips": [{ "number": 1, "text": "Content", "icon": "emoji" }, ...], "answerKey": "optional" }

For "cards":
{ "cards": [{ "front": "Term/Question", "back": "Definition/Answer (optional)", "icon": "emoji" }, ...], "activityIdeas": ["idea1", "idea2"] }

For "graphic_organizer":
{ "organizerType": "web|venn|tchart|kwl|sequence|cause_effect|story_map|compare", "centerLabel": "Main topic (if applicable)", "sections": [{ "label": "Section name", "prompt": "Guiding question", "lines": 5 }, ...] }

For "worksheet":
{ "directions": "Clear instructions", "wordBank": ["word1", "word2"] (optional), "problems": ["1. Problem text", "2. Problem text", ...], "challenge": "Bonus problem (optional)" }

For "anchor_chart":
{ "subtitle": "Tagline", "memoryTrick": "Acronym or rhyme (optional)", "sections": [{ "heading": "Topic", "icon": "emoji", "points": ["point1", "point2"] }, ...], "examples": ["ex1", "ex2"] }

For "checklist":
{ "sections": [{ "heading": "Phase name", "items": [{ "text": "Action item", "icon": "emoji" }, ...] }, ...], "celebration": "Encouraging completion message" }

For "rubric":
{ "criteria": [{ "name": "Criteria", "weight": 25, "levels": { "4": "Exceeds desc", "3": "Meets desc", "2": "Approaching desc", "1": "Beginning desc" } }, ...], "totalPoints": 100 }

For "exit_ticket":
{ "questions": [{ "number": 1, "question": "Question text", "type": "short_answer|multiple_choice", "options": ["A", "B", "C"] (if MC) }, ...], "selfAssessment": "How well do I understand?" }

For "reference":
{ "chartType": "multiplication|hundreds|number_line|alphabet|custom", "data": [[row1], [row2]] or [item1, item2], "labels": { "title": "Chart title", "xAxis": "", "yAxis": "" } }

For "game":
{ "gameType": "bingo|spinner|board", "items": ["item1", "item2", ...], "instructions": "How to play" }

IMPORTANT: Generate SUBSTANTIAL content. Fill arrays with real, useful items - not placeholders.`

    const userMessage = `Create: "${material}"

Subject: ${subject}
Grade: ${gradeLevel}
Lesson Context: ${lessonContext || 'Skill practice'}
Objectives: ${objectives?.join(', ') || 'Practice and reinforcement'}

Analyze what this material should be and generate the complete, ready-to-print version. Return ONLY valid JSON.`

    const response = await generateWithAI(systemPrompt, userMessage, 4000, 0.7, { tier: 'pro' })

    // Cost/usage audit trail. Recorded immediately after the call because
    // the OpenRouter bill is incurred here — a parse failure further down
    // does not make the spend disappear, and must not hide it from
    // api_usage. recordAIUsage never throws.
    await recordAIUsage({
      userId: user.id,
      actionType: 'document_generation',
      usage: response.usage,
      model: response.model,
      route: '/api/planner/materials',
    })

    const textContent = response.content
    if (!textContent) {
      throw new Error('No response from AI')
    }

    let materialData
    try {
      // Clean and extract JSON
      let clean = textContent
        .replace(/```json\s*/gi, '')
        .replace(/```\s*/g, '')
        .replace(/^[\s\S]*?(?=\{)/, '')
        .trim()
      
      const match = clean.match(/\{[\s\S]*\}/)
      if (match) {
        materialData = JSON.parse(match[0])
      } else {
        throw new Error('No JSON found')
      }
    } catch (e) {
      console.error('Parse error:', e, textContent.substring(0, 500))
      return NextResponse.json({ error: 'Failed to parse material' }, { status: 500 })
    }

    const html = renderMaterial(materialData, gradeLevel, subject)

    return toSSEResponse(JSON.stringify({
      success: true,
      material: materialData,
      html,
      filename: `${materialData.title?.replace(/[^a-zA-Z0-9]/g, '-').toLowerCase() || 'material'}.html`,
    }))
  } catch (error) {
    console.error('Material generation error:', error)
    return NextResponse.json({ error: 'Failed to generate material' }, { status: 500 })
  }
}


// ============================================================
// RENDERER TYPES — shapes returned by the AI for each format
// ============================================================

interface StripItem   { number?: number; text: string; icon?: string }
interface CardItem    { icon?: string; front?: string; word?: string; term?: string; back?: string }
interface GoSection   { label: string; prompt?: string; lines?: number }
interface AnchorSection { icon?: string; heading: string; points?: string[] }
interface CheckItem   { text?: string; icon?: string }
interface CheckSection { heading?: string; items?: (string | CheckItem)[] }
interface RubricCriterion { name: string; weight?: number; levels?: Record<string, string> }
interface ExitQuestion { number: number; question: string; type?: string; options?: string[] }

interface StripsContent    { strips?: StripItem[]; answerKey?: string }
interface CardsContent     { cards?: CardItem[]; activityIdeas?: string[] }
interface GoContent        { sections?: GoSection[]; centerLabel?: string }
interface WorksheetContent { directions?: string; wordBank?: string[]; problems?: string[]; writingPrompt?: string; writingLines?: number; challenge?: string }
interface AnchorContent    { sections?: AnchorSection[]; subtitle?: string; memoryTrick?: string; examples?: string[] }
interface ChecklistContent { sections?: CheckSection[]; celebration?: string }
interface RubricContent    { criteria?: RubricCriterion[]; totalPoints?: number }
interface ExitContent      { questions?: ExitQuestion[]; selfAssessment?: string }
interface ReferenceContent { chartType?: string; data?: unknown[][] }
interface GameContent      { gameType?: string; items?: string[]; instructions?: string }

type FormatContent =
  | StripsContent | CardsContent | GoContent | WorksheetContent
  | AnchorContent | ChecklistContent | RubricContent | ExitContent
  | ReferenceContent | GameContent

interface MaterialPayload {
  format?: string
  title?: string
  theme?: string
  teacherNote?: string
  content?: FormatContent
}

// ============================================================
// DYNAMIC RENDERER - Handles any format the AI returns
// ============================================================

function renderMaterial(data: MaterialPayload, grade: string, subject: string): string {
  const format = data.format || 'worksheet'
  const title = data.title || 'Classroom Material'
  const content = data.content || {}
  
  const styles = getStyles()
  let body = ''

  switch (format) {
    case 'strips':           body = renderStrips(data, content as StripsContent); break
    case 'cards':            body = renderCards(data, content as CardsContent); break
    case 'graphic_organizer':body = renderGraphicOrganizer(data, content as GoContent); break
    case 'anchor_chart':     body = renderAnchorChart(data, content as AnchorContent); break
    case 'checklist':        body = renderChecklist(data, content as ChecklistContent); break
    case 'rubric':           body = renderRubric(data, content as RubricContent); break
    case 'exit_ticket':      body = renderExitTicket(data, content as ExitContent); break
    case 'reference':        body = renderReference(data, content as ReferenceContent); break
    case 'game':             body = renderGame(data, content as GameContent); break
    default:                 body = renderWorksheet(data, content as WorksheetContent); break
  }

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title} - Grade ${grade} ${subject}</title>
  ${styles}
</head>
<body>${body}</body>
</html>`
}

function getStyles(): string {
  return `<style>
    @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800&display=swap');
    * { box-sizing: border-box; margin: 0; padding: 0; }
    @media print { 
      body { margin: 0; padding: 0.25in; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      .no-print { display: none !important; }
      @page { margin: 0.25in; }
    }
    body { font-family: 'Nunito', Arial, sans-serif; max-width: 8.5in; margin: 0 auto; padding: 0.3in; background: white; color: #333; line-height: 1.4; }
    
    .header { text-align: center; padding-bottom: 10px; margin-bottom: 12px; border-bottom: 4px solid #3b82f6; }
    .header h1 { font-size: 24px; font-weight: 800; color: #1e40af; margin-bottom: 4px; }
    .header .subtitle { font-size: 13px; color: #666; }
    
    .name-row { display: flex; justify-content: space-between; margin-bottom: 12px; font-size: 13px; }
    .name-row label { font-weight: 700; margin-right: 5px; }
    .name-row .field { border-bottom: 2px solid #333; min-width: 150px; display: inline-block; }
    
    .teacher-note { background: linear-gradient(135deg, #fef3c7, #fde68a); border-left: 4px solid #f59e0b; padding: 8px 12px; margin-bottom: 12px; border-radius: 0 8px 8px 0; font-size: 12px; }
    
    .cut-line { border-top: 2px dashed #999; height: 16px; display: flex; align-items: center; padding-left: 5px; color: #999; font-size: 10px; }
    .cut-line::before { content: '✂️'; margin-right: 5px; }
    
    /* Strips */
    .strip { border: 3px solid #1e40af; padding: 12px 15px; background: linear-gradient(to right, #eff6ff, white); display: flex; align-items: center; gap: 12px; min-height: 52px; }
    .strip:nth-child(4n) { background: linear-gradient(to right, #fef3c7, white); border-color: #b45309; }
    .strip:nth-child(4n+2) { background: linear-gradient(to right, #dcfce7, white); border-color: #15803d; }
    .strip:nth-child(4n+3) { background: linear-gradient(to right, #fce7f3, white); border-color: #be185d; }
    .strip-num { background: #1e40af; color: white; width: 26px; height: 26px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 13px; flex-shrink: 0; }
    .strip:nth-child(4n) .strip-num { background: #b45309; }
    .strip:nth-child(4n+2) .strip-num { background: #15803d; }
    .strip:nth-child(4n+3) .strip-num { background: #be185d; }
    .strip-text { font-size: 18px; font-weight: 600; flex-grow: 1; }
    .strip-icon { font-size: 20px; }
    
    /* Cards Grid */
    .cards-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 0; border: 2px solid #333; }
    .card { border: 2px solid #333; padding: 12px 8px; text-align: center; min-height: 85px; display: flex; flex-direction: column; align-items: center; justify-content: center; background: white; }
    .card:nth-child(odd) { background: #f0f9ff; }
    .card:nth-child(4n+2) { background: #fef3c7; }
    .card:nth-child(4n+3) { background: #dcfce7; }
    .card .icon { font-size: 16px; margin-bottom: 4px; }
    .card .front { font-size: 18px; font-weight: 800; color: #1e40af; }
    .card .back { font-size: 10px; color: #666; margin-top: 4px; border-top: 1px dashed #ccc; padding-top: 4px; }
    
    /* Graphic Organizer */
    .go-container { border: 3px solid #333; border-radius: 12px; padding: 15px; background: white; }
    .go-center { background: #3b82f6; color: white; padding: 15px; border-radius: 50%; width: 140px; height: 140px; margin: 0 auto 15px; display: flex; align-items: center; justify-content: center; text-align: center; font-weight: 700; font-size: 14px; }
    .go-sections { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; }
    .go-box { border: 3px solid #333; border-radius: 8px; padding: 12px; background: #f8fafc; }
    .go-box h4 { color: #1e40af; font-size: 13px; margin-bottom: 5px; border-bottom: 2px solid #3b82f6; padding-bottom: 4px; }
    .go-box .prompt { font-size: 11px; color: #666; font-style: italic; margin-bottom: 5px; }
    .go-line { border-bottom: 2px solid #ccc; height: 22px; margin: 3px 0; }
    
    /* Worksheet */
    .directions { background: linear-gradient(135deg, #dbeafe, #bfdbfe); border-left: 5px solid #2563eb; padding: 12px; border-radius: 0 8px 8px 0; font-size: 14px; margin-bottom: 12px; }
    .word-bank { background: #fef3c7; border: 3px solid #f59e0b; border-radius: 8px; padding: 10px; margin: 12px 0; }
    .word-bank strong { color: #92400e; }
    .word-bank .words { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 6px; }
    .word-bank .word { background: white; padding: 4px 10px; border-radius: 12px; border: 2px solid #f59e0b; font-weight: 600; font-size: 12px; }
    .problems { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; }
    .problems.single-col { grid-template-columns: 1fr; }
    .problem { padding: 10px; background: #f8fafc; border-left: 4px solid #3b82f6; border-radius: 0 6px 6px 0; font-size: 13px; }
    .problem:nth-child(even) { border-left-color: #10b981; }
    .problem:nth-child(3n) { border-left-color: #f59e0b; }
    .challenge { background: linear-gradient(135deg, #fce7f3, #fbcfe8); border: 3px dashed #ec4899; border-radius: 8px; padding: 12px; margin-top: 12px; }
    .challenge h4 { color: #9d174d; margin-bottom: 5px; }
    .writing-line { border-bottom: 2px solid #999; height: 28px; margin: 4px 0; }
    
    /* Anchor Chart */
    .anchor { border: 5px solid #333; border-radius: 15px; padding: 20px; background: linear-gradient(180deg, #fef3c7 0%, #fffbeb 30%, white 100%); min-height: 9.5in; }
    .anchor h1 { text-align: center; font-size: 32px; color: #7c2d12; margin-bottom: 5px; }
    .anchor .subtitle { text-align: center; font-size: 16px; color: #666; margin-bottom: 10px; }
    .anchor .memory { text-align: center; font-size: 18px; color: #7c3aed; font-weight: 700; margin: 12px 0; padding: 10px; background: white; border-radius: 8px; border: 3px dashed #7c3aed; }
    .anchor-section { background: white; border-radius: 10px; padding: 12px; margin: 10px 0; border-left: 5px solid #3b82f6; }
    .anchor-section h3 { font-size: 18px; color: #1e40af; margin-bottom: 6px; }
    .anchor-section ul { margin-left: 20px; }
    .anchor-section li { font-size: 15px; margin: 5px 0; }
    .examples-box { margin-top: 12px; padding: 12px; background: white; border-radius: 8px; border: 3px solid #10b981; }
    .examples-box h3 { color: #065f46; margin-bottom: 6px; }
    
    /* Checklist */
    .checklist { border: 4px solid #10b981; border-radius: 12px; padding: 15px; background: linear-gradient(135deg, #ecfdf5, #d1fae5); }
    .check-section { margin: 10px 0; }
    .check-section h3 { color: #065f46; font-size: 15px; margin-bottom: 6px; border-bottom: 2px solid #10b981; padding-bottom: 3px; }
    .check-item { display: flex; align-items: center; gap: 10px; padding: 7px; background: white; border-radius: 6px; margin: 5px 0; }
    .checkbox { width: 20px; height: 20px; border: 3px solid #10b981; border-radius: 4px; flex-shrink: 0; }
    .check-item .icon { font-size: 14px; }
    .check-item .text { font-size: 13px; }
    .celebration { text-align: center; padding: 10px; background: white; border-radius: 8px; margin-top: 12px; font-size: 15px; font-weight: 700; color: #065f46; border: 3px dashed #10b981; }
    
    /* Rubric */
    .rubric-table { width: 100%; border-collapse: collapse; font-size: 10px; }
    .rubric-table th { background: #1e40af; color: white; padding: 8px 5px; text-align: center; font-weight: 700; }
    .rubric-table td { border: 2px solid #333; padding: 6px 5px; vertical-align: top; }
    .rubric-table tr:nth-child(even) td { background: #f8fafc; }
    .rubric-table .criteria { font-weight: 700; background: #e2e8f0; width: 13%; }
    .rubric-table .l4 { background: #dcfce7; }
    .rubric-table .l3 { background: #dbeafe; }
    .rubric-table .l2 { background: #fef9c3; }
    .rubric-table .l1 { background: #fee2e2; }
    .rubric-footer { margin-top: 10px; padding: 10px; background: #f8fafc; border: 2px solid #ddd; border-radius: 6px; font-size: 12px; }
    
    /* Exit Ticket */
    .exit-ticket { border: 4px dashed #f59e0b; border-radius: 12px; padding: 15px; background: linear-gradient(135deg, #fffbeb, #fef3c7); margin-bottom: 10px; }
    .exit-ticket h2 { text-align: center; color: #92400e; font-size: 18px; margin-bottom: 10px; }
    .exit-ticket .question { background: white; border-radius: 6px; padding: 10px; margin: 8px 0; border-left: 4px solid #f59e0b; }
    .exit-ticket .q-num { font-weight: 800; color: #92400e; }
    .exit-ticket .answer-line { border-bottom: 2px solid #ddd; height: 24px; margin: 5px 0; }
    .exit-ticket .self-assess { text-align: center; margin-top: 10px; padding: 8px; background: white; border-radius: 6px; }
    .exit-ticket .emoji-row { font-size: 22px; display: flex; justify-content: center; gap: 20px; margin-top: 5px; }
    
    /* Reference Charts */
    .ref-table { border-collapse: collapse; margin: 15px auto; }
    .ref-table th, .ref-table td { border: 2px solid #333; padding: 8px 12px; text-align: center; font-size: 14px; font-weight: 600; }
    .ref-table th { background: #3b82f6; color: white; }
    .ref-table td:first-child { background: #3b82f6; color: white; }
    .ref-table tr:nth-child(even) td:not(:first-child) { background: #f0f9ff; }
    
    /* Game */
    .bingo-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 0; border: 3px solid #333; max-width: 500px; margin: 15px auto; }
    .bingo-cell { border: 2px solid #333; padding: 15px 5px; text-align: center; font-size: 12px; font-weight: 600; min-height: 60px; display: flex; align-items: center; justify-content: center; }
    .bingo-cell.header { background: #3b82f6; color: white; font-size: 18px; }
    .bingo-cell.free { background: #fef3c7; font-style: italic; }
    
    .fun-footer { text-align: center; margin-top: 12px; padding: 8px; font-size: 12px; color: #666; border-top: 2px dashed #ddd; }
  </style>`
}

// ============================================================
// INDIVIDUAL RENDERERS
// ============================================================

function renderStrips(data: MaterialPayload, content: StripsContent): string {
  const strips = content.strips || []
  let html = `
    <div class="header"><h1>${data.title}</h1></div>
    ${data.teacherNote ? `<div class="teacher-note no-print"><strong>📋</strong> ${data.teacherNote}</div>` : ''}
  `
  strips.forEach((s: StripItem, i: number) => {
    html += `
      <div class="strip">
        <div class="strip-num">${s.number || i + 1}</div>
        <div class="strip-text">${s.text}</div>
        <div class="strip-icon">${s.icon || '📝'}</div>
      </div>
      <div class="cut-line">cut</div>
    `
  })
  if (content.answerKey) {
    html += `<div class="teacher-note no-print"><strong>🔑 Answer:</strong> ${content.answerKey}</div>`
  }
  return html
}

function renderCards(data: MaterialPayload, content: CardsContent): string {
  const cards = content.cards || []
  let html = `
    <div class="header"><h1>${data.title}</h1></div>
    ${data.teacherNote ? `<div class="teacher-note no-print"><strong>✂️</strong> ${data.teacherNote}</div>` : ''}
    <div class="cards-grid">
  `
  cards.forEach((c: CardItem) => {
    html += `
      <div class="card">
        ${c.icon ? `<div class="icon">${c.icon}</div>` : ''}
        <div class="front">${c.front || c.word || c.term}</div>
        ${c.back ? `<div class="back">${c.back}</div>` : ''}
      </div>
    `
  })
  html += `</div>`
  if (content.activityIdeas?.length) {
    html += `<div class="teacher-note no-print"><strong>💡 Activities:</strong> ${content.activityIdeas.join(' • ')}</div>`
  }
  return html
}

function renderGraphicOrganizer(data: MaterialPayload, content: GoContent): string {
  const sections = content.sections || []
  let html = `
    <div class="header"><h1>${data.title}</h1></div>
    <div class="name-row">
      <div><label>Name:</label><span class="field"></span></div>
      <div><label>Date:</label><span class="field" style="min-width:80px;"></span></div>
    </div>
    <div class="go-container">
      ${content.centerLabel ? `<div class="go-center">${content.centerLabel}</div>` : ''}
      <div class="go-sections">
  `
  sections.forEach((s: GoSection) => {
    html += `
      <div class="go-box">
        <h4>${s.label}</h4>
        ${s.prompt ? `<div class="prompt">${s.prompt}</div>` : ''}
        ${Array(s.lines || 5).fill('<div class="go-line"></div>').join('')}
      </div>
    `
  })
  html += `</div></div>`
  return html
}

function renderWorksheet(data: MaterialPayload, content: WorksheetContent): string {
  const problems = content.problems || []
  let html = `
    <div class="header">
      <h1>${data.title}</h1>
      ${data.theme ? `<div class="subtitle">${data.theme}</div>` : ''}
    </div>
    <div class="name-row">
      <div><label>Name:</label><span class="field"></span></div>
      <div><label>Date:</label><span class="field" style="min-width:80px;"></span></div>
    </div>
  `
  if (content.directions) {
    html += `<div class="directions">📝 ${content.directions}</div>`
  }
  if (content.wordBank?.length) {
    html += `<div class="word-bank"><strong>📦 Word Bank</strong><div class="words">${content.wordBank.map((w: string) => `<span class="word">${w}</span>`).join('')}</div></div>`
  }
  if (problems.length) {
    const needsTwoCol = problems.length > 6 && problems.every((p: string) => p.length < 80)
    html += `<div class="problems${needsTwoCol ? '' : ' single-col'}">${problems.map((p: string) => `<div class="problem">${p}</div>`).join('')}</div>`
  }
  if (content.writingPrompt) {
    html += `<div style="margin-top:15px;"><strong>✏️ ${content.writingPrompt}</strong>${Array(content.writingLines || 5).fill('<div class="writing-line"></div>').join('')}</div>`
  }
  if (content.challenge) {
    html += `<div class="challenge"><h4>🌟 Challenge!</h4><p>${content.challenge}</p></div>`
  }
  return html
}

function renderAnchorChart(data: MaterialPayload, content: AnchorContent): string {
  const sections = content.sections || []
  let html = `<div class="anchor"><h1>${data.title}</h1>`
  if (content.subtitle) html += `<div class="subtitle">${content.subtitle}</div>`
  if (content.memoryTrick) html += `<div class="memory">💡 ${content.memoryTrick}</div>`
  
  sections.forEach((s: AnchorSection) => {
    html += `
      <div class="anchor-section">
        <h3>${s.icon || '⭐'} ${s.heading}</h3>
        <ul>${(s.points || []).map((p: string) => `<li>${p}</li>`).join('')}</ul>
      </div>
    `
  })
  
  if (content.examples?.length) {
    html += `<div class="examples-box"><h3>📝 Examples</h3><ul>${content.examples.map((e: string) => `<li>${e}</li>`).join('')}</ul></div>`
  }
  html += `</div>`
  return html
}

function renderChecklist(data: MaterialPayload, content: ChecklistContent): string {
  const sections = content.sections || []
  let html = `
    <div class="checklist">
      <div class="header" style="border-bottom-color:#10b981;"><h1>✅ ${data.title}</h1></div>
      <div class="name-row">
        <div><label>Name:</label><span class="field"></span></div>
        <div><label>Date:</label><span class="field" style="min-width:80px;"></span></div>
      </div>
  `
  sections.forEach((sec: CheckSection) => {
    html += `<div class="check-section">${sec.heading ? `<h3>${sec.heading}</h3>` : ''}`
    ;(sec.items || []).forEach((item: string | CheckItem) => {
      const text = typeof item === 'string' ? item : item.text
      const icon = typeof item === 'object' ? item.icon : '📌'
      html += `<div class="check-item"><div class="checkbox"></div><span class="icon">${icon}</span><span class="text">${text}</span></div>`
    })
    html += `</div>`
  })
  if (content.celebration) html += `<div class="celebration">${content.celebration}</div>`
  html += `</div>`
  return html
}

function renderRubric(data: MaterialPayload, content: RubricContent): string {
  const criteria = content.criteria || []
  let html = `
    <div class="header"><h1>${data.title}</h1></div>
    <div class="name-row">
      <div><label>Student:</label><span class="field"></span></div>
      <div><label>Date:</label><span class="field" style="min-width:80px;"></span></div>
    </div>
    <table class="rubric-table">
      <thead><tr><th>Criteria</th><th>4 - Exceeds</th><th>3 - Meets</th><th>2 - Approaching</th><th>1 - Beginning</th><th>Score</th></tr></thead>
      <tbody>
  `
  criteria.forEach((c: RubricCriterion) => {
    html += `<tr>
      <td class="criteria">${c.name}<br><small>(${c.weight || 25}pts)</small></td>
      <td class="l4">${c.levels?.['4'] || ''}</td>
      <td class="l3">${c.levels?.['3'] || ''}</td>
      <td class="l2">${c.levels?.['2'] || ''}</td>
      <td class="l1">${c.levels?.['1'] || ''}</td>
      <td style="width:45px;"></td>
    </tr>`
  })
  html += `</tbody></table>
    <div class="rubric-footer">
      <div style="display:flex;justify-content:space-between;">
        <div><strong>Total:</strong> _____ / ${content.totalPoints || 100}</div>
        <div><strong>Grade:</strong> _______</div>
      </div>
      <div style="margin-top:8px;"><strong>Comments:</strong><div class="writing-line"></div></div>
    </div>
  `
  return html
}

function renderExitTicket(data: MaterialPayload, content: ExitContent): string {
  const questions = content.questions || []
  const ticketHTML = `
    <div class="exit-ticket">
      <h2>🎫 ${data.title}</h2>
      <div class="name-row">
        <div><label>Name:</label><span class="field"></span></div>
        <div><label>Date:</label><span class="field" style="min-width:70px;"></span></div>
      </div>
      ${questions.map((q: ExitQuestion) => `
        <div class="question">
          <span class="q-num">${q.number}.</span> ${q.question}
          ${q.type === 'multiple_choice' && q.options ? 
            `<div style="margin-top:5px;">${q.options.map((o: string) => `<div>○ ${o}</div>`).join('')}</div>` :
            `<div class="answer-line"></div><div class="answer-line"></div>`
          }
        </div>
      `).join('')}
      <div class="self-assess">
        <strong>${content.selfAssessment || 'How well do I understand?'}</strong>
        <div class="emoji-row"><span>😊</span><span>😐</span><span>😕</span></div>
      </div>
    </div>
  `
  // Return 2 copies
  return ticketHTML + '<div class="cut-line" style="margin:5px 0;">cut here</div>' + ticketHTML
}

function renderReference(data: MaterialPayload, content: ReferenceContent): string {
  const chartType = content.chartType || 'custom'
  let html = `<div class="header"><h1>${data.title}</h1></div>`
  
  if (chartType === 'multiplication') {
    const max = 12
    html += `<table class="ref-table"><tr><th>×</th>`
    for (let i = 1; i <= max; i++) html += `<th>${i}</th>`
    html += `</tr>`
    for (let i = 1; i <= max; i++) {
      html += `<tr><td>${i}</td>`
      for (let j = 1; j <= max; j++) html += `<td>${i * j}</td>`
      html += `</tr>`
    }
    html += `</table>`
  } else if (chartType === 'hundreds') {
    html += `<table class="ref-table">`
    for (let row = 0; row < 10; row++) {
      html += `<tr>`
      for (let col = 1; col <= 10; col++) html += `<td>${row * 10 + col}</td>`
      html += `</tr>`
    }
    html += `</table>`
  } else if (content.data?.length) {
    // Custom data table
    html += `<table class="ref-table">`
    if (Array.isArray(content.data[0])) {
      content.data.forEach((row: unknown[], i: number) => {
        html += `<tr>${row.map((cell, j) => i === 0 || j === 0 ? `<th>${cell}</th>` : `<td>${cell}</td>`).join('')}</tr>`
      })
    } else {
      html += `<tr>${(content.data ?? []).flat().map((item) => `<td style="padding:15px;font-size:16px;">${item}</td>`).join('')}</tr>`
    }
    html += `</table>`
  }
  
  return html
}

function renderGame(data: MaterialPayload, content: GameContent): string {
  const items = content.items || []
  let html = `<div class="header"><h1>${data.title}</h1></div>`
  
  if (content.gameType === 'bingo') {
    html += `<div class="bingo-grid">`
    // Header row
    const letters = ['B', 'I', 'N', 'G', 'O']
    letters.forEach(l => { html += `<div class="bingo-cell header">${l}</div>` })
    // Fill 24 cells (center is FREE)
    const shuffled = [...items].sort(() => Math.random() - 0.5).slice(0, 24)
    for (let i = 0; i < 25; i++) {
      if (i === 12) {
        html += `<div class="bingo-cell free">FREE</div>`
      } else {
        const idx = i < 12 ? i : i - 1
        html += `<div class="bingo-cell">${shuffled[idx] || ''}</div>`
      }
    }
    html += `</div>`
  } else {
    // Generic game items
    html += `<div class="cards-grid">`
    items.forEach((item: string) => {
      html += `<div class="card"><div class="front">${item}</div></div>`
    })
    html += `</div>`
  }
  
  if (content.instructions) {
    html += `<div class="teacher-note"><strong>📋 How to Play:</strong> ${content.instructions}</div>`
  }
  
  return html
}
