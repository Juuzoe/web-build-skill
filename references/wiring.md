# Wiring: the concrete setup, corrected

Phase 1 and 2, and phase 4 for billing. The rest of this skill is mostly judgment; this file is the code — scaffold commands, auth, database, billing, CI — so "scaffold with the framework's own tool" is an instruction you can actually follow.

**Adapted from `alirezarezvani/claude-skills` (`saas-scaffolder`, `senior-frontend`, `database-designer`), with the defects corrected inline and marked ⚠.** Their versions are working code with real bugs in exactly the places this skill cares about — an unvalidated price id, a non-idempotent customer create, and a scaffold whose file tree is a specimen of §7 below. Each correction says what was wrong, because the bug is more instructive than the fix.

Every phase below ends with a **validate** step and a **when it fails** step. Do not proceed past a red validate.

---

## 1. Scaffold

```bash
# Next.js — public surface, SEO, server components
npx create-next-app@latest my-app --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"

# Vite — authenticated tool only, no SEO, no SSR  (stack.md defaults to this more often than people expect)
npm create vite@latest my-app -- --template react-ts

# Astro — content-first with islands
npm create astro@latest my-app -- --template minimal --typescript strict
```

Then, **in the same commit**, before any component:

```bash
npx shadcn@latest init         # if using it at all — see stack.md
# → immediately overwrite every variable in app/globals.css, including --radius   (A109)
```

**Validate:** `npm run build` clean, and one page renders in the app's own type and colour.
**When it fails:** a `Module not found: @/…` is almost always `tsconfig.json` `paths` not matching the `--import-alias` you passed.

⚠ **Do not accept the generated `globals.css`.** Since the Tailwind v4 rewrite the shadcn init writes OKLCH values with chroma exactly zero on every variable except `--destructive` and the `--chart-*` ramp, plus `--radius: 0.625rem`. Untouched, that is the single most recognizable generated-app signature there is. `tokens.md` §1 is this step.

---

## 2. Environment, parsed once

⚠ The source version spreads `process.env.X!` through the codebase. A non-null assertion on an env var is a runtime crash relocated to the worst possible moment. Parse once, at boot:

```ts
// src/server/env.ts        — imported by server code only
import 'server-only'
import { z } from 'zod'

export const env = z.object({
  DATABASE_URL:          z.string().url(),
  AUTH_SECRET:           z.string().min(32),
  STRIPE_SECRET_KEY:     z.string().startsWith('sk_'),
  STRIPE_WEBHOOK_SECRET: z.string().startsWith('whsec_'),
}).parse(process.env)
```

```ts
// src/env.public.ts       — the ONLY env module a client file may import
export const publicEnv = z.object({
  NEXT_PUBLIC_APP_URL:                    z.string().url(),
  NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY:     z.string().startsWith('pk_'),
}).parse({
  NEXT_PUBLIC_APP_URL:                process.env.NEXT_PUBLIC_APP_URL,
  NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY,
})
```

Two objects, and `import 'server-only'` on the first. This turns A119 — secrets in the client bundle — from a grep into a build error.

**Validate:** delete a required variable and boot. It must fail immediately with the variable's name, not on the first request that happens to need it.

---

## 3. Database

```bash
npm i drizzle-orm @neondatabase/serverless && npm i -D drizzle-kit
```

```ts
// src/server/db/schema.ts
import { pgTable, text, timestamp, integer, index, uniqueIndex } from 'drizzle-orm/pg-core'

export const users = pgTable('users', {
  id:            text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  email:         text('email').notNull().unique(),
  emailVerified: timestamp('email_verified', { withTimezone: true }),   // ⚠ see below
  name:          text('name'),
  createdAt:     timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
})

export const orgs = pgTable('orgs', {                 // ⚠ absent from the source schema entirely.
  id:   text('id').primaryKey(),                      //    Adding tenancy later is a rewrite of
  name: text('name').notNull(),                       //    every query in the app (A205).
})

export const memberships = pgTable('memberships', {
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  orgId:  text('org_id').notNull().references(() => orgs.id,  { onDelete: 'cascade' }),
  role:   text('role').notNull(),                     // from PRODUCT.md, not Admin/Member/Viewer (A207)
}, (t) => ({
  pk:      uniqueIndex('memberships_pk').on(t.userId, t.orgId),
  byOrg:   index('memberships_by_org').on(t.orgId),   // ⚠ the source defines no indexes at all
}))
```

⚠ **`timestamp()` with no options emits Postgres `timestamp without time zone`.** Postgres silently
discards the offset on write and returns a bare wall time on read, so the same row read from a
server in a different zone is wrong by the difference, with no error anywhere. Always
`{ withTimezone: true }`. The source schema omits it, and a schema an agent copies propagates the
defect into every app built from it. (The source also wrote `emailVerified` where every other column
is snake_case.)

**Index what you filter, sort and join on** — every foreign key used in a lookup, every column in a `WHERE` on a large table, and the composite that matches your most common query's column *order*. An unindexed foreign key is invisible on seeded data and fatal at scale.

```bash
npx drizzle-kit generate    # migration into the repo, from the first table
npx drizzle-kit migrate     # never `push` against production
```

**Tenant scoping happens at the data layer, not the call site** (A205):

```ts
// Every read goes through this. There is no exported raw db handle for tenant tables.
export function forOrg(orgId: string) {
  return {
    loads: () => db.select().from(loads).where(eq(loads.orgId, orgId)),
  }
}
```
A `where` clause you can forget is a `where` clause that will be forgotten, and the resulting leak looks perfectly correct in a single-tenant dev database.

**Validate:** run one select against an empty table; it returns `[]` without throwing. Then seed realistic volume (`harden.md` §4) — not three rows.
**When it fails:** `DATABASE_URL` for Neon/Supabase needs `?sslmode=require`.

---

## 4. Auth

```ts
// src/server/auth.ts
export const authOptions: NextAuthOptions = {
  adapter: DrizzleAdapter(db),
  providers: [Google({ clientId: env.GOOGLE_CLIENT_ID, clientSecret: env.GOOGLE_CLIENT_SECRET })],
  session: { strategy: 'database' },
  callbacks: {
    session: async ({ session, user }) => ({ ...session, user: { ...session.user, id: user.id } }),
  },
  pages: { signIn: '/login' },
}

// The function every mutation calls. Not optional, not a middleware substitute.
export async function requireSession() {
  const session = await getServerSession(authOptions)
  if (!session?.user) throw new UnauthorizedError()
  return session
}
```

```ts
// middleware.ts — a redirect for UX, NOT the security boundary
export { default } from 'next-auth/middleware'
export const config = { matcher: ['/app/:path*'] }
```

⚠ **The source's checklist says "middleware protects dashboard routes".** It does not. Middleware runs at the edge, cannot reach your database, and is trivially bypassed for anything it does not match. It stops an unauthenticated user *seeing a page*; it does not stop anyone *calling an endpoint* (A118). Every mutation still runs the four lines from `data-layer.md` §5:

```
requireSession()  →  Schema.parse(input)  →  requireCanEdit(user, target)  →  the work
```

⚠ **The source's session callback exposes `subscriptionStatus` on the session** and the checklist gates features on it. Billing state in a session token goes stale the moment a webhook fires; a downgraded user keeps access until they sign out. Read entitlement from the database at the point of enforcement.

**Validate:** sign in, confirm `session.user.id`. Then `curl` a mutation endpoint with no cookie — it must 401, not redirect. That second test is the one that matters and the one nobody runs.
**When it fails:** sign-out loops in production are almost always `AUTH_SECRET` differing between deployments.

---

## 5. Billing

The corrected checkout route. Three defects fixed:

```ts
// src/app/api/billing/checkout/route.ts
const Body = z.object({ plan: z.enum(['pro', 'team']) })   // ⚠ 1

export async function POST(req: Request) {
  const session = await requireSession()
  const { plan } = Body.parse(await req.json())
  const priceId  = PRICE_IDS[plan]                          // server-side map, never from the client

  const user = await getUser(session.user.id)

  let customerId = user.stripeCustomerId
  if (!customerId) {
    const customer = await stripe.customers.create(
      { email: session.user.email!, metadata: { userId: user.id } },
      { idempotencyKey: `cust_${user.id}` },                 // ⚠ 2
    )
    customerId = customer.id
    await db.update(users).set({ stripeCustomerId: customerId }).where(eq(users.id, user.id))
  }

  const checkout = await stripe.checkout.sessions.create({
    customer: customerId,
    mode: 'subscription',
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${publicEnv.NEXT_PUBLIC_APP_URL}/app?upgraded=1`,
    cancel_url:  `${publicEnv.NEXT_PUBLIC_APP_URL}/pricing`,
  })
  return NextResponse.json({ url: checkout.url })
}
```

⚠ **1 — the source takes `priceId` straight from the request body.** Any authenticated user can post any price id, including a $0 internal one or another product's. Take a plan *name* from a closed enum and resolve the price on the server (A142, A121).

⚠ **2 — the source's `customers.create` has no idempotency key.** A retried or double-clicked checkout creates a second Stripe customer for the same user, and the two subscriptions then diverge. Stripe supports idempotency keys precisely here (A146).

The webhook, which is where subscription state actually lives:

```ts
export async function POST(req: Request) {
  const body = await req.text()                                     // raw body, not parsed JSON
  const event = stripe.webhooks.constructEvent(
    body, req.headers.get('stripe-signature')!, env.STRIPE_WEBHOOK_SECRET)

  // ⚠ 3 idempotency (A143). Note the ORDER: the marker and the work commit together.
  await db.transaction(async (tx) => {
    const claimed = await tx.insert(webhookEvents)
      .values({ id: event.id }).onConflictDoNothing().returning()
    if (claimed.length === 0) return                                // already processed
    await applyEntitlement(tx, event)                               // same transaction
  })
  return new Response(null, { status: 200 })
}
```

⚠ **3 — the source's checklist says "idempotently" but shows no mechanism.** Stripe redelivers by
design. Record the event id and no-op on a repeat; without it a redelivery double-credits the
account.

**Mark and apply in the same transaction, in that order.** Recording the event as processed *before*
doing the work is the subtler bug and it loses money: if the entitlement write then throws — a pool
timeout, a deploy mid-request — the handler 500s, Stripe redelivers, the insert now conflicts, the
handler returns 200, and the event is permanently discarded. The customer paid and never got the
plan. One transaction means a throw rolls back the marker along with the work.

**Validate:** test checkout with `4242 4242 4242 4242`, then **replay the same webhook event** with `stripe trigger` and confirm no second write. Replay is the test that catches the real bug.
**When it fails:** signature errors are the raw-body one — a framework that parsed the body already has destroyed the bytes the signature covers.

⚠ **Enforce plan limits server-side on every write** (A141). The hidden upgrade button is not a limit.

---

## 6. CI

```yaml
# .github/workflows/ci.yml
on: [push, pull_request]
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - uses: actions/setup-node@v6
        with: { node-version: 22, cache: npm }
      - run: npm ci
      - run: npx tsc --noEmit
      - run: npm run lint
      - run: npm run build
      - run: ./gates.sh src          # this skill's gates — the token and slop checks
      - run: npx playwright install --with-deps chromium   # runner images ship NO browsers
      - run: npx playwright test     # the one end-to-end path through the primary task
```

`gates.sh` in CI is what stops the token layer decaying. A raw hex that lands on `main` is a component that will not follow a token change, and it is far cheaper to reject than to find later.

**A pre-commit secret scan** (adapted from `security-guidance`) catches the highest-cost mistake before it reaches history, where removing it means a rewrite plus a rotation:

```bash
# .git/hooks/pre-commit
git diff --cached -U0 | grep -nE 'sk_live|sk_test|AKIA[0-9A-Z]{16}|-----BEGIN [A-Z ]*PRIVATE KEY|SERVICE_ROLE' \
  && { echo "Possible secret in staged changes. Commit blocked."; exit 1; }
exit 0
```

---

## 7. What not to take from a scaffolder

Every SaaS scaffold, including the one this file adapts, emits the same tree:

```
components/
  dashboard/  sidebar.tsx  header.tsx  stats-card.tsx     ← A14: the four-stat row
  marketing/  hero.tsx  features.tsx  pricing.tsx         ← generic landing page
lib/utils.ts                                              ← architecture.md §2: the junk drawer
types/index.ts                                            ← types far from what they describe
```

That tree is not neutral. It is a set of product decisions — that you have a dashboard, that it opens with four metrics, that your marketing page is a hero plus features plus pricing — made by a template author who has never seen your `PRODUCT.md`. Accepting it is how an app arrives generic on the first commit, before anyone has written a line of their own.

**Take the wiring. Leave the tree.** Auth, database, billing and CI are genuinely the same everywhere and worth copying exactly. Routes, components and structure come from `PRODUCT.md` and `architecture.md`, and they are the parts that make the app someone's.

---

## Validate-and-recover, as a habit

The pattern this file borrows from the source and is worth keeping everywhere:

> ✅ **Validate:** the specific observable that proves this phase works
> 🔧 **When it fails:** the two or three things it is actually going to be

A phase without a validate is a phase you *believe* works. Most of the cost in a build is spent between "I wrote it" and "I know it runs", and naming the observable in advance is what collapses that gap. `phases.md` states the exit condition for each phase in exactly this shape.
