# Offline: what to make work without a network

Phase 4 decision, verified in phase 6. Offline is a scope you choose, not a feature you add. `states.md` requires the offline state exist; this file decides what it does. A69 is the tell; this is the build.

## 1. Pick a tier, write it in `DESIGN.md`, build only that tier

One question about the primary task in `PRODUCT.md`: **does the person doing it lose the network while doing it?** Not "might a user ever be offline" — everyone is occasionally offline, and it does not follow that the app needs an outbox.

| Tier | The app does | Build when | Cost |
|---|---|---|---|
| **0 · Honest** | Detects loss, says so, blocks writes with a stated reason, retries reads on return | The default. Desk-bound, internal, admin | An afternoon |
| **1 · Readable** | Tier 0, plus the last-viewed data stays on screen and stays navigable | Field lookup: a price list, a routing sheet, a spec, a seating chart | A day |
| **2 · Queued writes** | Tier 1, plus a durable outbox for one or two write types, with a conflict path | Inspections, deliveries, counts, meter readings, point of sale | A week, then permanent — every new write type joins the queue and brings a new conflict case |
| **3 · Local-first** | The client owns a replica; the server reconciles | Only when the primary task is minutes to hours of continuous editing with no network | A different product |

**Tier 3 is a different product, not a hardening pass.** It changes the data model (every record needs a stable client-generated id, a version and a merge rule), the API (patches, not PUTs) and the test surface. Decide it in phase 0 and adopt a sync engine. Never drift into it.

### Almost never worth making offline

- **Anything a second person must see immediately** — an approval, an assignment, a message. Queueing produces a user who believes it is done and a colleague who never saw it.
- **Anything priced, taxed or rate-limited by the server.** A number that changes on sync is worse than no number.
- **Auth.** Cache the session's validity window, never the authorization decision.
- **Search over data you did not sync.** Returning 40 of 12,000 rows without saying so is a wrong answer, not a degraded one.
- **Admin and billing.** Nobody configures a plan from a basement.

### Worth it in almost every field app

The last screen they were on, the reference data that changes weekly, and the one form they fill twenty times a day. That is usually the entire offline scope: three cache entries and one queue.

## 2. Connectivity: `navigator.onLine` is not a connectivity check

It answers "does this machine have an interface that looks up", not "can I reach the server". MDN calls the property **inherently unreliable** and says not to disable features based on it, only to hint. Captive portals, hotel wifi, VPNs, plane LANs and VM adapters all report `true`; OS-level connectivity heuristics behind a corporate firewall report `false` on a working machine. TanStack Query's `onlineManager` stopped consulting it for exactly this reason and listens only to the `online`/`offline` events.

**The reliable signal is a request that succeeded or failed.** Model three states, not two:

```ts
type Connectivity = 'online' | 'unreachable' | 'offline'
```

- `offline` — the browser fired `offline`. High-precision negative: when it says offline, it is. Use it to skip work, never to permit it.
- `unreachable` — a real request to your own origin failed or timed out. The state that matters, and the only one `navigator.onLine` cannot produce.
- `online` — a request to your own origin succeeded recently.

```ts
// Same origin, tiny, uncached, bounded. /api/ping returns 204 and touches no database.
async function reachable(): Promise<boolean> {
  try {
    const res = await fetch('/api/ping', {
      method: 'HEAD',
      cache: 'no-store',                    // or the HTTP cache and your own
      signal: AbortSignal.timeout(3000),    // service worker answer it forever
    })
    return res.ok
  } catch {
    return false
  }
}
```

- **Probe your own origin.** A probe against a third party tests the third party, and it is a cross-origin request the user did not ask for.
- **Bound it at ~3s.** The failure this exists to catch is lie-fi: a socket that connects and never answers. An unbounded fetch never reports it and the user sits under a spinner.
- **Do not poll on a timer.** Probe on the `online` event, on the first failure of a real request, and on `visibilitychange` back to visible. A 5-second heartbeat costs battery and tells you nothing a failed request would not have.
- **Every real request updates the state.** A successful mutation is a better online signal than any probe. Wire the query client's success and error paths into the same store.
- **Asymmetric hysteresis.** Two consecutive failures before showing the marker; back to online on the first success. Slow to alarm, fast to recover — a banner that blinks on a lossy connection is worse than none.

**The marker is one persistent line in the shell and it states the consequence for writes.** Not a toast. "Offline. Changes are saved on this device and sent when you reconnect." or "Offline. You can read, but not save." Never "You are offline." with no consequence attached.

## 3. The service worker: three request classes, one update path

A service worker is a proxy that outlives your deploy. Every mistake in it is sticky — it ships to a user's disk and the only thing that can replace it is itself. Write it deliberately or do not write one.

Do not hand-roll the caching layer: `@serwist/next` for Next.js (`next-pwa` is unmaintained), `vite-plugin-pwa` for Vite, Workbox otherwise. What you own is the routing table.

| Request class | Strategy | Why |
|---|---|---|
| Hash-named build assets (`/_next/static/*`, `assets/*.[hash].js`) | **CacheFirst**, precached at install | The URL changes when the content changes; revalidating is pure latency |
| Navigations and HTML | **NetworkFirst**, `networkTimeoutSeconds: 3`, offline fallback page | HTML names the asset hashes |
| GET reads you deliberately made offline-readable | **StaleWhileRevalidate** | Instant, then correct |
| Anything authenticated, and every non-GET | **NetworkOnly**, explicitly excluded | A cached authorized response is how the second user on a shared tablet reads the first one's data |
| Everything else | **No handler at all** | A fetch handler that only calls `fetch(event.request)` is a measurable latency regression, not a no-op |

**Never cache HTML cache-first.** It is the most damaging service worker bug because it is self-perpetuating: stale HTML references stale asset hashes, which are also cached, so the app keeps working and the user is pinned to a three-month-old build with no symptom that reaches your logs. Same trap by another route: caching the service worker script itself, a deadlock only the old worker can break.

**Version skew is the other half.** A page from build A that lazy-loads a chunk after build B deploys gets a 404 and a `ChunkLoadError`. Both mitigations are required: keep the previous build's assets on the origin for at least one deploy cycle, and catch dynamic-import failures at the route boundary with a reload prompt instead of an error screen.

### The update path is a UI decision

The waiting worker exists so that one version runs at a time. `self.skipWaiting()` in `install` discards that guarantee — Chrome's lifecycle guidance warns the new worker then likely controls pages loaded with the old version.

```ts
// In the page, not in the worker.
reg.addEventListener('updatefound', () => {
  const sw = reg.installing
  sw?.addEventListener('statechange', () => {
    if (sw.state === 'installed' && navigator.serviceWorker.controller) {
      showUpdateBar()   // "A new version is ready.  [Reload]"
    }
  })
})
// The button posts SKIP_WAITING to the worker, then reloads once on controllerchange.
```

One reload, chosen by the user, at a moment they are not mid-form. Auto-reloading on `controllerchange` throws away unsaved input.

### Ship the kill switch with the first worker

```js
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys()
    await Promise.all(keys.map((k) => caches.delete(k)))
    await self.registration.unregister()
    const clients = await self.clients.matchAll({ type: 'window' })
    clients.forEach((c) => c.navigate(c.url))
  })())
})
```

Without it, a bad worker is permanent for every user who already has it, and no deploy of your real application can reach them.

## 4. The outbox: one IndexedDB store, six rules

Tier 2 only. A queue of pending writes durable across a tab close, a crash and a reboot — `localStorage` (~10 MiB, synchronous, strings) is not durable enough and the query cache is not durable at all. Use `idb` (~1KB promise wrapper). Do not install an ORM for one object store.

```ts
type Outboxed = {
  id: string           // crypto.randomUUID(), generated ONCE at enqueue
  op: 'inspection.submit' | 'load.reassign'
  payload: unknown     // schema-validated before it entered the queue
  entityId: string
  baseVersion: string  // the ETag the user was editing against
  createdAt: number
  attempts: number
  lastError?: string   // shown in the UI, never swallowed
}
```

1. **The idempotency key is generated at enqueue, persisted, and reused on every replay.** `data-layer.md` says generate it client-side, which is right; the missing half is that for a queue it is generated at *enqueue* time, not send time. Generating at send gives each retry a new key and turns one submitted inspection into four.
2. **Never `await` a non-IndexedDB promise inside a transaction.** A transaction auto-commits when no request is outstanding between event-loop tasks; the request after the await throws `TransactionInactiveError`. Read the item in one transaction, `fetch` outside any transaction, write the result in a new one. This is invisible in tests where the fetch resolves synchronously from a mock.
3. **Drain single-file and stop at the first failure.** Writes against the same entity are not commutative; a parallel drain reorders them.
4. **Validate the payload before it enters the queue.** A row the server can never accept retries until someone deletes it by hand. Parse with the same schema the server uses.
5. **A failed drain backs off; it never silently drops.** After 5 attempts, or on any 4xx that is not 408 or 429, move the item to needs-attention and surface it. A queue that discards is a queue that loses work.
6. **Enqueue and optimistic update are one atomic step, and the queue is visible.** The row appears marked pending from the same write that queued it. A count in the shell, and a screen listing what is pending with its age and last error — an invisible queue is indistinguishable from lost data, which is the accusation you are trying to avoid. The pending marker needs a shape, not opacity (A111), and clears on server confirmation, not on send (`states.md`: rollback must be visible, and here it may arrive an hour later on another screen).

## 5. Background Sync: build the fallback first, the API second

`registration.sync.register('outbox')` fires a `sync` event in the service worker when connectivity returns, including with the tab closed. It is **Chromium-only** — Firefox and Safari have shipped nothing, on any version, on any platform. That is effectively all of iOS. An app whose sync path is built around `sync` ships an iPhone where no queued write ever leaves the device.

**So the drain must run without it.** One drain function, four triggers, with Background Sync as a best-effort fifth:

1. App start.
2. The `online` window event.
3. `visibilitychange` back to visible.
4. Immediately after any successful request to your origin.
5. `sync`, where it exists.

Workbox's `Queue` does exactly this — without the API it retries whenever the service worker starts up.

Facts that change the design:

- **The browser owns the retry schedule** and caps the event's execution time. You cannot poll from a `sync` handler.
- **`event.lastChance` is true on the final attempt.** After it, rejection removes the registration permanently. IndexedDB is the storage; the sync registration is only a trigger.
- **A sync event can fire with no page open** — no React state, no auth context in memory, only cookies. If your session is a bearer token held in memory, background sync cannot authenticate. Design for `httpOnly` cookie auth, or accept that the drain runs only while a page is open.
- **Set `maxRetentionTime` explicitly.** For operational data, hours, not days: a write that replays 36 hours later into a shift that ended is worse than a dropped one.

**Periodic Background Sync is not available to you.** `periodicsync` requires Chromium, the app installed and launched as a separate application, the `periodic-background-sync` permission, and a site engagement score you cannot influence; `minInterval` is a floor the browser may ignore. Acceptable as a freshness optimization for an installed app. Never as the mechanism that delivers a user's work to the server.

## 6. Reconnect: the conflict is a product decision, not a merge algorithm

Every queued write was composed against a version of the record that may no longer exist. A187 says pick a policy deliberately; this is how each is built and what it costs.

**Carry the version with HTTP's own mechanism, not a field you invent.** The server returns `ETag` on read, the client sends `If-Match` on write, the server returns **412 Precondition Failed** when it no longer matches (RFC 9110 §13, §15.5.13). This gets correct proxy and cache semantics for free, which a `version` integer in the JSON body does not.

**409 and 412 drive different screens.** 409 is a domain conflict — this load is already assigned, this email is taken — and the user resolves it by choosing something else. 412 is a stale write — you edited version 7, the server holds 9 — and the user resolves it by choosing whose version wins. One message cannot fit both. (`shipping.md`'s status table has no 412 row; add one.)

| Policy | Build | Correct for | Cost |
|---|---|---|---|
| **Last-write-wins, stated** | No `If-Match`. Server stamps `updatedAt` and `updatedBy` | Single-owner records: my draft, my settings, my route for today | Free, and silent data loss the moment the assumption breaks |
| **Reject and ask** | `If-Match`, 412, a diff screen | Records two people touch: an assignment, a price | One screen, reused across entity types |
| **Field-level merge** | Send changed fields as a patch; the server applies non-overlapping fields and 412s only on the same field | Long forms filled by different roles | A patch API and a per-field dirty map |
| **CRDT** | Automerge or Yjs; the server stops being the arbiter | Continuous collaborative text or canvas | A different data model. Tier 3 only |

**Reject-and-ask is the one to build,** and it is one component:

```
┌──────────────────────────────────────────────────────────┐
│  This inspection changed while you were offline.         │
│                                                          │
│  Sam Ortiz saved a version at 14:22. You saved yours     │
│  at 13:51, offline.                                      │
│                                                          │
│  Defects     Theirs: 3          Yours: 4      ← differs  │
│  Notes       Theirs: (empty)    Yours: "brake wear"      │
│                                                          │
│  [ Keep mine ]  [ Keep theirs ]  [ Merge field by field ]│
└──────────────────────────────────────────────────────────┘
```

- **Show the diff, not the two records.** A screen listing every field is a screen nobody reads.
- **Name the other person and the time.** "Modified by another user" is the version that generates a support ticket.
- **Never auto-resolve in the local copy's favour either.** Silently keeping the offline version discards a colleague's work with no record — the same failure as last-write-wins, with more confidence.

**Write the fixture:** a queued write with `baseVersion` 7 drained against a server holding version 9. Conflicts are rare and expensive to reproduce by hand, and that one test is the only thing standing between you and a resolution path that has never executed.
