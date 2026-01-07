// Re-export from DeepSeek for backward compatibility
// All existing imports from '@/lib/ai/anthropic' will continue to work
export {
  generateWithAI as generateWithClaude,
  generateStreamWithAI as generateStreamWithClaude,
  generateJSONWithAI,
  MODEL,
  type AIResponse as AnthropicResponse,
} from "./deepseek";

