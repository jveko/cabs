# Cabs

Find people for your next activity. Users host activities (running, hiking, concerts, board games, …) and others
join until the seats are filled.

> 🏁 Running the hackathon? Start with **[docs/HACKATHON.md](docs/HACKATHON.md)**: roles, a 60-minute timeline,
> tasks, ownership and the demo script.

## Stack

| Layer      | Choice                                                                                            |
| ---------- | ------------------------------------------------------------------------------------------------- |
| Runtime    | Cloudflare Workers (edge), local dev in workerd via `@cloudflare/vite-plugin`                     |
| Mobile     | Capacitor 9 (iOS + Android) bundling an SPA build of the same web app                             |
| App        | TanStack Start (React 19, SSR) + TanStack Router, Query, Form                                     |
| API        | oRPC, contract-first (`@orpc/contract`), with RPC at `/api/rpc` and REST + OpenAPI docs at `/api` |
| Validation | Zod 4                                                                                             |
| Database   | Cloudflare D1 + Drizzle ORM                                                                       |
| UI         | shadcn/ui on Base UI (`base-nova`), Tailwind CSS 4, sonner                                        |
| Tooling    | Bun 1.4 workspaces, oxlint, oxfmt, Lefthook, TypeScript strict                                    |
| Tests      | Vitest in workerd with real D1 (`@cloudflare/vitest-plugin`), Playwright (desktop + mobile)       |
| Auth       | Dev identity for now. Clerk is planned (see the hackathon doc)                                    |

## Quick start

Requires Bun ≥ 1.4.5 (`bun upgrade`).

```bash
bun install                                       # installs deps + git hooks
cp apps/web/.dev.vars.example apps/web/.dev.vars
bun run db:reset                                  # apply migrations + seed local D1
bun run dev                                       # http://localhost:3000
```

- App: http://localhost:3000
- API reference (Scalar): http://localhost:3000/api
- REST example: `curl localhost:3000/api/activities?category=hiking`

## Layout

```
apps/web               TanStack Start app, deployed as a Worker; mounts the oRPC router
  src/routes           file-based routes (api.rpc.$.ts = RPC, api.$.ts = OpenAPI)
  src/orpc             client.ts (isomorphic client + Query utils), server-context.ts (env, router, context)
  src/features         feature folders (discover/, host/)
  src/components/ui    shadcn components (Base UI)
  e2e                  Playwright tests
apps/mobile            Capacitor shell (ios/, android/). Bundles the SPA build of apps/web from www/
packages/contract      oRPC contract + Zod schemas + typed errors. The FE ↔ BE boundary
packages/api           contract implementation on D1 (router) + in-memory mock (mockRouter)
packages/db            Drizzle schema, migrations, seed.sql
```

The request flow:

```
Browser ──RPCLink──▶ /api/rpc ─┐
                               ├─▶ apiRouter (D1 router | mock) ─▶ Drizzle ─▶ D1
SSR loader ──in-process call ──┘        context: { db, userId }
```

During SSR, `createRouterClient` calls procedures in-process, so there's no HTTP round trip.

## Scripts (run from the repo root)

| Command                        | What it does                                                  |
| ------------------------------ | ------------------------------------------------------------- |
| `bun run dev`                  | Vite dev server on workerd (port 3000)                        |
| `bun run check`                | fmt:check + lint + typecheck + unit tests (CI gate)           |
| `bun run fmt` / `fmt:check`    | oxfmt                                                         |
| `bun run lint` / `lint:fix`    | oxlint                                                        |
| `bun run typecheck`            | `tsc` in every package (generates Worker + route types first) |
| `bun run test`                 | Vitest in every package                                       |
| `bun run e2e`                  | Playwright (resets the DB and starts the dev server)          |
| `bun run db:generate`          | Drizzle → new SQL migration in `packages/db/migrations`       |
| `bun run db:migrate`           | Apply migrations to local D1                                  |
| `bun run db:seed` / `db:reset` | Seed / wipe + migrate + seed local D1                         |
| `bun run build` / `deploy`     | Production build / build + `wrangler deploy`                  |

## Local development

**Dev identity.** Until Clerk is wired, and only when `DEV_AUTH=1` (set in `.dev.vars.example`), the current user
comes from one of these, in order:

1. the `x-dev-user-id` header
2. the `dev_user` cookie
3. `DEV_DEFAULT_USER` in `.dev.vars`

Seeded users are `u_alice`, `u_bima`, `u_citra` and `u_dewa`. To switch user from the browser console, run
`document.cookie = 'dev_user=u_bima; path=/'`.

**Mock API.** Set `API_MOCK=1` in `apps/web/.dev.vars` to serve the in-memory `mockRouter`. It implements the whole
contract, so frontend work doesn't wait for the D1 implementation. Its state resets when the dev server restarts.

**Changing the database.**

1. Edit `packages/db/src/schema.ts`.
2. Run `bun run db:generate`, then `bun run db:migrate`. Never hand-edit generated migrations.

**Adding UI components.** Run `cd apps/web && bunx --bun shadcn@latest add <component>`. The components use Base UI
primitives (`@base-ui/react`), not Radix.

## Mobile (Capacitor)

The iOS and Android apps run the **same web UI** (same routes, shadcn components and design tokens). They bundle a
client-only build of `apps/web` (TanStack Start SPA mode) and call the deployed Worker API.

```bash
bun run ios          # build SPA → cap sync → run in the iOS simulator (needs Xcode)
bun run android      # same for Android (needs Android Studio + SDK)
bun --filter mobile open:ios        # open the native project in Xcode
```

How it fits together:

- `bun --filter web build:mobile` runs `vite build --mode mobile`. That emits `dist/client/index.html` (the SPA shell)
  and reads `apps/web/.env.mobile` for `VITE_API_URL`, the Worker origin.
- `apps/mobile` copies that output into `www/`, and `cap sync` copies it into both native projects.
- The Worker allows CORS only from the app origins (`capacitor://localhost` on iOS, `https://localhost` on Android).
  See `apps/web/src/routes/api.rpc.$.ts`.
- The app has no server of its own, so data must go through oRPC. `createServerFn` calls would fail inside the app.

## Deploying

```bash
cd apps/web
bunx wrangler d1 create cabs-db              # paste the id into wrangler.jsonc → d1_databases[0].database_id
bun run db:migrate:remote
bun run deploy
```

Keep `API_MOCK` and `DEV_AUTH` at `"0"` and `DEV_DEFAULT_USER` at `""` in production (the defaults in `wrangler.jsonc`). Add
secrets (e.g. `CLERK_SECRET_KEY`) with `bunx wrangler secret put <NAME>`.

## Contributing

- Conventional commits (`feat(web): add category filter`). The commit-msg hook enforces it.
- Git hooks: format + lint on commit, typecheck + tests on push. Don't bypass them.
- Read [AGENTS.md](AGENTS.md) for architecture rules and conventions.
