# Harden: accessibility, performance, security, and the production-only paths

Phase 6. Everything here is a floor, not a polish item. An app that fails these is broken, not merely generic — and the failures are the same ones every generated app has, which is why they are also tells.

---

## 1. Accessibility

Not a compliance exercise. Most of this list is also the thing that makes the app usable by an expert with a keyboard, which is the same work.

### The gates

| Check | Threshold | How |
|---|---|---|
| Body text contrast | 4.5:1 | Compute, do not eyeball. Muted gray on tinted near-white is the failure that passes the eye |
| Large text (≥18px, or ≥14px bold) | 3:1 | Same |
| UI component and focus ring contrast | 3:1 against *both* adjacent surfaces | WCAG 1.4.11 |
| Touch targets | **24×24 CSS px** is WCAG 2.2 SC 2.5.8 at **AA**. 44×44 is SC 2.5.5 at **AAA** | Build to 44 (Apple HIG 44pt, Android 48dp) as the house standard, but do not cite it as the conformance floor. The spacing exception belongs to 2.5.8 and is a 24px-diameter circle construction that does not scale to 44 |
| Every interactive element reachable by keyboard | 100% | Tab through the whole app once |
| Focus visible on every focusable element | 100% | Including custom controls and inside dialogs |
| Every image | `alt`, or `alt=""` if decorative | An unlabelled meaningful image is invisible |
| Every form control | An associated `<label>` | `aria-label` only where a visible label genuinely cannot exist |
| Page has one `<h1>`, headings do not skip levels | Per route | |
| Colour is never the only channel | 100% | A111 |

### The keyboard pass

Do this once, manually, and it will find more than any automated tool:

1. Tab from the top of the app to the bottom. Focus is always visible, order matches the visual order, nothing is skipped, nothing is a trap.
2. Open every dialog with the keyboard. Focus enters, is trapped, `Escape` closes, and focus returns to the trigger.
3. Complete the primary task from `PRODUCT.md` without touching the mouse. If you cannot, that is the finding.
4. Delete a row. Focus lands somewhere sensible and the change is announced (A89).
5. Turn on a screen reader for five minutes on the primary surface. This is uncomfortable and it is the only way to find the surfaces that announce nothing. **Start in browse mode, not focus mode.** NVDA and JAWS auto-switch: browse mode is the page default, where single letters are quick-nav keys; focus mode is entered when focus lands in a text input, where keys reach your app. A command palette tested only after clicking into its input is tested only in focus mode, which is the half where everything already works. So: open the palette by keyboard from browse mode, confirm the shortcut is even reachable, confirm arrow keys announce the active option via `aria-activedescendant`, and confirm the result count is announced.

### Things automated tools cannot catch

- A `<div onClick>` with `role="button"` and `tabIndex` passes an axe scan and still fails on middle-click, open-in-new-tab and browser shortcuts (A90).
- A focus ring that has contrast against the button but not against the page behind it passes on one surface and vanishes on another.
- Reading order that matches the DOM but not the visual layout, after a CSS `order` or `grid-area` reshuffle.
- Live-region announcements that fire on every keystroke and make a search box unusable with a screen reader.

### Motion

Every animation has a `prefers-reduced-motion` path. Handle it in the token layer (`tokens.md` §2) so it is app-wide by construction, then check the specific ones that are not duration-based: parallax, autoplay, infinite loops, and anything driven by scroll position.

---

## 2. Performance

### The budget

Set it, then check it. A budget nobody checks is a wish.

| Metric | Target | Notes |
|---|---|---|
| LCP | < 2.5s on a mid-tier phone, throttled | Test throttled. Localhost on a laptop tells you nothing |
| INP | < 200ms | The one that catches heavy re-renders |
| CLS | < 0.1 | Almost entirely caused by unreserved async space (A62) |
| Initial JS, first route | < 200KB gzipped | An app-shell route; content routes should be far less |
| TTFB | < 800ms | Waterfalls show up here first |

```bash
npx -y lighthouse http://localhost:3000 --preset=desktop --view
npx -y lighthouse http://localhost:3000 --form-factor=mobile --throttling.cpuSlowdownMultiplier=4
```



**LCP is four numbers, and the split names the bug.** TTFB (~40% healthy), resource load delay
(<10%), resource load duration (~40%), element render delay (<10%). DevTools → Performance →
Insights → LCP breakdown, per route. **Behind auth the LCP element is almost never an image** — it
is a heading, a first table cell, a metric tile — so both resource subparts go to zero and LCP is
TTFB plus render delay. Three causes, in the order they appear: primary content fetched client-side
after hydration (A117); a session check that blocks the document, making your auth provider's
latency your TTFB on every route; and a skeleton where content should be, which is not a contentful
paint, so the clock keeps running. Fix the fetch, not the placeholder.

**INP is three subparts and covers only clicks, taps and keypresses** — not scroll, not hover. Input
delay (main thread busy), processing duration (your handlers), presentation delay (the next frame).
One interaction is discarded per 50, then p75 across page views: a single 900ms hiccup in a long
session is thrown away, but a filter input costing 300ms per keystroke is not an outlier, it *is*
the distribution. **Profile the two or three most-repeated interactions, not the ones you find
interesting.** The fix that generalizes is to stop holding the main thread across a paint —
`scheduler.yield()` where available, `setTimeout(0)` as the fallback.

### The order to fix in### The order to fix in

Fixing in the wrong order wastes the day on micro-optimizations while a waterfall costs a second.

1. **Waterfalls.** Sequential awaits, per-item fetches inside a loop, a client fetch that could have been server-side. Largest wins, every time.
2. **Bundle.** Barrel imports pulling a whole icon or component library, a heavy editor or chart library in the initial chunk, an analytics script in the critical path.
3. **Server work.** Unindexed queries, N+1s, no per-request dedup, no cache where the data allows one.
4. **Re-renders.** A context that re-renders the tree on every keystroke; state held too high; expensive work not memoized; a component defined inside another component.
5. **Everything else.** Micro-optimizations matter last and only in a measured hot path.

`vercel-react-best-practices` carries the rule-level detail: `async-*` and `bundle-*` for 1 and 2, `server-*` for 3, `rerender-*` for 4.



### There is no field data for an app behind a login

CrUX collects only from publicly discoverable pages, and every authenticated route fails that test.
PageSpeed Insights will show "no field data" for every screen that matters, forever, and the usual
advice — when lab and field disagree, trust the field — has no field to trust.

The only real measurement is the one you write. Twenty lines, phase 6, or every performance claim in
the build report rests on one throttled localhost run.

```ts
import { onCLS, onINP, onLCP, onTTFB } from 'web-vitals/attribution'

const queue = []
const record = (m) => queue.push({
  name: m.name, value: Math.round(m.value), rating: m.rating,
  navigationType: m.navigationType,
  route: routePattern(),                                  // "/orders/[id]" — never the raw URL
  target: m.attribution?.interactionTarget ?? m.attribution?.element,
})
onLCP(record, { reportSoftNavs: true })
onINP(record, { reportSoftNavs: true })
onCLS(record, { reportSoftNavs: true })
onTTFB(record)

addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden' && queue.length)
    navigator.sendBeacon('/api/vitals', JSON.stringify(queue.splice(0)))
})
```

1. Flush on `visibilitychange` → hidden, never `unload` — it does not fire reliably on mobile and it
   disqualifies the page from bfcache.
2. **Send the route pattern, not `location.href`.** An authenticated URL carries record ids, tenant
   ids, sometimes an email in a query param. Beaconing it to a vendor exfiltrates customer data —
   A119 wearing a different hat.
3. Aggregate p75 per route, never an app-wide mean. A mean hides the one screen that is broken.

### The measurements that lie

- **Localhost.** No latency, no CPU throttle, warm cache, seeded-small data.
- **A logged-out page** when the app is behind auth.
- **A seeded database.** Test with a realistic row count. Most performance bugs are invisible below a few thousand rows and fatal above.
- **A single request.** Concurrency reveals shared state, connection limits and lock contention.

---

## 3. Security

The minimum for an app with auth and a database. Where the app takes payments, handles uploads, or holds personal data, run `fortify`.

### Non-negotiable

- **Authorization on every mutation, server-side** (A118, `data-layer.md` §5). The most common real vulnerability in generated apps: the UI hides the button, the endpoint is open.
- **Schema-parse every boundary** — request bodies, query params, webhook payloads, URL segments (A121). A TypeScript type is not a runtime check.
- **Parameterized queries only.** Every ORM does this; string concatenation into SQL is the one thing that undoes it.
- **No secrets in the client bundle** (A119). Grep the built output before shipping — the gate is in `verify.md` and it catches real keys.
- **Session cookies `httpOnly`, `secure`, `sameSite=lax` or stricter.** No JWT in `localStorage`.
- **Rate limit** login, signup, password reset, anything sending email, anything expensive, and anything enumerable.
- **Verify webhooks** by signature, and make handlers idempotent.
- **Escape by default.** React does; `dangerouslySetInnerHTML` does not. Sanitize any HTML you render, server-side, with a real sanitizer.

### Worth the hour

- **Security headers.** CSP, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Strict-Transport-Security`, `Permissions-Policy`. A CSP is the fiddliest and the most valuable.
- **Uploads:** validate type by content and not by extension, cap size, store outside the web root or in object storage, serve from a separate origin, and never execute.
- **IDOR check:** for each resource route, request another tenant's id as an authenticated user of the first tenant. This finds real bugs in minutes.
- **Dependency audit:** `npm audit --omit=dev`, and check for a lockfile committed.
- **Errors leak.** Stack traces, SQL text and internal hostnames must not reach the client in production.

### The three that get missed

1. **The unauthenticated server action.** Easy to write, invisible in the UI, and reachable by anyone.
2. **Mass assignment.** Spreading a parsed body straight into an update lets a user set `role: 'admin'`. Pick fields explicitly, or make the schema strict and exclude privileged fields.
3. **Tenant leakage in a shared query.** A `where` clause missing the tenant id returns everyone's rows and looks perfectly correct in a single-tenant dev database.

---

## 4. Production-only paths

Things that exist only outside development, and are therefore never seen before they are seen by a user.

- **Cold start and slow network.** Throttle to Fast 3G and reload. Every skeleton, timeout and retry path fires for the first time.
- **Real data volume.** Seed to a realistic row count and open every list. Pagination, virtualization and query performance all reveal themselves.
- **Long strings.** A 200-character name in a table cell, a 40-character word in a button. Every layout has one place it breaks (A33, A39).
- **Empty everything, twice, because they are different tests.** (1) Delete all the data on an established account and walk every route — this exercises *cleared*, and any route showing first-run copy here is a bug. (2) Sign up as a brand-new account in a private window and walk every route without creating anything — this is the only way to reach real first-run, and it is the path that decides whether the product is kept. Deleting rows never produces first run: the account still has a workspace, a name, settings and a verified email (A63, A64).
- **Timezones.** A user in UTC+13 and a server in UTC. Store UTC, render in the user's zone, and never do date arithmetic on strings.
- **Concurrency.** Two tabs editing the same record. Decide: last-write-wins, optimistic locking, or a conflict prompt. Choosing nothing is choosing silent data loss.
- **Refresh mid-flow.** Reload during a multi-step form, during an upload, during a payment.
- **The back button, everywhere** (A94).
- **Second browser, second OS.** Safari in particular: date inputs, `<dialog>` behaviour, flex gaps, scroll behaviour and the safe-area insets.
- **Print,** if anyone will print. A print stylesheet is an hour and it is a genuine competence moment in ops and finance tools.

---

## 5. Before leaving phase 6

- [ ] Contrast computed, not judged, on body, muted, placeholder and focus ring
- [ ] Full keyboard pass done, primary task completable without a mouse
- [ ] Screen reader run on the primary surface
- [ ] Lighthouse run throttled on mobile, budget met or the miss recorded
- [ ] Every mutation re-checks authn and authz on the server
- [ ] Every boundary schema-parses its input
- [ ] Client bundle grepped for secrets
- [ ] Rate limits on auth and expensive routes
- [ ] App walked with zero data, and with realistic volume
- [ ] Tested in a second browser
- [ ] Errors in production mode leak no stack traces
