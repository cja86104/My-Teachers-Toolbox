export const maxDuration = 120

import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { parseAIResponse } from '@/lib/api-utils'

import { createClient } from '@/lib/supabase/server'

import { generateSimple } from '@/lib/ai/deepseek'
import { recordAIUsage } from '@/lib/ai/usage'
import { requireActiveSubscription } from '@/lib/supabase/subscription'
import { parseRequestBody } from '@/lib/validation/request'



const POSTRequestSchema = z.object({
  grade_level: z.string().min(1).max(100),
  task_type: z.string().min(1).max(100),
  input_data: z.string().min(1).max(5_000),
})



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

    const { grade_level, task_type, input_data } = body



    const lines = input_data.split('\n').filter((line: string) => line.trim())



    let prompt = ''



    switch (task_type) {

      case 'labels':

        prompt = `Create name labels for each student. Input names:

${input_data}



For each name, create a nicely formatted label. Include grade level: ${grade_level}



Format as JSON:

{

  "outputs": [

    {"title": "Label for [Name]", "content": "formatted label content"}

  ]

}`

        break



      case 'certificates':

        prompt = `Create achievement certificates for each student. Input names:

${input_data}



Grade Level: ${grade_level}



For each student, create a unique, personalized certificate with:

- Student's name prominently displayed

- An achievement statement

- Date placeholder

- Teacher signature line



Make each certificate slightly different in wording.



Format as JSON:

{

  "outputs": [

    {"title": "Certificate for [Name]", "content": "formatted certificate text"}

  ]

}`

        break



      case 'notes':

        prompt = `Create personalized positive parent notes for each student. Input names:

${input_data}



Grade Level: ${grade_level}



For each student, write a UNIQUE positive note home that:

- Uses the student's name

- Mentions a specific positive behavior or achievement (vary these)

- Is warm and encouraging

- Is ready to send home



Each note should be DIFFERENT - don't use the same compliment for everyone.



Format as JSON:

{

  "outputs": [

    {"title": "Note for [Name]", "content": "complete note text"}

  ]

}`

        break



      case 'mailmerge':

        prompt = `Create personalized email templates. Input data (email, name format):

${input_data}



Grade Level: ${grade_level}



For each entry, create a personalized email template with:

- To: field with email

- Subject line

- Personalized greeting using parent/family name

- Body placeholder

- Professional closing



Format as JSON:

{

  "outputs": [

    {"title": "Email for [Name]", "content": "complete email template"}

  ]

}`

        break



      case 'seating':

        prompt = `Create a randomized seating chart. Student names:

${input_data}



Grade Level: ${grade_level}



Create a randomized seating arrangement with:

- Students randomly assigned to seats

- Clear row/desk organization

- Easy to read format



Format as JSON:

{

  "outputs": [

    {"title": "Seating Chart", "content": "formatted seating arrangement"}

  ]

}`

        break



      case 'groups':

        prompt = `Create random student groups. Student names:

${input_data}



Grade Level: ${grade_level}



Randomly divide students into groups of 3-4 students each. Name each group (Group 1, Group 2, etc).



Format as JSON:

{

  "outputs": [

    {"title": "Group 1", "content": "numbered list of group members"},

    {"title": "Group 2", "content": "numbered list of group members"}

  ]

}`

        break



      default:

        prompt = `Process this data for a ${grade_level} classroom:

${input_data}



Format as JSON:

{

  "outputs": [

    {"title": "Output", "content": "processed content"}

  ]

}`

    }



    const message = await generateSimple(prompt, 4000, undefined, { tier: 'lite', json: true })

    // Cost/usage audit trail. Recorded immediately after the call because
    // the OpenRouter bill is incurred here — a parse failure further down
    // does not make the spend disappear, and must not hide it from
    // api_usage. recordAIUsage never throws.
    await recordAIUsage({
      userId: user.id,
      actionType: 'document_generation',
      usage: message.usage,
      model: message.model,
      route: '/api/emergency/batch-tasks',
    })



    const content = message.content

    if (!content) {

      throw new Error('Unexpected response type')

    }



    const result = parseAIResponse<{ outputs: string[] }>(content)

    return NextResponse.json({ outputs: result.outputs })

  } catch (error) {

    console.error('Batch tasks error:', error)

    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })

  }

}