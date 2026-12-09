import { defineConfig } from 'drizzle-kit'

// Migrations are generated here and applied by Wrangler (`bun run db:migrate`),
// which reads them via `migrations_dir` in apps/web/wrangler.jsonc.
export default defineConfig({
  dialect: 'sqlite',
  schema: './src/schema.ts',
  out: './migrations',
})
