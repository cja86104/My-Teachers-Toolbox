import OpenAI from 'openai'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

export interface EmbeddingResult {
  embedding: number[]
  tokens_used: number
}

/**
 * Generate an embedding vector for the given text using OpenAI's text-embedding-ada-002
 * Returns a 1536-dimensional vector suitable for Supabase pgvector
 */
export async function generateEmbedding(text: string): Promise<EmbeddingResult> {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY environment variable is required for embeddings')
  }

  // Truncate text if too long (ada-002 has 8191 token limit)
  const truncatedText = text.slice(0, 25000)

  const response = await openai.embeddings.create({
    model: 'text-embedding-ada-002',
    input: truncatedText,
  })

  return {
    embedding: response.data[0].embedding,
    tokens_used: response.usage.total_tokens,
  }
}

/**
 * Generate embeddings for multiple texts in a single API call
 * More efficient for batch processing
 */
export async function generateEmbeddings(texts: string[]): Promise<EmbeddingResult[]> {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY environment variable is required for embeddings')
  }

  // Truncate each text
  const truncatedTexts = texts.map(text => text.slice(0, 25000))

  const response = await openai.embeddings.create({
    model: 'text-embedding-ada-002',
    input: truncatedTexts,
  })

  return response.data.map((item, index) => ({
    embedding: item.embedding,
    tokens_used: Math.round(response.usage.total_tokens / texts.length),
  }))
}

/**
 * Calculate cosine similarity between two embedding vectors
 * Returns a value between -1 and 1, where 1 means identical
 */
export function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length) {
    throw new Error('Vectors must have the same length')
  }

  let dotProduct = 0
  let normA = 0
  let normB = 0

  for (let i = 0; i < a.length; i++) {
    dotProduct += a[i] * b[i]
    normA += a[i] * a[i]
    normB += b[i] * b[i]
  }

  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB))
}

/**
 * Estimate the cost of embedding generation
 * ada-002 pricing: $0.0001 per 1K tokens
 */
export function estimateEmbeddingCost(tokens: number): number {
  return (tokens / 1000) * 0.0001
}