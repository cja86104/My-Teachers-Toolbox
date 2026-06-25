import { defineConfig } from 'vitest/config'
import { fileURLToPath } from 'node:url'

const repoRoot = fileURLToPath(new URL('./', import.meta.url))

export default defineConfig({
  resolve: {
    alias: {
      // Mirrors tsconfig.json's "paths": { "@/*": ["./*"] } so test files
      // can use the same `@/...` imports as production source.
      '@': repoRoot,
      // Next.js's `server-only` marker package isn't resolvable outside the
      // Next bundler (it lives at next/dist/compiled/server-only). Alias to
      // an empty stub so server-side modules under test can import it.
      'server-only': fileURLToPath(new URL('./test/stubs/server-only.ts', import.meta.url)),
    },
  },
  test: {
    // All targeted helpers (subscription gating, usage cap, rate-limit
    // policy) run server-side. No DOM, no React rendering — node env is
    // fastest and matches production behavior.
    environment: 'node',
    // Stub required env vars before any source module is imported.
    setupFiles: ['./test/setup.ts'],
    // Auto-discover *.test.ts under lib/ (where these helpers live).
    include: ['lib/**/*.test.ts'],
    exclude: ['node_modules', '.next', 'dist'],
    // Use explicit `import { describe, it, expect } from 'vitest'` in test
    // files rather than globals — keeps imports honest and ESLint happy.
    globals: false,
  },
})
