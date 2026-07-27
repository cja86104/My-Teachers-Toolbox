// Shared server-side helpers for wrapping AI route responses as
// Server-Sent Events. Every AI generation route that streams to the
// client uses one of these two functions so the wire format (event
// framing, headers) stays identical everywhere.

const SSE_HEADERS: HeadersInit = {
  "Content-Type": "text/event-stream",
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
};

const encoder = new TextEncoder();

/**
 * Wraps a ReadableStream<string> of text chunks as an SSE Response.
 * Each chunk is sent as its own `data:` event; a terminal
 * `data: [DONE]` event signals completion. Used by routes that stream
 * raw AI output straight through to the client as it generates.
 *
 * Response bodies must be byte streams — a ReadableStream that yields
 * plain strings throws "Received non-Uint8Array chunk" when the body
 * is actually read (verified against Node's undici-based Response
 * implementation, which is what Next.js Route Handlers use on the
 * default Node.js runtime). Every chunk is UTF-8 encoded before being
 * enqueued so the stream is a valid Uint8Array byte stream.
 */
export function toSSEStreamResponse(textStream: ReadableStream<string>): Response {
  const sseStream = new TransformStream<string, Uint8Array>({
    transform(chunk, controller) {
      controller.enqueue(encoder.encode(`data: ${JSON.stringify(chunk)}\n\n`));
    },
    flush(controller) {
      controller.enqueue(encoder.encode("data: [DONE]\n\n"));
    },
  });

  textStream.pipeTo(sseStream.writable);

  return new Response(sseStream.readable, { headers: SSE_HEADERS });
}

/**
 * Wraps a single, already-computed JSON payload as a one-shot SSE
 * Response (one `data:` event containing the full payload, then
 * `data: [DONE]`). Used by routes that must finish all server-side
 * processing (parsing, database writes, cost/usage logging) before
 * they know what to send — the client still reads it through the same
 * `readSSEStream` helper as the true-streaming routes, it just receives
 * everything in a single event instead of incrementally.
 */
export function toSSEResponse(payload: string): Response {
  const textStream = new ReadableStream<string>({
    start(controller) {
      controller.enqueue(payload);
      controller.close();
    },
  });

  return toSSEStreamResponse(textStream);
}
