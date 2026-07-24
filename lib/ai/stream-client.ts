// Shared client-side reader for the SSE streaming responses returned by
// AI generation routes. Accumulates the `data: <json-string-chunk>`
// events emitted by lib/ai/sse.ts until the terminal `data: [DONE]`
// event, then returns the full concatenated text. Callers JSON.parse
// the result themselves (or use it as plain text) exactly like they
// used to use the parsed body of a plain JSON response.
export async function readSSEStream(response: Response): Promise<string> {
  const body = response.body
  if (!body) {
    throw new Error('Response has no readable body')
  }

  const reader = body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  let result = ''
  let finished = false

  while (!finished) {
    const { done, value } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })

    let separatorIndex = buffer.indexOf('\n\n')
    while (separatorIndex !== -1) {
      const eventBlock = buffer.slice(0, separatorIndex)
      buffer = buffer.slice(separatorIndex + 2)

      for (const rawLine of eventBlock.split('\n')) {
        if (!rawLine.startsWith('data:')) continue
        const data = rawLine.slice(5).trim()
        if (data.length === 0) continue
        if (data === '[DONE]') {
          finished = true
          break
        }
        try {
          const parsed: unknown = JSON.parse(data)
          if (typeof parsed === 'string') {
            result += parsed
          }
        } catch {
          // Ignore malformed SSE data lines.
        }
      }

      if (finished) break
      separatorIndex = buffer.indexOf('\n\n')
    }
  }

  return result
}

// Client-safe mirror of lib/api-utils.ts's parseAIResponse — that version
// imports next/server and the server Supabase client, so it can't be used
// from 'use client' components. This copy is pure string/JSON handling
// (no server imports) for parsing raw AI text accumulated client-side
// from a true-streaming route (one with no server-side parsing step).
export function parseStreamedJSON<T>(text: string): T {
  let jsonText = text.trim()

  // 1. Strip markdown code fences (anywhere in the string, not just the start)
  const fenceMatch = jsonText.match(/```(?:json)?\s*([\s\S]*?)\s*```/)
  if (fenceMatch) {
    jsonText = fenceMatch[1].trim()
  } else {
    // 2. No fences — find the outermost JSON object or array
    const firstBrace = jsonText.indexOf('{')
    const firstBracket = jsonText.indexOf('[')
    let start = -1
    if (firstBrace !== -1 && (firstBracket === -1 || firstBrace < firstBracket)) {
      start = firstBrace
    } else if (firstBracket !== -1) {
      start = firstBracket
    }

    if (start > 0) {
      // There's preamble text before the JSON — strip it
      jsonText = jsonText.slice(start)
    }

    // Trim any trailing text after the final closing brace/bracket
    const lastBrace = jsonText.lastIndexOf('}')
    const lastBracket = jsonText.lastIndexOf(']')
    const end = Math.max(lastBrace, lastBracket)
    if (end !== -1 && end < jsonText.length - 1) {
      jsonText = jsonText.slice(0, end + 1)
    }
  }

  try {
    return JSON.parse(jsonText) as T
  } catch {
    console.error('Failed to parse streamed AI response:', text.slice(0, 500))
    throw new SyntaxError('Failed to parse AI response as JSON')
  }
}
