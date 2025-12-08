import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
});

const MONTHLY_BUDGET_USD = 100; // Set your monthly budget limit

export async function checkBudget(): Promise<boolean> {
  const { createClient } = await import('@/lib/supabase/server');
  const supabase = await createClient();
  
  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);
  
  const { data } = await supabase
    .from('api_usage')
    .select('cost_usd')
    .gte('created_at', startOfMonth.toISOString());
  
  const totalCost = data?.reduce((sum, row) => sum + parseFloat(row.cost_usd), 0) || 0;
  
  if (totalCost > MONTHLY_BUDGET_USD) {
    console.error('⚠️ MONTHLY BUDGET EXCEEDED:', totalCost);
    // TODO: Send alert email to admin
    return false;
  }
  
  return true;
}

export async function generateWithClaude(
  prompt: string,
  systemPrompt?: string
): Promise<{ text: string; usage: { input_tokens: number; output_tokens: number; cache_read_tokens?: number; cache_creation_tokens?: number } }> {
  try {
    // Check budget before making API call
    const withinBudget = await checkBudget();
    if (!withinBudget) {
      throw new Error('Monthly API budget exceeded. Please contact administrator.');
    }

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 3000, // Reduced from 4096 to prevent runaway costs
      temperature: 0.7,
      system: [
        {
          type: "text",
          text: systemPrompt || '',
          cache_control: { type: "ephemeral" } // Enable prompt caching - 90% savings
        }
      ],
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
    });

    const textContent = message.content.find((block) => block.type === 'text');
    if (!textContent || textContent.type !== 'text') {
      throw new Error('No text content in response');
    }

    return {
      text: textContent.text,
      usage: {
        input_tokens: message.usage.input_tokens,
        output_tokens: message.usage.output_tokens,
        cache_read_tokens: message.usage.cache_read_input_tokens,
        cache_creation_tokens: message.usage.cache_creation_input_tokens,
      }
    };
  } catch (error) {
    console.error('Anthropic API Error:', error);
    throw new Error('Failed to generate content with Claude');
  }
}

export async function streamWithClaude(
  prompt: string,
  systemPrompt?: string
): Promise<ReadableStream> {
  // Check budget before streaming
  const withinBudget = await checkBudget();
  if (!withinBudget) {
    throw new Error('Monthly API budget exceeded. Please contact administrator.');
  }

  const stream = await anthropic.messages.stream({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 3000,
    temperature: 0.7,
    system: [
      {
        type: "text",
        text: systemPrompt || '',
        cache_control: { type: "ephemeral" }
      }
    ],
    messages: [
      {
        role: 'user',
        content: prompt,
      },
    ],
  });

  return new ReadableStream({
    async start(controller) {
      for await (const chunk of stream) {
        if (
          chunk.type === 'content_block_delta' &&
          chunk.delta.type === 'text_delta'
        ) {
          controller.enqueue(chunk.delta.text);
        }
      }
      controller.close();
    },
  });
}

// Haiku model for simple/cheap tasks
export async function generateWithHaiku(
  prompt: string,
  systemPrompt?: string
): Promise<{ text: string; usage: { input_tokens: number; output_tokens: number } }> {
  try {
    const withinBudget = await checkBudget();
    if (!withinBudget) {
      throw new Error('Monthly API budget exceeded. Please contact administrator.');
    }

    const message = await anthropic.messages.create({
      model: 'claude-haiku-4-20250514', // 10x cheaper than Sonnet
      max_tokens: 1000,
      temperature: 0.7,
      system: systemPrompt,
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
    });

    const textContent = message.content.find((block) => block.type === 'text');
    if (!textContent || textContent.type !== 'text') {
      throw new Error('No text content in response');
    }

    return {
      text: textContent.text,
      usage: {
        input_tokens: message.usage.input_tokens,
        output_tokens: message.usage.output_tokens,
      }
    };
  } catch (error) {
    console.error('Anthropic Haiku API Error:', error);
    throw new Error('Failed to generate content with Claude Haiku');
  }
}