# Data layer: fetching, mutating, and where state actually lives

Phase 4. Most of what makes an app feel slow, lossy or fragile is decided here, and most of it is decided by default.

---

## 1. Where state lives

Four stores, and almost every "we need a state library" conversation is really a failure to pick correctly among them.

| State | Lives in | Examples |
|---|---|---|
| **What the user is looking at** | **The URL** | filters, sort, page, query, tab, open record, step |
| **Server data** | **The query cache** (or the server component) | records, lists, the current user |
| **Ephemeral view state** | `useState`, local | is-this-menu-open, hover, unsent draft |
| **Genuinely global client state** | A store, and it is rare | theme, density preference, a collaborative cursor |

The fourth is small enough that most apps need no store at all. Reach for one only after the other three have been correctly used and something is still homeless.

### The URL is the primary store

This is the single highest-value decision in phase 4 (A93). It costs one hook and it buys shareable views, working refresh, working back button, restorable sessions, and support tickets that can be reproduced.

```ts
// One hook, used by every list surface.
function useUrlState<T>(key: string, parse: (v: string | null) => T, serialize: (v: T) => string | null) {
  const params = useSearchParams()
  const router  = useRouter()
  const pathname = usePathname()

  const value = parse(params.get(key))

  const set = useCallback((next: T, mode: 'push' | 'replace' = 'push') => {
    const p = new URLSearchParams(params)
    const s = serialize(next)
    s === null ? p.delete(key) : p.set(key, s)
    router[mode](`${pathname}?${p}`, { scroll: false })
  }, [params, pathname, router, key, serialize])

  return [value, set] as const
}
```

Two rules that make it behave:

- **`replace` for keystroke-rate changes** (a search box), **`push` for deliberate ones** (applying a filter, changing a tab). Pushing on every keystroke fills the history stack with 40 entries and breaks the back button (A94).
- **Parse defensively.** URLs are user input. A malformed `?page=banana` must produce the default, never a crash. Parse with a schema and fall back.

**Do not put in the URL:** anything secret, anything large, or anything that changes many times per second. Ephemeral confirmations stay out; a dialog that represents a resource goes in (A98).

---

## 2. Reading

### Server components first

Where the framework has them, fetch in the server component. No client data library, no loading state for the initial render, no waterfall, no over-the-wire duplication.

```tsx
// Parallel by construction. Not two awaits in sequence.
export default async function Page({ params }) {
  const [load, driver] = await Promise.all([
    getLoad(params.id),
    getDriverForLoad(params.id),
  ])
  return <LoadDetail load={load} driver={driver} />
}
```

**The waterfall is the number one performance failure** (A117). Two sequential awaits that do not depend on each other cost a full round trip for nothing. `Promise.all` for independents; start the promise early and await it at the point of use where there is a dependency; `React.cache()` to deduplicate the same fetch across components in one request.

### Suspense at the seams

Slow data must not hold the shell hostage.

```tsx
<Shell>
  <LoadHeader load={load} />                        {/* fast, blocks */}
  <Suspense fallback={<TableSkeleton rows={10} />}>
    <LoadHistory id={params.id} />                  {/* slow, streams */}
  </Suspense>
</Shell>
```

Boundaries go where the shape of the fallback is knowable. A boundary around the whole page is a spinner with extra steps.

### Client reads

When it is genuinely client-side — filters that change per keystroke, polling, realtime, offline:

- **TanStack Query** where you need caching, dedup, revalidation, retry and invalidation. `staleTime` set deliberately per query; the default of 0 refetches more than you want.
- **SWR** or a `use()` + Suspense hook for a handful of simple reads. Do not import a query library for three fetches.
- **Never `useEffect` + `setState`.** It waterfalls, races, double-fires in StrictMode, has no cache, and no error path. If you find yourself writing it, the framework has a better answer.

**Set `staleTime` per query on purpose.** A user's profile is stale after minutes; a live queue after seconds; a list of countries never. The default treats them the same, and that is where mystery refetch storms come from.

---

## 3. Mutating

### The shape

```ts
const mutation = useMutation({
  mutationFn: reassignLoad,

  onMutate: async (vars) => {                       // optimistic
    await qc.cancelQueries({ queryKey: ['loads'] }) // stop in-flight from clobbering
    const previous = qc.getQueryData(['loads'])
    qc.setQueryData(['loads'], apply(vars))
    return { previous }                              // rollback handle
  },

  onError: (err, vars, ctx) => {
    qc.setQueryData(['loads'], ctx.previous)        // roll back
    surfaceAtMutationSite(err)                      // NOT a toast that vanishes
  },

  onSettled: () => qc.invalidateQueries({ queryKey: ['loads'] }),  // reconcile with truth
})
```

**Optimistic update on the frequent mutations** is the largest single contributor to an app feeling built rather than remote (A70). Without it every action has a 200 to 600ms dead zone, and that dead zone is what people mean when they say an app feels cheap.

Apply it to: toggles, reorder, mark-as-read, star, quantity changes, inline edits, adding to a list. Do not apply it to: payments, anything with server-side validation the client cannot replicate, or anything whose failure the user must not miss.

**Rollback must be visible** — a silent revert makes the user think they misclicked. Say what failed, where it happened.

### Idempotency

A retried mutation must not double-apply. The disabled button is UX; an idempotency key is correctness (A45). Generate the key client-side, send it with the mutation, and have the server return the original result for a repeat.

### Invalidation

Name your query keys hierarchically (`['loads']`, `['loads', id]`, `['loads', id, 'history']`) so invalidating a prefix invalidates the subtree. The alternative — invalidating everything on every mutation — turns a fast app into a refetch storm, and is nearly invisible in development where the data is small.

---

## 4. Errors

Errors have four layers and each must be handled by a different mechanism. Collapsing them is how one bad request blanks a whole app.

| Layer | Handled by | Shows |
|---|---|---|
| **Network / transport** | The query client's retry | Nothing, until retries are exhausted |
| **Expected domain failure** (422, conflict, insufficient funds) | The calling component | An inline, specific, actionable message |
| **Unexpected server failure** (500) | The route's error boundary | The error state from `states.md`, with a bound retry |
| **Render exception** | The error boundary | The same, plus a report path |

Rules:

- **Do not retry non-idempotent mutations automatically.** Retry reads; offer retry on writes.
- **Retry with exponential backoff and a cap.** Three attempts, jittered. An un-capped retry loop is a denial of service you wrote yourself.
- **Never swallow.** An empty `catch` is a bug that will be found in production by a user.
- **Log with a correlation id** and show it in the error state. It is the difference between a solvable and an unsolvable support ticket.

---

## 5. The auth boundary

**Authorization is server-side, per mutation, every call** (A118). Hiding the button is a UI convenience and nothing more — the endpoint is reachable with `curl` and someone will reach it.

```ts
'use server'
export async function reassignLoad(input: unknown) {
  const session = await requireSession()                     // 401 if absent
  const data    = ReassignSchema.parse(input)                // 400 if malformed — never trust the client type
  await requireCanEdit(session.user, data.loadId)            // 403 if not permitted
  return db.load.update({ where: { id: data.loadId }, data })
}
```

Four lines, in that order, at the top of every mutation. Missing any one is a vulnerability, not a style issue.

- **Session server-side, resolved before first paint** (A96). A client-side auth check produces the logged-out flash, and a UI that renders before it knows who you are will render the wrong thing for someone.
- **Session in an `httpOnly` cookie**, never a JWT in `localStorage`.
- **Parse at the boundary** with a schema, and let only the parsed type travel downstream (A121). A TypeScript type on a request body is a comment, not a check.
- **Rate limit** the auth routes and anything expensive or enumerable.

---

## 6. Performance decisions made here

These are the build-time ones. `harden.md` and `vercel-react-best-practices` carry the rest.

- **Parallelize independent fetches.** The waterfall is first because it is the largest (`async-parallel`, `async-defer-await`).
- **Send less to the client.** A server component that passes an entire record to a client component that uses two fields serializes the whole thing over the wire (`server-serialization`, `server-dedup-props`).
- **Deduplicate per request** with `React.cache()`; cache across requests with an LRU where the data allows (`server-cache-react`, `server-cache-lru`).
- **No module-level mutable state on the server.** It is shared across requests and across users, and the bug it causes is a data leak that only appears under concurrency (`server-no-shared-module-state`).
- **Non-blocking work after the response** — analytics, audit writes, webhooks — with `after()` or its equivalent (`server-after-nonblocking`).
- **Direct imports, not barrels**, and `next/dynamic` for heavy client-only components (`bundle-barrel-imports`, `bundle-dynamic-imports`).
- **Paginate at the query, not in the component.** Fetching 10,000 rows to show 50 is invisible in development and fatal in production.

---

## 7. The tests that earn their place

Not a test suite. Four checks, each catching a class of failure that reaches users:

1. **One end-to-end run through the primary task** from `PRODUCT.md`. If one test exists, this is it.
2. **The auth boundary**: an unauthenticated and an unauthorized call to each mutation return 401 and 403.
3. **The schema parse**: malformed input at each boundary is rejected rather than propagated.
4. **The optimistic rollback**: a forced failure restores the previous state and surfaces the error.

Everything else is optional until something breaks twice.
