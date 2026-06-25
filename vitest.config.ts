import { defineConfig } from 'vitest/config'
import { fileURLToPath } from 'node:url'

const repoRoot = fileURLToPath(new URL('./', import.meta.url))

export default defineConfig({
  resolve: {
    alias: {
      // Mirrors tsconfig.json's "paths": { "@/*": ["./*"] } so test files
      // can use the same `@/...` imports as production source.
      '@': repoRoot,
    },
  },
  test: {
    // All targeted helpers (subscription gating, usage cap, rate-limit
    // policy) run server-side. No DOM, no React rendering — node env is
    // fastest and matches production behavior.
    environment: 'node',
    // Auto-discover *.test.ts under lib/ (where these helpers live).
    include: ['lib/**/*.test.ts'],
    exclude: ['node_modules', '.next', 'dist'],
    // Use explicit `import { describe, it, expect } from 'vitest'` in test
    // files rather than globals — keeps imports honest and ESLint happy.
    globals: false,
  },
})
