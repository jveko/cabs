# Hackathon roadmap — 60 minutes, 4 people

**Product:** Cabs — create an activity (a run, a hike, a concert, board games…) and find people to join it.
**Team:** 1 Backend (BE) · 2 Frontend (FE-A _Discover_, FE-B _Host_) · 1 QA.
**Goal at minute 60:** a live demo where a user browses activities by category, opens one, joins it, hosts a new
one, and sees both on "My activities", all on real D1 data, with tests green. Clerk sign-in is the stretch goal.

---

## Why everyone can start at minute 0

| Problem                   | What the bootstrap already did                                                                                                                                                        |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| FE waits for BE           | `packages/contract` defines every procedure + Zod schema + typed error. `API_MOCK=1` serves a full in-memory implementation.                                                          |
| QA waits for features     | Contract-level test plan exists as `it.todo` (API) and `test.fixme` (e2e). Test harness runs on real D1 in workerd.                                                                   |
| Merge conflicts on routes | Route stubs exist for `/activities/$activityId`, `/activities/new`, `/me`. `routeTree.gen.ts` is gitignored.                                                                          |
| Merge conflicts on UI kit | shadcn (Base UI, `base-nova`) components pre-installed: button, input, textarea, select, label, switch, slider, badge, card, tabs, skeleton, avatar, sonner. Toaster already mounted. |
| Merge conflicts in header | Nav links already point at all routes. Auth slot is `AuthButtons.tsx` (owned by FE-B).                                                                                                |
| "Works on my machine"     | Lefthook (format, lint, commit message, typecheck, tests) + GitHub Actions CI.                                                                                                        |

---

## Pre-flight (T-15, before the clock starts)

Organizer:

- [ ] Push the repo to GitHub and turn on branch protection for `main` (see [Enforcement](#enforcement)).
- [ ] Create a Clerk application (for the stretch goal). Share **publishable key** and **secret key** privately.
- [ ] Create the issues/tasks below (B1…Q3) and assign them.

Everyone:

```bash
git clone <repo> && cd cabs
bun install                                   # also installs git hooks
cp apps/web/.dev.vars.example apps/web/.dev.vars
bun run db:reset                              # migrate + seed local D1
bun run dev                                   # http://localhost:3000, API docs at /api
bun run check                                 # must be green before T0
```

FE-A, FE-B and QA: set `API_MOCK=1` in `apps/web/.dev.vars` so you can work against the full mock API.
BE: keep `API_MOCK=0`.

---

## Timeline

| Time        | Phase                     | What happens                                                                                      |
| ----------- | ------------------------- | ------------------------------------------------------------------------------------------------- |
| **00 – 05** | Kickoff                   | Read `packages/contract/src/contract.ts` together (2 min). Confirm ownership. Create branches.    |
| **05 – 25** | Sprint 1                  | B1 · A1 · H1 · Q1                                                                                 |
| **25**      | ✅ Checkpoint 1           | Merge to `main` in order BE → FE-B → FE-A → QA. QA runs `bun run check && bun run e2e` on `main`. |
| **25 – 40** | Sprint 2                  | B2 · A2 · H2 · Q2                                                                                 |
| **40**      | ✅ Checkpoint 2           | Same merge order. **Everyone flips to `API_MOCK=0`** from here on.                                |
| **40 – 50** | Sprint 3 (polish/stretch) | B3 · A3 · H3 · Q3 (Clerk is B3 + H3)                                                              |
| **50**      | 🧊 Code freeze            | Last merges. Only fixes for bugs QA files, after this point.                                      |
| **50 – 55** | Integration & bug bash    | QA drives the demo script on `main` with `API_MOCK=0`. Fix only P0s.                              |
| **55 – 60** | Demo                      | Follow the [demo script](#demo-script).                                                           |

Each checkpoint takes 3 minutes or less. If your branch isn't green, it waits for the next checkpoint. Don't hold everyone up.

---

## Tasks

Ids are used in branch names, commit scopes and PR titles: `fe-a/A1-browse-filters`, `feat(web): A1 category filter`.

### Backend (BE): `packages/api`, `packages/db`

Reference implementations to copy: `activities.list`, `activities.get`, `me.get` in `packages/api/src/procedures/`.
Every procedure you need is already declared with `throw new ORPCError('NOT_IMPLEMENTED')`.

**B1: create + join (Sprint 1, 20 min)** _critical path_

- `activities.create`: insert with `crypto.randomUUID()`, host = `context.userId`, return `toActivity(...)`.
- `activities.join`: return the updated `ActivityDetail`. Errors in this order:
  `NOT_FOUND` → `HOST_CANNOT_JOIN` → `ACTIVITY_CLOSED` (cancelled or past) → `ALREADY_JOINED` → `ACTIVITY_FULL`.
- The seat check **must be atomic** (two people grabbing the last seat). Use a conditional insert, then check
  `meta.changes`:
  ```sql
  INSERT INTO participants (activity_id, user_id)
  SELECT ?1, ?2
  WHERE (SELECT count(*) FROM participants WHERE activity_id = ?1) + 1
        < (SELECT capacity FROM activities WHERE id = ?1 AND status = 'open')
  ```
- Extract `loadActivityDetail(db, id, viewerId)` from `get` so `join`/`leave` can reuse it.

**B2: leave, update, cancel, me.activities (Sprint 2, 15 min)**

- `leave`: `NOT_FOUND` → `ACTIVITY_CLOSED` → `NOT_JOINED`.
- `update` / `cancel`: `NOT_FOUND` → `FORBIDDEN` (not host) → `ACTIVITY_CLOSED`.
- `me.activities({ role: 'hosting' | 'joined' })`: upcoming first, include cancelled so the host can see them.

**B3: Clerk on the server (Sprint 3, stretch, after H3a is merged)** → see [Clerk plan](#clerk-plan-stretch-not-bootstrapped).

**Done when:** QA's API tests are green with `API_MOCK=0`, and FE flows work against D1.

### Frontend A (FE-A, Discover): `/`, `/activities/$activityId`, `src/features/discover/`

**A1: Browse with filters (Sprint 1)**

- Search params with Zod in `validateSearch`: `category?: CategorySlug`, `q?: string`.
- Category chips from `orpc.categories.list` (or `CATEGORIES` from `@cabs/contract`), plus a debounced search box.
- `useInfiniteQuery(orpc.activities.list.infiniteOptions({ input: (cursor) => ({ ...search, cursor }), getNextPageParam: (p) => p.nextCursor, initialPageParam: undefined }))` with a "Load more" button.
- Card shows category badge, date, location, `participantCount/capacity`, status badge (`full`, `cancelled`).
  The card links to the detail page.
- Loading uses `Skeleton`; empty state says "No activities yet — host one".

**A2: Detail + join/leave (Sprint 2)**

- Loader: `context.queryClient.ensureQueryData(orpc.activities.get.queryOptions({ input: { id } }))`.
- Show host, description, seats left (`capacity - participantCount`), participants (Avatar + name).
- Join/Leave button driven by `viewerIsHost` / `viewerHasJoined` / `status`.
- `useMutation(orpc.activities.join.mutationOptions(...))`: on success `setQueryData` with the returned detail
  and invalidate `orpc.activities.key()`.
- Errors: `isDefinedError(error)` from `@orpc/client` → `toast.error(error.message)`.

**A3: Polish (Sprint 3)** — `notFoundComponent` / `errorComponent`, mobile layout check, header active states,
date formatting via `Intl.DateTimeFormat`.

### Frontend B (FE-B, Host): `/activities/new`, `/me`, `src/features/host/`, `AuthButtons.tsx`

**H1: Create activity (Sprint 1)**

- TanStack Form with `validators: { onChange: CreateActivityInputSchema }`. Zod 4 is Standard Schema, so no adapter is needed.
- Fields: title, category (`Select`), locationName, startsAt / endsAt (`<input type="datetime-local">`),
  capacity (number, 2–500), description (`Textarea`).
- Submit uses `orpc.activities.create` and then navigates to `/activities/$activityId`. Toast on success.

**H2: My activities (Sprint 2)**

- `/me` with `Tabs`: _Hosting_ (`me.activities({ role: 'hosting' })`), _Joined_ (`role: 'joined'`).
- Hosted cards get a **Cancel** button (confirm first) that calls `activities.cancel`, then invalidates `orpc.me.key()` and `orpc.activities.key()`.
- Stretch: an "Edit" route that reuses the H1 form with `activities.update`.

**H3: Clerk on the client (Sprint 3, stretch)** → see [Clerk plan](#clerk-plan-stretch-not-bootstrapped).

### QA: `packages/*/test`, `apps/web/e2e`, owns checkpoints

**Q1: API tests (Sprint 1)**

- Turn every `it.todo` in `packages/api/test/activities.test.ts` into a real test. Use `seedActivity` / `clientAs`
  from `test/helpers.ts` and assert typed errors with `safe()` + `isDefinedError()`.
- These go red→green as BE lands B1/B2. Run them against BE's branch: `git fetch && git switch be/B1-...`.
- **Publish the `data-testid` list below in the team channel at minute 5** so FE adds them while building.

**Q2: Playwright journeys (Sprint 2)**

- Implement the `test.fixme` tests in `apps/web/e2e/` for browse/filter, detail, join/leave, and create.
- Switch users in e2e by setting the cookie: `context.addCookies([{ name: 'dev_user', value: 'u_bima', url: baseURL }])`.
- Run desktop + mobile projects (already configured).

**Q3: Bug bash + demo script (Sprint 3 → 55)**

- From minute 40, run the [demo script](#demo-script) on `main` with `API_MOCK=0` after each merge.
- File bugs as GitHub issues labelled `P0` / `P1`. Only P0s get fixed after the freeze.
- Gate every checkpoint: `bun run check && bun run e2e` on `main`.

### Agreed `data-testid`s

| Test id                        | Where                                 | Owner |
| ------------------------------ | ------------------------------------- | ----- |
| `activity-list`                | list container on `/`                 | FE-A  |
| `activity-card`                | each card                             | FE-A  |
| `category-filter`              | chip group (chips: `category-<slug>`) | FE-A  |
| `search-input`                 | search box                            | FE-A  |
| `seats-left`                   | detail page                           | FE-A  |
| `join-button` / `leave-button` | detail page                           | FE-A  |
| `participant-list`             | detail page                           | FE-A  |
| `create-form`                  | `/activities/new` form                | FE-B  |
| `my-hosting` / `my-joined`     | tab panels on `/me`                   | FE-B  |
| `cancel-button`                | hosted card on `/me`                  | FE-B  |
| `current-user`                 | header (already exists)               | FE-B  |

---

## Ownership

Only edit files your role owns. If you need a change elsewhere, ask the owner in the channel, or say so in your PR.

| Path                                                                 | Owner                                                          |
| -------------------------------------------------------------------- | -------------------------------------------------------------- |
| `packages/contract/**`                                               | BE (see rule)                                                  |
| `packages/api/src/**`, `packages/db/**`                              | BE                                                             |
| `apps/web/src/routes/index.tsx`, `routes/activities/$activityId.tsx` | FE-A                                                           |
| `apps/web/src/features/discover/**`, `components/Header.tsx`         | FE-A                                                           |
| `apps/web/src/routes/activities/new.tsx`, `routes/me.tsx`            | FE-B                                                           |
| `apps/web/src/features/host/**`, `components/AuthButtons.tsx`        | FE-B                                                           |
| `apps/web/src/start.ts`, `routes/__root.tsx` (Clerk only)            | FE-B                                                           |
| `apps/web/src/orpc/server-context.ts`                                | BE                                                             |
| `packages/*/test/**`, `apps/web/e2e/**`, `playwright.config.ts`      | QA                                                             |
| `apps/web/src/components/ui/**`                                      | anyone, **add only** via `bunx --bun shadcn@latest add <name>` |
| root config (`package.json`, `lefthook.yml`, `.oxlintrc.json`, CI)   | organizer                                                      |

**Contract rule:** contract changes are **additive only** (new optional fields, new procedures). Announce them
in the channel before merging. Renames and removals need all 4 people to agree. If you change the contract, update
`packages/api/src/mock.ts` in the same PR so FE keeps working.

---

## Clerk plan (stretch, not bootstrapped)

Clerk is **deliberately not installed** in the bootstrap. Dev identity covers the hour: the `x-dev-user-id` header,
the `dev_user` cookie, or `DEV_DEFAULT_USER`. Clerk is the Sprint 3 stretch goal and has a hard cut line.

**H3a: FE-B, client + middleware (~5 min, merge ASAP so BE can start B3)**

1. `bun add --cwd apps/web @clerk/tanstack-react-start`
2. Keys: `VITE_CLERK_PUBLISHABLE_KEY` in `apps/web/.env`, and `CLERK_SECRET_KEY` + `CLERK_PUBLISHABLE_KEY` in
   `apps/web/.dev.vars`. Never commit keys. Add the names (without values) to `.dev.vars.example`.
3. Create `apps/web/src/start.ts`. Start skips its default CSRF middleware when this file exists, so add it back:
   ```ts
   import { clerkMiddleware } from '@clerk/tanstack-react-start/server'
   import { createCsrfMiddleware, createStart } from '@tanstack/react-start'

   const csrfMiddleware = createCsrfMiddleware({ filter: (ctx) => ctx.handlerType === 'serverFn' })

   export const startInstance = createStart(() => ({
     requestMiddleware: [csrfMiddleware, clerkMiddleware()],
   }))
   ```
4. In `__root.tsx`, wrap `{children}` inside `<body>` with `<ClerkProvider>`.

**H3b: FE-B, UI**

- `AuthButtons.tsx`: `<Show when="signed-out"><SignInButton /></Show>` and `<Show when="signed-in"><UserButton /></Show>`.
- Protect `/activities/new` and `/me` on the **client** (e.g. Clerk's `useAuth()` / `<Show when="signed-out">`
  plus a redirect). Don't use a `createServerFn` guard: the Capacitor app has no server, so it would fail there.
  The API still enforces auth through `authed`.
- Mobile: the app calls the API cross-origin, so it must send `Authorization: Bearer <token>` (from Clerk's
  `getToken()`) instead of relying on cookies. Check that Clerk sign-in works inside the Capacitor WebView. Treat it
  as a post-hackathon task if it doesn't.

**B3: BE, server identity**

- `createContext` takes a resolved `userId` instead of reading headers. The api package stays auth-agnostic.
- In `apps/web/src/orpc/server-context.ts`: `const { userId } = await auth()` from `@clerk/tanstack-react-start/server`.
  Fall back to the dev header/cookie only when `DEV_AUTH=1` (local only).
- Lazy user sync: in the `authed` middleware, upsert `users` (`id` = Clerk `user_…` id). On first sight, fetch name and
  avatar from Clerk's Backend API. Webhooks are post-hackathon.

**Risks to check first (spend 2 minutes on these before writing code):** Clerk's server SDK runs in workerd
(`nodejs_compat` is on), and the secret key reaches the SDK (`process.env` is populated from `.dev.vars` because
`compatibility_date` ≥ 2025-04-01).

**Cut line:** if sign-in doesn't work end to end by **minute 50**, revert H3/B3 and demo with the dev identity. It's
a stretch goal, so it never blocks the demo.

---

## Demo script

QA runs this at 50–55, and it's what we show at 55. Run `bun run db:reset` and keep `API_MOCK=0`.

1. `/`: the seeded activities are visible. Filter by **Hiking**, then search "futsal".
2. Open **Sunday morning 10k**: it shows host, participants, seats left.
3. As Alice, try to join **Indie night**: it's full, so the toast says "This activity has no seats left".
4. Join **Gunung Gede day hike**: the count goes up and the button changes to Leave.
5. **Host an activity**: create "Night ride" (Cycling), which redirects to its detail page.
6. **My activities**: _Hosting_ shows Night ride, _Joined_ shows the hike. Cancel Night ride: it disappears from `/`.
7. Show CI green and `bun run test` output: _N API tests + M e2e journeys._
8. (Stretch) Sign in with Clerk and repeat step 5 as a real user.

---

## Enforcement

**Automated (already in the repo):**

| Gate                         | Where               | What it blocks                                           |
| ---------------------------- | ------------------- | -------------------------------------------------------- |
| oxfmt (auto-fix + re-stage)  | Lefthook pre-commit | Unformatted code                                         |
| oxlint `--deny-warnings`     | pre-commit + CI     | Lint errors **and** warnings                             |
| Conventional commit message  | Lefthook commit-msg | `fixed stuff` → must be `fix(web): handle full activity` |
| `tsc` strict, all packages   | pre-push + CI       | Type errors                                              |
| Vitest (workerd + real D1)   | pre-push + CI       | Broken API behavior                                      |
| Playwright desktop + mobile  | CI                  | Broken user journeys                                     |
| Zod at the API boundary      | oRPC contract       | Invalid input never reaches handlers                     |
| Typed errors in the contract | oRPC contract       | FE can only handle errors that are declared              |

Never use `--no-verify` or `LEFTHOOK=0`. If a hook is wrong, fix the hook.

**Set on GitHub (organizer, in pre-flight):**

- Branch protection on `main`: require the `CI / check` + `CI / e2e` status checks, require 1 approval
  (QA approves FE/BE PRs, BE approves QA PRs), and block force-push.
- Squash-merge only, and auto-delete branches.
- Optional: a `CODEOWNERS` file that mirrors the ownership table, once everyone's GitHub handles are known.

**Conventions:**

- Branches: `be/B1-join`, `fe-a/A2-detail`, `fe-b/H1-create-form`, `qa/Q1-api-tests`.
- Commit scopes: `web`, `api`, `contract`, `db`, `e2e`, `repo`.
- PRs stay small. One task per PR, and use the PR template checklist.
- `bun.lock` conflict? Accept either side, then run `bun install` and commit the result.

---

## Fallbacks

| If…                          | Then…                                                                                               |
| ---------------------------- | --------------------------------------------------------------------------------------------------- |
| BE is behind at checkpoint 2 | FE stays on `API_MOCK=1` and the demo uses the mock. QA notes which procedures are still mock-only. |
| A FE task slips              | Cut A3/H2-stretch first. The demo needs only A1, A2, H1 and H2.                                     |
| Clerk fails                  | Revert at minute 50 and demo with the dev identity (see cut line).                                  |
| CI is slow / flaky           | QA runs `bun run check && bun run e2e` locally on `main` as the gate.                               |

---

## After the hackathon (backlog)

- Clerk webhooks → user sync; remove the dev identity from production builds.
- Capacitor: real bundle id (currently `dev.cabs.app`), icons/splash, push notifications, Android build verified in CI.
- Move to Cloudflare Vite plugin v2 (`cf migrate --bundler vite` → `cloudflare.config.ts`).
- Realtime seat counts (Durable Objects + WebSocket), maps/geo search, chat per activity.
