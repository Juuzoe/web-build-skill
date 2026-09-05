# Stack: a stated default, and the condition that justifies deviating

A stack decision made by reflex is a decision deferred, and deferred decisions are where slop comes from — including the engineering kind, where an app carries nine dependencies for what four would do.

**The rule from `STACK.md`: a row with an empty "why" does not get installed.** Every entry below gives a default and the specific condition under which something else is right. "It is more modern" is not a condition.

---

## The ladder, before any table

Run this before reaching for anything. It is the `ponytail` ladder applied to dependencies:

1. **Does this need to exist?** A speculative need is not a need.
2. **Does the platform already do it?** `<input type="date">`, `<dialog>`, `<details>`, `Intl.*`, `URLSearchParams`, `structuredClone`, CSS `:has()`, container queries, view transitions, `popover`. The platform has moved a long way and a large share of the npm graph is now a polyfill for something shipping in every browser.
3. **Does something already installed do it?** Check before adding.
4. **Can it be under ~50 lines?** Write the 50 lines. A dependency is a permanent tax: bundle size, a supply-chain surface, a breaking change on someone else's schedule, and a migration when it is abandoned.
5. **Only then install** — and write the sentence in `STACK.md`.

**Never apply this ladder to:** authentication, cryptography, payments, date-and-timezone arithmetic, or input sanitization. Hand-rolling any of those is not lazy, it is a vulnerability with extra steps.

---

## Framework

| Situation | Default |
|---|---|
| Public content plus an authenticated app, SEO matters | **Next.js** (App Router) |
| Authenticated tool only, no SEO surface, no server rendering needed | **Vite + React Router** — faster dev loop, far less framework to fight |
| Content-first with islands of interactivity | **Astro** |
| Genuinely one page with light interaction | **Plain HTML + a few modules.** This is a real answer and is almost never chosen when it should be |

Deviate when: the team already runs something else in production, the hosting target dictates it, or a required integration has a first-class adapter for one and not the other.

Do not deviate for novelty. A framework chosen this month is a migration next year, paid by someone who did not choose it.

---

## Styling

**Default: Tailwind, with the framework palette deleted.** In v4 — CSS-first, and what `npm create` scaffolds today — that is `--color-*: initial` inside `@theme`; there is no `tailwind.config.js` unless you opt into one with `@config`. In v3 it is `theme.colors:` (replaces) rather than `theme.extend.colors:` (merges). See `tokens.md` §1 — the deletion is what makes this a decision instead of a default, and skipping it is A109.

Deviate to **CSS Modules or vanilla CSS with custom properties** when: the app is small enough that utilities add more indirection than they remove; the team is not fluent in Tailwind; or the design calls for heavy bespoke composition where the utility layer fights you.

**Do not install** a CSS-in-JS runtime in a server-rendered app. The runtime cost, hydration complexity and RSC incompatibility are real and the benefit is stylistic.

Whatever you choose: the token layer is CSS custom properties underneath. That makes theming, dark mode and a future framework migration a re-mapping rather than a rewrite.

---

## Components

**Default: shadcn/ui**, on one condition — you own the code, so you must actually change it. An unmodified shadcn install is the single most recognizable generated-app signature in existence (A109). Overwrite every CSS variable and the `--radius` in the same commit as the install, or do not install it.

**Alternative: a headless primitive library** (Radix, Ark, React Aria) styled entirely from your tokens. More work, no inherited defaults, and it is the right call when the design direction is far from the shadcn shape.

**Alternative: build the eight primitives yourself.** Viable more often than people think. Most apps need button, input, select, checkbox, dialog, table, badge and one feedback surface. Native `<dialog>`, the Popover API and CSS anchor positioning cover what used to require a library.

**Do not install** a full opinionated component kit (MUI, Ant, Chakra) unless the app is an internal tool where speed strictly dominates identity. They are visible from orbit, their theming fights you, and the whole point of this skill is that the app should not be identifiable by its component library.

---

## Data

| Situation | Default |
|---|---|
| Server components available | **Fetch in the server component.** No client data library for server-rendered reads |
| Client-side reads with caching, dedup, revalidation | **TanStack Query** |
| Simple client reads, few surfaces | **SWR**, or a `use()` + Suspense hook. Do not import a query library for three fetches |
| Realtime | The platform's own channel (Supabase Realtime, Pusher, a plain `EventSource`). SSE over WebSockets for one-directional streams |

Never `useEffect` for data fetching in a framework that has server components or a loader (A117 territory). It produces waterfalls, races, double-fetches in StrictMode, and no cache — and it is the clearest sign the framework was not used as designed.

---

## Forms and validation

**Default: `react-hook-form` + `zod`, sharing one schema between client and server.** One schema is the point: the client gets instant validation, the server gets a real trust boundary, and the two cannot drift.

For a form with three fields and no async validation, native form state plus a `zod` parse on the server is smaller and completely adequate. Take that rung when it fits.

**The server always parses, regardless of what the client did.** Client validation is a courtesy to the user. Server validation is the security boundary. This is not negotiable (A121).

---

## Auth

**Use a library or a service. Do not hand-roll.**

| Situation | Default |
|---|---|
| Next.js, self-hosted, own the user table | **Auth.js / NextAuth**, or **Lucia**-style session handling |
| Want it solved, external identity acceptable | **Clerk**, **WorkOS**, **Supabase Auth** |
| Already on a platform with auth | Use it. Do not add a second identity system |

Rules that hold whatever you pick:

- Session in an `httpOnly`, `secure`, `sameSite` cookie. Never a JWT in `localStorage` — XSS reads it, and it cannot be revoked.
- Resolve the session server-side so the first paint is correct (A96).
- Authorize on the server, per mutation, every call (A118). The hidden button is not a permission system.

---

## Database

| Situation | Default |
|---|---|
| Relational, which is almost always | **Postgres** — Neon, Supabase, or RDS |
| Need it embedded or single-file | **SQLite** / Turso. A genuinely good answer for small apps and it is under-chosen |
| Genuinely document-shaped | Postgres `jsonb` before Mongo |

ORM: **Drizzle** when you want SQL you can read and a thin type layer; **Prisma** when you want the ecosystem and migration tooling. Raw SQL with a query builder is fine and underrated for a small schema.

Whatever you choose, migrations are checked into the repo from the first table.

---

## The rest

| Layer | Default | Note |
|---|---|---|
| Dates | `Intl.DateTimeFormat` + `Intl.RelativeTimeFormat` to display; `Temporal` to compute | Native on Node 26+. In the browser Temporal is Baseline **limited** — Firefox 139, Chrome/Edge 144, and **absent from Safari at every version**, so ship a polyfill or `date-fns` (tree-shakeable) for browser arithmetic. Never a date library for formatting alone |
| Icons | One set, imported per-icon | Never the barrel (A122). `lucide-react/icons/x` not `lucide-react` |
| Tables | **TanStack Table** if you need sorting, grouping, virtualization, column resizing | Below that, `<table>` and `Array.sort`. A headless table library for twelve static rows is pure overhead |
| Charts | Load `dataviz` first, then Recharts or visx | Replace the default palette (A113) |
| State | URL first, then `useState`, then context, then a store | Most "global state" is server state that belongs in a query cache, or view state that belongs in the URL |
| Animation | CSS transitions and `@keyframes` | Install Motion only for gesture-driven or layout animation. `transform` and `opacity` only |
| Testing | Vitest + Playwright for the primary task end to end | One real E2E through the primary task is worth more than sixty component tests |
| Email | Resend + React Email | |
| Deploy | Match the framework's first-class target | |

---

## What not to install

Each of these is a common addition whose need almost always dissolves under the ladder:

- **A state library** for what the URL and a query cache already hold.
- **A component kit** on top of another component kit.
- **A form library** for a three-field form.
- **A date library** for formatting alone — that is `Intl`.
- **A carousel, modal, tooltip or dropdown library** — `<dialog>`, `popover`, anchor positioning and `scroll-snap` are in the platform.
- **An icon library barrel import** — one icon costs the whole set if you import from the index.
- **`lodash`** — the language absorbed it. `structuredClone`, `Object.groupBy`, `Array.at`, `toSorted`, `flatMap`.
- **An analytics or session-replay script in the critical path** — defer it past hydration if it ships at all (`bundle-defer-third-party`).
- **A UI kit for charts** before reading `dataviz`.

---

## Not React

The phase order, the token layer, the state contract, the app-slop catalog, the patterns and every gate transfer unchanged. What needs translating is the data layer and the route boundaries. Use the stack's own idiom — it is always better than a ported React one.

| Concept | React / Next | Vue / Nuxt | Svelte / SvelteKit | Astro | Plain |
|---|---|---|---|---|---|
| Server-side read | server component, `Promise.all` | `useAsyncData` (parallel by default) | `+page.server.ts` `load`, return promises | frontmatter `await` | `fetch` in the handler |
| Route error boundary | `error.tsx` | `error.vue` | `+error.svelte` | error page | one handler |
| Route loading boundary | `loading.tsx` + Suspense | `<Suspense>` | streamed `load` promise | — | — |
| Client cache | TanStack Query | Pinia Colada / `useFetch` | `svelte-query` / `load` invalidation | islands + fetch | one module |
| URL as state | `useSearchParams` + `router.replace` | `useRoute` / `useRouter` | `$page.url` + `goto(..., {replaceState})` | real navigation | `URLSearchParams` + `history` |
| Mutation + optimistic | `useMutation` `onMutate` | `useAsyncData` + manual rollback | form actions + `use:enhance` | form POST | `fetch` + manual |
| Server auth boundary | server action, checks at top | `defineEventHandler` + middleware | `+page.server.ts` action | API route | route handler |
| Reduced motion | token layer | token layer | token layer | token layer | token layer |

**SvelteKit's form actions and Nuxt's `useAsyncData` both give you progressive enhancement for free**, which React needs a library to approximate. If you are on one of those, use it — a form that works without JavaScript is a real competence signal and it costs nothing there.

Rule: when you translate, say so in `STACK.md`. A React idiom carried into a stack with a native answer is the same category of mistake as an untouched framework default.

## The size check

At the end of phase 1, before any feature:

```bash
npx -y source-map-explorer 'dist/**/*.js' 2>/dev/null || npx -y @next/bundle-analyzer
```

A scaffolded app with a token layer and no features should be small. If it is already heavy, something in this list got installed without its sentence. Find it and remove it now — it is the cheapest it will ever be to remove.
