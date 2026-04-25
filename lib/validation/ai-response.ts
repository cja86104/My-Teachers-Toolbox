import { NextResponse } from 'next/server'
import { z, type ZodSchema } from 'zod'
import { parseAIResponse } from '@/lib/api-utils'
import type { Json } from '@/lib/types/database'

/**
 * Recursive Zod schema whose inferred type matches Supabase's generated
 * `Json` type. Used by AI-output schemas for opaque JSONB columns
 * (e.g. lesson_flow, differentiation) where we trust the shape to be
 * any JSON-serializable value but still want runtime validation that
 * the model didn't return e.g. a function or symbol.
 *
 * Bounds are conservative upper limits to prevent a runaway model
 * response from ballooning memory during validation.
 */
export const JsonSchema: z.ZodType<Json> = z.lazy(() =>
  z.union([
    z.string().max(100_000),
    z.number(),
    z.boolean(),
    z.null(),
    z.array(JsonSchema).max(1_000),
    z.record(z.string().max(500), JsonSchema),
  ]),
)

/**
 * Parses JSON out of an AI response (handling code fences / preamble via
 * parseAIResponse) and validates it against a Zod schema. The caller gets
 * either a typed payload or a 502 NextResponse ready to return.
 *
 * Return shape mirrors parseRequestBody:
 *   Success: { data, response: null }
 *   Failure: { data: null, response: NextResponse }   ← must be returned
 *
 * Why 502 (Bad Gateway) rather than 500: the failure mode is "our
 * upstream AI provider returned something malformed or off-schema" —
 * conceptually a bad response from an upstream dependency, not an error
 * in our server code. 502 tells the client to retry; 500 implies a bug.
 *
 * Schemas SHOULD use .passthrough() on the outermost object so that
 * extra/unknown fields from the model don't cause validation failures.
 * We validate the fields we consume; anything else the model adds is
 * ignored rather than rejected.
 *
 * Usage:
 *   const { data, response } = parseAndValidateAIResponse(
 *     rawText,
 *     MySchema,
 *     'ai/reflection'
 *   )
 *   if (response) return response
 *   // data is typed and validated
 */
export function parseAndValidateAIResponse<T extends ZodSchema>(
  rawText: string,
  schema: T,
  context?: string,
):
  | { data: z.infer<T>; response: null }
  | { data: null; response: NextResponse } {
  const tag = context ? ` [${context}]` : ''

  let parsed: unknown
  try {
    parsed = parseAIResponse<unknown>(rawText)
  } catch {
    console.error(
      `AI response JSON parse failed${tag}. Raw prefix:`,
      rawText.slice(0, 500),
    )
    return {
      data: null,
      response: NextResponse.json(
        {
          error:
            'The AI returned a malformed response. Please try again in a moment.',
        },
        { status: 502 },
      ),
    }
  }

  const result = schema.safeParse(parsed)
  if (!result.success) {
    console.error(
      `AI response schema validation failed${tag}:`,
      {
        fieldErrors: result.error.flatten().fieldErrors,
        formErrors: result.error.flatten().formErrors,
      },
      'Raw prefix:',
      rawText.slice(0, 500),
    )
    return {
      data: null,
      response: NextResponse.json(
        {
          error:
            'The AI response did not match the expected format. Please try again in a moment.',
        },
        { status: 502 },
      ),
    }
  }

  return { data: result.data, response: null }
}
