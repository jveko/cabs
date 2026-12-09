@AGENTS.md

## Claude Code notes

- Before claiming a task is done, run `bun run check`. For UI changes, also run `bun run e2e`, or open the page
  and verify it.
- Respect the ownership table in `docs/HACKATHON.md`. Ask before editing files another role owns.
- For Cloudflare, Wrangler or D1 questions, load the `frameworks-on-cloudflare` / `wrangler` skills instead of
  guessing. Configuration has changed recently (for example, Vite plugin v2 and `cloudflare.config.ts`).
- Prefer TanStack Intent skills shipped with installed `@tanstack/*` packages for framework details.
