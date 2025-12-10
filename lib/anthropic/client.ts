import Anthropic from '@anthropic-ai/sdk'

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})

interface ClaudeResponse {
  content: Array<{
    type: string
    text?: string
  }>
  usage: {
    input_tokens: number
    output_tokens: number
    cache_creation_input_tokens?: number
    cache_read_input_tokens?: number
  }
}

export async function generateWithClaude(
  prompt: string,
  userId: string
): Promise<ClaudeResponse> {
  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 32000,
    temperature: 1,
    system: [
      {
        type: 'text',
        text: `You are an expert elementary education curriculum designer with 20+ years of experience creating engaging, standards-aligned lesson plans for grades K-5.

Your expertise includes:
- Deep knowledge of state standards and curriculum frameworks
- Understanding of child development and age-appropriate pedagogy
- Classroom management strategies embedded naturally into lessons
- Differentiation for diverse learners (below grade level, on grade level, above grade level, ELL, special needs)
- Practical, realistic time estimates that account for transitions and real classroom dynamics
- Engaging activities that maintain student attention and motivation
- Assessment strategies that inform instruction

You create lesson plans that are:
1. REALISTIC - Time estimates account for setup, transitions, cleanup, and student questions
2. DETAILED - Include exactly what to say, do, and watch for
3. ENGAGING - Mix direct instruction with hands-on activities and movement
4. DIFFERENTIATED - Support for all learners built into every lesson
5. STANDARDS-ALIGNED - Clear connection to learning standards
6. PRACTICAL - Use materials commonly available in elementary classrooms

Always respond with valid JSON only, no markdown formatting, no code blocks, no preamble.`,
        cache_control: { type: 'ephemeral' },
      },
    ],
    messages: [
      {
        role: 'user',
        content: prompt,
      },
    ],
  })

  return response as ClaudeResponse
}

export async function generateWithHaiku(prompt: string): Promise<ClaudeResponse> {
  const response = await anthropic.messages.create({
    model: 'claude-haiku-4-20250514',
    max_tokens: 1000,
    temperature: 1,
    messages: [
      {
        role: 'user',
        content: prompt,
      },
    ],
  })

  return response as ClaudeResponse
}

export async function checkBudget(userId: string, supabase: any): Promise<number> {
  const { data: apiUsage } = await supabase
    .from('api_usage')
    .select('cost_usd')
    .eq('user_id', userId)
    .gte(
      'created_at',
      new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString()
    )

  const totalCost = apiUsage?.reduce((sum: number, record: any) => sum + Number(record.cost_usd), 0) || 0
  return totalCost
}