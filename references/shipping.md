# Shipping: the API contract, flags, releases and what you can see afterwards

Phase 6 and after. The skill's phases end at VERIFY, which is where an app is *correct*. This file is what stands between correct and *operable* — the layer where a working app either becomes a product someone can run, or becomes the thing that pages you at 3am with no information.

**Before the first real user arrives, run the `launch-check` skill** if it is installed. Its scanner
catches the launch-day embarrassments (lorem ipsum, default favicon, no social image, test keys,
`console.log`, localhost URLs, public source maps). Its checklist covers the real-card purchase,
password reset, uptime alerts, spend caps and kill switches, and its legal list covers the
per-visitor traps (Google Fonts, session replay, unsubscribe, renewal terms, DMCA, minimum age).

**Flag taxonomy and the API envelope adapted from `alirezarezvani/claude-skills` (`feature-flags-architect`, `api-design-reviewer`), corrected and bound to this skill's error model.**

---

## 1. The API contract

Even a single-team app has an API surface — route handlers, server actions, a mobile client later. The decisions below are cheap now and are a versioning problem once anything consumes them.

### Errors: one envelope, everywhere

```jsonc
{
  "error": {
    "code": "DRIVER_AT_HOURS_LIMIT",   // stable, machine-readable, NEVER reworded
    "message": "Dana Reyes is at their hours limit for today.",
    "details": [                        // field-level, for form binding
      { "field": "driverId", "code": "AT_LIMIT", "message": "At limit until 06:00 tomorrow." }
    ],
    "requestId": "req_8f21c4"           // the correlation id — see §4
  }
}
```

Three properties make this worth standardizing on day one:

- **`code` is stable and `message` is not.** The client branches on `code`; the human reads `message`. Reword the message freely, never the code. An app that branches on message text breaks on a copy edit.
- **`details[].field` binds straight to the form.** This is what turns a 422 into inline errors under the right inputs (A48) instead of a toast.
- **`requestId` is surfaced to the user** in the error state (`states.md`). It is the difference between a solvable and an unsolvable support ticket.

### Status codes, used precisely

| Code | Means | The app shows |
|---|---|---|
| `400` | Malformed syntax | A bug. Log it, show the generic path |
| `401` | Not authenticated | Re-auth in place, preserving the form (A123) |
| `403` | Authenticated, not permitted | The forbidden state, naming who can grant access (A74) |
| `404` | Does not exist | The not-found state, offering the parent list |
| `409` | Conflict: duplicate, or version mismatch | The conflict prompt (A187) |
| `422` | Valid syntax, failed the domain rule | Inline field errors from `details` |
| `429` | Rate limited | The wait, with `Retry-After` honoured |
| `5xx` | Yours | The error state with a bound retry and the `requestId` |

**409 versus 422 is the one people collapse**, and they drive different UI: 409 is "someone else changed this, here is theirs versus yours", 422 is "your input broke a rule, fix this field."

### Pagination: pick by stability, not by preference

| Shape | Use when | Breaks when |
|---|---|---|
| **Cursor** `{nextCursor, hasMore}` | The set changes while you page: feeds, activity, anything ordered by recency | You need "jump to page 7" |
| **Page** `{page, pageSize, totalPages}` | Stable, finite, addressable sets a user navigates deliberately | Rows are inserted mid-session — items repeat and vanish (A31) |
| **Offset** `{offset, limit, total}` | Internal tooling where `total` matters more than correctness | Same as page, plus deep offsets get slow |

`total` is expensive on a large table. Return it only where the UI shows it, and consider an approximate count over a `COUNT(*)` that scans.

### Conventions that cost nothing now

- Plural resource nouns from `PRODUCT.md`'s vocabulary (`/loads`, not `/getLoadList`).
- Verbs live in the HTTP method, not the path. The exception is a genuine action that is not CRUD (`/loads/:id/roll`) — do not contort that into a `PATCH`.
- **Version from the first external consumer**, not before. `/v1` in the path is the boring, greppable, cache-friendly choice; header versioning is cleaner in theory and harder in every proxy, CDN and curl session you will run.
- **Past instants:** ISO 8601, UTC on the wire — `2026-03-14T18:22:07Z`.
- **Future and recurring events:** local time plus the IANA zone id, RFC 9557 form — `2026-11-01T09:00:00-04:00[America/New_York]`. Resolve to an instant on read, never on write. Collapsing a future wall time to UTC destroys the user's intent: a 9am meeting booked before a DST change becomes an 8am meeting after it, and nothing in the system can recover the intended hour.
- Money as an integer in minor units plus a currency code. Never a float (A148).

---

## 2. Feature flags

**A flag is a lifecycle, not an `if`.**

```
design → ship dark → ramp → verify → remove → archive
```

A flag that skips removal is not a flag; it is a dead branch, an untested code path, and an unbounded blast radius that nobody remembers the meaning of.

### The four types, because they have different lifespans

| Type | Purpose | Lifespan | Cleanup trigger |
|---|---|---|---|
| **Release** | Hide unfinished work in production | days to weeks | 100% rollout reached |
| **Experiment** | A/B a variant | weeks | Test concluded, winner shipped |
| **Operational** | Kill switch, circuit breaker, load shed | months to years | The subsystem it guards is retired |
| **Permission** | Entitlement by plan or role | permanent | The plan or role is removed |

**Only Release and Experiment flags are debt.** Operational and Permission flags are long-lived by design, and putting them on a cleanup list trains people to ignore the list. Misclassifying is what produces both dead branches and deleted kill switches.

**Permission flags are not flags at all** — they are authorization, and they obey `data-layer.md` §5: enforced server-side on every call (A141). A plan gate implemented as a client-side flag is the hidden-button non-boundary again.

### Rules that keep flags from becoming the codebase

- **Default off, and the off path is the current behaviour.** A flag whose default is untested is a flag that will fail closed at the worst moment.
- **One flag, one decision, at one place.** A flag read in nine components is nine places to delete and eight to miss. Read it once, high, and pass the resolved value down.
- **Name it after what it enables and when it dies:** `release_paste_manifest_2026q1`. A flag called `newUI` is a flag nobody dares remove.
- **Every Release flag gets a removal ticket at creation**, not at rollout. The removal is part of shipping the feature, not a follow-up.
- **Flag combinations are untested by construction.** Three concurrent release flags is eight code paths and you have run two. Keep the count low, and never nest.
- **Ship dark before you ramp.** Deploy the code off, verify it does nothing, then ramp. A ramp that is also a deploy conflates two failure sources.

```bash
# Flag debt: release/experiment flags older than one release cycle
grep -rEn "flag\(['\"](release|experiment)_" src | sed -E "s/.*(release|experiment)_([a-z_0-9]+).*/\2/" | sort -u
```

---

## 3. Releasing

- **Migrations are backwards-compatible for one release.** Add the column, deploy code that writes both, backfill, deploy code that reads the new one, then drop. A migration that requires simultaneous deploy has a downtime window and a rollback that loses data.
- **Rollback is a plan, not a hope.** Know before deploying: can this revert cleanly, and what happens to rows written by the new version. If the answer is "we cannot", that is a flag, not a deploy.
- **Preview environments per pull request** with a seeded database. It is the only way review sees the states rather than the diff.
- **The build is the artifact.** The same build promotes through environments; environment differences live in configuration parsed at boot (`architecture.md` §7).

---

## 4. What you can see afterwards

An app with no observability is one where every bug report is "it didn't work" and every investigation starts from zero.

### The four things worth having on day one

1. **Error tracking with source maps and releases.** Unminified stacks, grouped by fingerprint, tagged with the release so a spike points at a deploy. Scrub PII on the way out — an error payload is the most common accidental data export there is.
2. **A correlation id per request**, generated at the edge, attached to every log line, returned in the error envelope, and rendered in the error state. This one thread is what makes a support ticket solvable.
3. **Structured logs.** JSON with a stable set of keys, not interpolated strings. `logger.info({ event: 'load.reassigned', loadId, actorId, requestId })` is queryable; `Reassigned load 4412 to Dana` is not.
4. **The four golden signals**, per route: latency (p50/p95/p99, never the mean), traffic, errors, saturation. A mean latency hides exactly the tail that users feel.

### What to alert on

**Alert on symptoms, not causes.** "Checkout error rate above 2% for 5 minutes" is actionable; "CPU above 80%" is a fact that is fine most of the time. Every alert that fires and needs no action trains the team to ignore the next one, and the one after that is the real one.

Every alert needs a runbook link and an owner. An alert with neither is a notification.

### The user-facing half

Observability is not only for you:

- **The `requestId` in the error state.**
- **A status indicator** when the app depends on something that degrades (A188).
- **Honest, specific errors** (`copy.md`) — the error the user reads is the first line of your own diagnostics, and a generic one throws away the report before it is made.

---

## 5. Analytics, if any

Instrument the **primary task from `PRODUCT.md`**, not everything. Three events beat three hundred:

- Did they reach the primary task?
- Did they complete it?
- Where did they stop?

Name events `object.verb` in the domain's own vocabulary (`load.reassigned`), the same words as the nav, the columns and the button labels (`copy.md` §2). Define them once, in one file, typed.

Load analytics **after hydration**, never in the critical path (`bundle-defer-third-party`). And do not ship a session-replay script into a product handling anything sensitive without deciding, in writing, what it records.
