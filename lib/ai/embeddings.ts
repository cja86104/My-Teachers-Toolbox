import OpenAI from 'openai';

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Using text-embedding-3-small - 5x cheaper than ada-002 with better performance
// Cost: $0.02 per 1M tokens (vs $0.10 for ada-002)
const EMBEDDING_MODEL = 'text-embedding-3-small';
const EMBEDDING_DIMENSIONS = 1536;

/**
 * Generate an embedding vector for a single text input
 * Used for: processing new reflections, search queries
 */
export async function generateEmbedding(text: string): Promise<number[]> {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY is not configured');
  }

  // Clean and truncate text if needed (model limit is ~8191 tokens)
  const cleanedText = text.trim().slice(0, 25000); // ~6000 tokens safe limit

  const response = await openai.embeddings.create({
    model: EMBEDDING_MODEL,
    input: cleanedText,
    dimensions: EMBEDDING_DIMENSIONS,
  });

  return response.data[0].embedding;
}

/**
 * Generate embeddings for multiple texts in a batch
 * More efficient for processing multiple items at once
 */
export async function generateEmbeddings(texts: string[]): Promise<number[][]> {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY is not configured');
  }

  if (texts.length === 0) {
    return [];
  }

  // Clean texts
  const cleanedTexts = texts.map(t => t.trim().slice(0, 25000));

  const response = await openai.embeddings.create({
    model: EMBEDDING_MODEL,
    input: cleanedTexts,
    dimensions: EMBEDDING_DIMENSIONS,
  });

  // Sort by index to maintain order
  return response.data
    .sort((a, b) => a.index - b.index)
    .map(item => item.embedding);
}

/**
 * Calculate cosine similarity between two embedding vectors
 * Returns a value between -1 and 1, where 1 means identical
 */
export function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length) {
    throw new Error('Vectors must have the same length');
  }

  let dotProduct = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < a.length; i++) {
    dotProduct += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }

  const magnitude = Math.sqrt(normA) * Math.sqrt(normB);
  
  if (magnitude === 0) {
    return 0;
  }

  return dotProduct / magnitude;
}

/**
 * Estimate the cost of generating embeddings
 * Useful for monitoring and budgeting
 */
export function estimateEmbeddingCost(text: string): {
  estimatedTokens: number;
  estimatedCost: number;
} {
  // Rough estimate: 1 token ≈ 4 characters for English text
  const estimatedTokens = Math.ceil(text.length / 4);
  
  // text-embedding-3-small: $0.02 per 1M tokens = $0.00000002 per token
  const costPerToken = 0.00000002;
  const estimatedCost = estimatedTokens * costPerToken;

  return {
    estimatedTokens,
    estimatedCost,
  };
}

/**
 * Format embedding for PostgreSQL pgvector storage
 * Converts number array to the format pgvector expects
 */
export function formatEmbeddingForPgvector(embedding: number[]): string {
  return `[${embedding.join(',')}]`;
}