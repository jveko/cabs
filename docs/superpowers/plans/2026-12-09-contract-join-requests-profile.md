# Contract: join requests, kick and profiles — implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or
> superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship the new API contract (join requests, kick, complete profiles with UUID user ids) with a full mock
implementation. `main` must stay green and the D1 app must keep working.

**Architecture:**

- `packages/contract` gets the new schemas, errors and procedures.
- `packages/api/src/mock.ts` implements **all** of them in memory, so FE can build on `API_MOCK=1`.
- The contract change ripples into the D1 side, so this plan also includes:
  - the DB schema and migration,
  - the `authId → userId` identity lookup,
  - the mappers,
  - `NOT_IMPLEMENTED` stubs for the new D1 procedures.

  Without those, `bun run check` goes red and the procedures that already work (`list`, `get`, `me.get`) break.
  The D1 bodies of the new procedures are the **next** plan.

**Tech stack:** oRPC contract-first, Zod 4, Drizzle + D1, Vitest in workerd, Bun.

**Spec:** `docs/superpowers/specs/2026-12-09-join-requests-and-profile-design.md`. Read it first. Field rules,
error orders and route paths below are copied from it.

## Global constraints

- Use Bun only. Format with oxfmt (no semicolons, single quotes, width 100). oxlint runs with `--deny-warnings`.
  TypeScript is strict, with no `any`.
- `packages/contract` imports nothing from other workspace packages.
- Throw declared errors (`errors.X()`). Use bare `ORPCError('NOT_IMPLEMENTED')` only for the D1 stubs.
- Identity never comes from input. Protected procedures use middleware.
- Never hand-edit migrations. Never edit `routeTree.gen.ts` / `worker-configuration.d.ts`.
- Test files are QA's. The only edits allowed are `test/helpers.ts` (`resetDb`, `seedUsers`) and the `me.get`
  expectation in `test/me.test.ts`.
- Commits: `type(scope): subject`, lowercase, imperative. Scopes are `contract`, `db`, `api`. Never `--no-verify`.
- Seed and mock user ids, shared by `seed.sql` and `mock.ts`:

  | Name  | `id`                                   | `auth_id` | Emoji | Gender | Birth place | Birth date | Interests                |
  | ----- | -------------------------------------- | --------- | ----- | ------ | ----------- | ---------- | ------------------------ |
  | Alice | `00000000-0000-4000-8000-00000000000a` | `u_alice` | 🏃    | female | Jakarta     | 1995-04-12 | `running`, `boardgames`  |
  | Bima  | `00000000-0000-4000-8000-00000000000b` | `u_bima`  | 🥾    | male   | Bandung     | 1993-09-30 | `hiking`, `camping`      |
  | Citra | `00000000-0000-4000-8000-00000000000c` | `u_citra` | 🎸    | female | Surabaya    | 1997-01-05 | `concert`, `festival`    |
  | Dewa  | `00000000-0000-4000-8000-00000000000d` | `u_dewa`  | ⚽    | male   | Denpasar    | 1996-07-21 | `football`, `basketball` |

## Review focus

1. **Emoji input.** Multi-code-point emoji (`👍🏽`, `👨‍👩‍👧`, `🇮🇩`) must be accepted. `'ab'`, `''` and two emoji (`'🏃🏃'`)
   must be rejected. Tested in Task 1.
2. **Birth date from a `<input type="date">`.** `'1995-04-12'` must coerce. Today and future dates must be rejected.
   Tested in Task 1.
3. **Age on the birthday boundary.** The day before the birthday gives N−1, and the birthday itself gives N.
   Tested in Task 1 (`ageOn`).
4. **Interests edge cases.** `[]`, 6 items and duplicates must be rejected. Tested in Task 1.
5. **Signed in, but no profile yet.** `GET /api/me` → `PROFILE_INCOMPLETE` (not `UNAUTHORIZED`). Public
   `GET /api/activities/{id}` still works, with `viewerIsHost: false` and `viewerRequest: null`. Verified with curl
   in Task 3 (D1) and Task 4 (mock).

---

### Task 0: Local setup and branch

- [ ] **Step 1:** Run `git switch -c be/contract-join-requests`.
- [ ] **Step 2:** Run `bun install`, then `cp apps/web/.dev.vars.example apps/web/.dev.vars`, then
      `bun run db:reset`.
- [ ] **Step 3:** Run `bun run check`. Expected: green. This is the baseline. If it is red, stop and report.

### Task 1: Contract schemas, errors and procedures

**Files:**

- Modify: `packages/contract/src/schemas.ts`
- Modify: `packages/contract/src/contract.ts`
- Create: `packages/contract/src/age.ts`
- Modify: `packages/contract/src/index.ts` (add `export * from './age'`)
- Test: `packages/contract/src/schemas.test.ts`

**Interfaces (produced):**

- `ageOn(birthDate: Date, now?: Date): number` returns whole years.
- `UserSchema` gains `avatarEmoji: EmojiSchema`. Its `id` stays `z.string()`.
- `GenderSchema`, `EmojiSchema`, `InterestsSchema`.
- `SaveProfileInputSchema`, `MeSchema`, `PublicProfileSchema`.
- `JoinRequestStatusSchema`, `JoinRequestSchema`, `ViewerRequestSchema = { status, createdAt }`.
- `ActivityDetailSchema` gains `viewerRequest: ViewerRequestSchema.nullable()`.
- `JoinInputSchema`, `MemberInputSchema = { id, userId }`,
  `ListRequestsInputSchema = { id, status: JoinRequestStatusSchema.default('pending') }`,
  `MyRequestSchema = { activity: ActivitySchema, status, createdAt }`.
- Types (`z.infer`/`z.input`) for each of the schemas above, named like the existing ones (`Me`, `PublicProfile`,
  `JoinRequest`, `SaveProfileInput`, …).
- `base` errors gain `PROFILE_INCOMPLETE` (409, "Complete your profile first").
- New activity errors (all 409):

  | Error                 | Message                                       |
  | --------------------- | --------------------------------------------- |
  | `REQUEST_PENDING`     | "You already requested to join this activity" |
  | `REQUEST_REJECTED`    | "The host declined your request"              |
  | `REQUEST_NOT_PENDING` | "This request was already decided"            |

- Procedures and routes are exactly as in the spec's Procedures tables:
  - `me.get` (output `MeSchema`), `me.saveProfile` (PUT `/me`), `me.requests`.
  - `users.get`.
  - `activities.join` (input `JoinInputSchema`, errors + `REQUEST_PENDING` + `REQUEST_REJECTED`).
  - `activities.requests`, `activities.approve`, `activities.reject`, `activities.kick`.
  - Use tag `users` for `users.get`.

- [ ] **Step 1: Write the failing tests** in `schemas.test.ts`:

```ts
describe('EmojiSchema', () => {
  it.each(['🏃', '👍🏽', '👨‍👩‍👧', '🇮🇩'])('accepts %s', (e) =>
    expect(EmojiSchema.safeParse(e).success).toBe(true),
  )
  it.each(['', 'ab', '🏃🏃', 'a🏃'])('rejects %j', (e) =>
    expect(EmojiSchema.safeParse(e).success).toBe(false),
  )
})

describe('SaveProfileInputSchema', () => {
  const valid = {
    name: 'Alice',
    avatarEmoji: '🏃',
    gender: 'female',
    birthPlace: 'Jakarta',
    birthDate: '1995-04-12',
    interests: ['running'],
  }
  it('coerces a date-input string and defaults bio', () => {
    const p = SaveProfileInputSchema.parse(valid)
    expect(p.birthDate).toBeInstanceOf(Date)
    expect(p.bio).toBe('')
  })
  it('rejects a birth date that is not in the past', () => {
    expect(
      SaveProfileInputSchema.safeParse({ ...valid, birthDate: new Date(Date.now() + 86_400_000) })
        .success,
    ).toBe(false)
  })
  it.each([
    [[]],
    [['running', 'cycling', 'football', 'basketball', 'badminton', 'hiking']],
    [['running', 'running']],
  ])('rejects interests %j', (interests) =>
    expect(SaveProfileInputSchema.safeParse({ ...valid, interests }).success).toBe(false),
  )
  it('requires gender, birthPlace and birthDate', () => {
    for (const key of ['gender', 'birthPlace', 'birthDate'] as const) {
      const { [key]: _, ...rest } = valid
      expect(SaveProfileInputSchema.safeParse(rest).success).toBe(false)
    }
  })
})

describe('ageOn', () => {
  const born = new Date('1995-04-12T00:00:00.000Z')
  it('is one less the day before the birthday', () =>
    expect(ageOn(born, new Date('2026-04-11T12:00:00.000Z'))).toBe(30))
  it('turns over on the birthday', () =>
    expect(ageOn(born, new Date('2026-04-12T12:00:00.000Z'))).toBe(31))
})
```

- [ ] **Step 2: Run** `bun --filter @cabs/contract test`. Expected: FAIL, because the imports don't exist yet.
- [ ] **Step 3: Implement** in `age.ts`, `schemas.ts` and `contract.ts`.
  - `EmojiSchema`: exactly one grapheme (`Intl.Segmenter`), and that grapheme matches `\p{Extended_Pictographic}` or
    is a regional-indicator pair.
  - `ageOn` compares UTC year, month and day.
  - Interests uniqueness: use a `.refine` on `new Set(v).size === v.length`.
- [ ] **Step 4: Run** `bun --filter @cabs/contract test && bun --filter @cabs/contract typecheck`. Expected: PASS.
      `@cabs/api` typecheck is expected to fail until Task 3.
- [ ] **Step 5: Commit**: `feat(contract): add join requests, kick and user profiles`.

### Task 2: DB schema, migration and seed

**Files:**

- Modify: `packages/db/src/schema.ts`
- Generated: `packages/db/migrations/0001_*.sql` (+ `meta/`)
- Modify: `packages/db/seed.sql`

**Interfaces (produced):**

- `schema.users`:
  - `authId` (`auth_id`, not null, unique)
  - `avatarEmoji`, `gender` (enum `male|female`), `birthPlace`, `birthDate` (`timestamp_ms`): all not null
  - `bio`: not null, default `''`
  - `interests`: `text({ mode: 'json' }).$type<string[]>()`, not null
- `schema.joinRequests` (`join_requests`), with the columns, PK, FKs and index from the spec. `status` enum is
  `pending|approved|rejected`.
- Relations: `joinRequests` ↔ `activities`, `users`. `activities.joinRequests`, `users.joinRequests`.

- [ ] **Step 1:** Edit `schema.ts`, then run `bun run db:generate`. Expected: a new `0001_*.sql` that rebuilds
      `users` and creates `join_requests`. Commit the generated file as-is.
- [ ] **Step 2:** Rewrite `seed.sql`.
  - Delete in this order: `join_requests`, `participants`, `activities`, `users`.
  - Insert the 4 users from Global constraints.
  - Activities and participants use the same rows as today, but with UUID host/user ids.
  - Add an `approved` `join_requests` row for each seeded participant.
  - Add a `pending` request from Dewa on `a_run` with the message `'Boleh ikut?'`.
- [ ] **Step 3:** Run `bun run db:reset`. Expected: success. Then run
      `bunx wrangler d1 execute DB --local --command "select auth_id, avatar_emoji from users"` in `apps/web`.
      Expected: 4 rows.
- [ ] **Step 4: Commit**: `feat(db): add join requests and required user profiles`.

### Task 3: API identity, mappers and D1 stubs

**Files:**

- Modify: `packages/api/src/context.ts`
- Modify: `packages/api/src/base.ts`
- Modify: `packages/api/src/mappers.ts`
- Modify: `packages/api/src/procedures/activities.ts`
- Modify: `packages/api/src/procedures/me.ts`
- Create: `packages/api/src/procedures/users.ts`
- Modify: `packages/api/src/router.ts`
- Modify: `apps/web/src/orpc/server-context.ts`
- Modify: `packages/api/test/helpers.ts`
- Modify: `packages/api/test/me.test.ts`

**Interfaces:**

- **Consumes:** Task 1 schemas, Task 2 `schema.users` / `schema.joinRequests`.
- **Produces:**
  - `Context = { db: Db; authId: string | null }`. `createContext` options rename `defaultUserId` →
    `defaultAuthId`. Resolution logic is unchanged.
  - `findUserId(db: Db, authId: string): Promise<string | null>` in `base.ts`.
  - Middleware in `base.ts`:
    - `signedIn`: adds `authId: string`, or throws `UNAUTHORIZED`.
    - `authed`: adds `authId: string, userId: string`, or throws `UNAUTHORIZED` / `PROFILE_INCOMPLETE`.
    - `withViewer`: adds `userId: string | null`. It never throws. Use it for public reads.
  - Mappers:
    - `toUser(row)`: includes `avatarEmoji`.
    - `toMe(row): Me`.
    - `toPublicProfile(row, now?): PublicProfile`, which uses `ageOn`.

- [ ] **Step 1:** Edit `helpers.ts`:
  - `resetDb()` deletes `schema.joinRequests` first.
  - `seedUsers(...ids)` inserts
    `{ id, authId: id, name: id, avatarEmoji: '🙂', gender: 'male', birthPlace: 'Test', birthDate: new Date('1990-01-01'), interests: ['running'] }`.

  In `me.test.ts`, change the expectation to:

  ```ts
  { id: 'bob', name: 'bob', avatarUrl: null, avatarEmoji: '🙂', gender: 'male', birthPlace: 'Test',
    birthDate: new Date('1990-01-01'), bio: '', interests: ['running'] }
  ```

- [ ] **Step 2:** Run `bun --filter @cabs/api test`. Expected: FAIL (types and handlers not updated yet).
- [ ] **Step 3:** Implement `context.ts`, `base.ts`, `mappers.ts` and `server-context.ts` (pass `defaultAuthId`).
      Then the D1 procedures:
  - `me.get`: real, using `authed` + `toMe`.
  - `activities.get`: real, using `withViewer`. It loads the viewer's `join_requests` row into `viewerRequest`.
  - `activities.list`: unchanged.
  - Every other contract procedure: `throw new ORPCError('NOT_IMPLEMENTED')` under its correct middleware. That
    covers `create`, `update`, `cancel`, `join`, `leave`, `requests`, `approve`, `reject`, `kick`,
    `me.saveProfile`, `me.activities`, `me.requests` and `users.get`.
  - Register `users` in `router.ts`.
- [ ] **Step 4:** Run `bun --filter @cabs/api typecheck && bun --filter @cabs/api test`. Expected: PASS. All
      existing tests are green, including "dev identity is ignored unless allowDevIdentity is set".
- [ ] **Step 5:** Verify Review focus #5 against D1. With `API_MOCK=0`, run `bun run dev`, then:
  - `curl -s -H 'x-dev-user-id: u_alice' localhost:3000/api/me`: Alice's full profile, with the UUID `id`.
  - `curl -s -H 'x-dev-user-id: u_nobody' localhost:3000/api/me`: `PROFILE_INCOMPLETE`.
  - `curl -s localhost:3000/api/me`: `UNAUTHORIZED`. `.dev.vars.example` sets `DEV_DEFAULT_USER`, so send the
    header with an empty value or check that file first.
  - `curl -s -H 'x-dev-user-id: u_nobody' localhost:3000/api/activities/a_run`: 200, with
    `viewerRequest: null`.
  - `curl -s -H 'x-dev-user-id: u_dewa' localhost:3000/api/activities/a_run`:
    `viewerRequest.status = "pending"`.
- [ ] **Step 6: Commit**: `feat(api): resolve users by auth id and stub new procedures`.

### Task 4: Mock implements the whole contract

**Files:**

- Modify: `packages/api/src/mock.ts`

**Interfaces:**

- **Consumes:** Task 1 schemas, `ageOn`, `deriveStatus`.
- **Produces:** `mockRouter`, which implements every contract procedure.
- The mock uses its **own** middleware over an in-memory `authId → user` map: `mockSignedIn`, `mockAuthed` and
  `mockViewer`, with the same throw rules as Task 3. It must not touch D1.
- State lives in memory:
  - users keyed by UUID, seeded from Global constraints,
  - activities as today, with UUID ids,
  - a `requests` map keyed by `${activityId}:${userId}` holding `{ status, message, createdAt, decidedAt }`,
  - the same approved and pending seed requests as `seed.sql`.
- Behaviour follows the spec's **Behaviour** section and error orders exactly:
  - join creates `pending`,
  - leave withdraws or leaves,
  - approve checks seats,
  - reject,
  - kick sets `rejected`,
  - `saveProfile` upserts by `authId` with `crypto.randomUUID()`,
  - `me.requests` returns pending and rejected, newest first,
  - `users.get` returns a public profile.

- [ ] **Step 1:** Implement `mock.ts`.
- [ ] **Step 2:** Run `bun --filter @cabs/api typecheck`. Expected: PASS.
- [ ] **Step 3: Verify the mock end-to-end.** Set `API_MOCK=1` in `apps/web/.dev.vars` and run `bun run dev`.
      The steps below use these headers:
  - `A`: `-H 'x-dev-user-id: u_alice'`
  - `B`: `-H 'x-dev-user-id: u_bima'`
  - `N`: `-H 'x-dev-user-id: u_new'`

  | #   | Request                                                                                   | Expected                                            |
  | --- | ----------------------------------------------------------------------------------------- | --------------------------------------------------- |
  | 1   | `POST /api/activities/a_hike/join` as A, body `{"message":"hi"}`                          | `viewerRequest.status = "pending"`, count unchanged |
  | 2   | The same request again                                                                    | `REQUEST_PENDING`                                   |
  | 3   | `GET /api/activities/a_hike/requests` as A                                                | `FORBIDDEN`                                         |
  | 4   | `GET /api/activities/a_hike/requests` as B                                                | Alice, with `age` and without `birthDate`           |
  | 5   | `POST /api/activities/a_hike/requests/00000000-0000-4000-8000-00000000000a/approve` as B  | `status = "approved"`                               |
  | 6   | `GET /api/activities/a_hike` as A                                                         | `viewerHasJoined: true`, count +1                   |
  | 7   | `POST /api/activities/a_hike/participants/00000000-0000-4000-8000-00000000000a/kick` as B | Alice removed                                       |
  | 8   | `POST /api/activities/a_hike/join` as A                                                   | `REQUEST_REJECTED`                                  |
  | 9   | `GET /api/me` as N                                                                        | `PROFILE_INCOMPLETE`                                |
  | 10  | `PUT /api/me` as N with a valid profile, then `GET /api/me` as N                          | profile, with a new UUID                            |
  | 11  | `POST /api/activities/a_gig/join` as B (it is full)                                       | `ACTIVITY_FULL`                                     |

- [ ] **Step 4: Commit**: `feat(api): implement join requests, kick and profiles in the mock`.

### Task 5: Gate

- [ ] **Step 1:** Run `bun run check`. Expected: green.
- [ ] **Step 2:** Run `bun run e2e`. Expected: green. The home test counts 4 seeded cards, and that must still
      hold.
- [ ] **Step 3:** Reset `apps/web/.dev.vars` to `API_MOCK=0` (BE default). It is not committed.
- [ ] **Step 4:** Push the branch and open a PR. Do this **only after the user OKs it**. Then announce the
      contract change in the team channel.
