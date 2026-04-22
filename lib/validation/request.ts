import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'
import { z, type ZodSchema } from 'zod'

/**
 * Parses and validates a JSON request body against a Zod schema.
 *
 * On success: returns `{ data, response: null }` with the typed,
 * parsed body.
 *
 * On failure (malformed JSON or schema violation): returns
 * `{ data: null, response: NextResponse }` where `response` is a
 * 400 JSON response ready to be returned directly from the route.
 * The caller must return the response, not throw.
 *
 * Usage pattern:
 *
 *   const { data, response } = await parseRequestBody(request, MySchema)
 *   if (response) return response
 *   // data is typed and validated
 */
export async function parseRequestBody<T extends ZodSchema>(
  request: NextRequest,
  schema: T,
): Promise<
  | { data: z.infer<T>; response: null }
  | { data: null; response: NextResponse }
> {
  let raw: unknown
  try {
    raw = await request.json()
  } catch {
    return {
      data: null,
      response: NextResponse.json(
        { error: 'Invalid JSON in request body' },
        { status: 400 },
      ),
    }
  }

  const result = schema.safeParse(raw)
  if (!result.success) {
    return {
      data: null,
      response: NextResponse.json(
        {
          error: 'Invalid request body',
          details: result.error.flatten().fieldErrors,
        },
        { status: 400 },
      ),
    }
  }

  return { data: result.data, response: null }
}
