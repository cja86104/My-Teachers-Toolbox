import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { grade_level, subject, standard, time_available, constraints } = body

    // Generate 3 activity suggestions based on subject and time
    const suggestions = []

    if (subject === 'math') {
      suggestions.push({
        title: 'Problem-Solving Stations',
        description: 'Set up 3-4 stations with different problem types. Students rotate every 7-10 minutes, solving 2-3 problems at each station. Include word problems, visual models, and number sentences.',
        duration: `${time_available} min`,
        materials: 'Paper, pencils, manipulatives',
        alignment: 'Addresses the standard through varied practice and multiple representations'
      })
      suggestions.push({
        title: 'Think-Pair-Share Challenge',
        description: 'Present a challenging problem related to the standard. Students think independently (5 min), discuss with partner (10 min), then share solutions with class (remaining time). Focus on explaining reasoning.',
        duration: `${time_available} min`,
        materials: 'Whiteboard, markers, problem prompt',
        alignment: 'Builds conceptual understanding and mathematical communication'
      })
      suggestions.push({
        title: 'Exit Ticket Assessment',
        description: 'Quick mini-lesson (10-15 min) reviewing the standard, followed by guided practice (10 min), then exit ticket with 3-5 problems aligned to the standard for individual assessment.',
        duration: `${time_available} min`,
        materials: 'Exit ticket template, pencils',
        alignment: 'Direct assessment of standard with immediate feedback opportunity'
      })
    } else if (subject === 'reading') {
      suggestions.push({
        title: 'Close Reading with Annotations',
        description: 'Provide a short text (passage or article). Students read once for gist, second time underlining key details, third time writing margin notes. Discuss findings as class.',
        duration: `${time_available} min`,
        materials: 'Printed text, highlighters, pencils',
        alignment: 'Develops close reading skills and textual evidence analysis'
      })
      suggestions.push({
        title: 'Literature Circles Discussion',
        description: 'Small groups read the same text and discuss using role cards (summarizer, questioner, connector, illustrator). Rotate roles and texts if time allows.',
        duration: `${time_available} min`,
        materials: 'Text copies, role cards',
        alignment: 'Builds comprehension through collaborative discussion'
      })
      suggestions.push({
        title: 'Graphic Organizer Practice',
        description: 'Read text aloud or have students read independently. Complete graphic organizer (story map, main idea web, cause/effect chart) aligned to the standard. Share and compare.',
        duration: `${time_available} min`,
        materials: 'Text, graphic organizer template',
        alignment: 'Structures thinking around key reading skills'
      })
    } else if (subject === 'science') {
      suggestions.push({
        title: 'Observation & Investigation',
        description: 'Hands-on exploration of concept. Students make predictions, observe phenomena, record data, and draw conclusions. Use scientific method framework.',
        duration: `${time_available} min`,
        materials: 'Simple materials (varies by topic)',
        alignment: 'Inquiry-based learning directly addressing the standard'
      })
      suggestions.push({
        title: 'Diagram & Label Activity',
        description: 'Students create detailed diagrams related to the standard (life cycles, systems, processes). Include labels, arrows, and brief explanations of each part.',
        duration: `${time_available} min`,
        materials: 'Paper, colored pencils, reference materials',
        alignment: 'Visual representation of scientific concepts'
      })
      suggestions.push({
        title: 'Video + Discussion Protocol',
        description: 'Show educational video (10-15 min) related to standard. Use structured discussion protocol: What did you notice? What surprised you? What questions remain?',
        duration: `${time_available} min`,
        materials: 'Video clip, discussion prompts',
        alignment: 'Builds background knowledge and scientific vocabulary'
      })
    } else {
      suggestions.push({
        title: 'Primary Source Analysis',
        description: 'Examine historical documents, maps, or artifacts. Students analyze using guiding questions: What is it? Who created it? Why? What does it tell us? Make connections to standard.',
        duration: `${time_available} min`,
        materials: 'Document copies, analysis worksheet',
        alignment: 'Develops critical thinking and historical understanding'
      })
      suggestions.push({
        title: 'Timeline Creation',
        description: 'Students create illustrated timeline of events, eras, or developments related to the standard. Include dates, key facts, and visuals for each entry.',
        duration: `${time_available} min`,
        materials: 'Paper/poster, markers, reference materials',
        alignment: 'Organizes information chronologically and shows relationships'
      })
      suggestions.push({
        title: 'Jigsaw Research Activity',
        description: 'Divide standard into sub-topics. Small groups become "experts" on one aspect (15 min), then share with class (remaining time). All students learn all content.',
        duration: `${time_available} min`,
        materials: 'Reference texts, note-taking sheets',
        alignment: 'Collaborative learning covering all aspects of the standard'
      })
    }

    if (constraints) {
      suggestions.forEach(s => {
        s.description += ` Note: ${constraints}`
      })
    }

    return NextResponse.json({ suggestions })
  } catch (error) {
    console.error('Standards filler error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}