# The state contract

An app is a state machine per surface. A generated app implements one path through it. This file is the contract: what states exist, what each must contain, and how to build them so they cannot be skipped.

**The rule that makes this stick: write the states before the happy path.** Written last, they get whatever attention remains. Written first, the success branch has to fit a shape that already accounts for them — and a component whose API requires a state cannot ship without one.

---

## Part 1: the eight component states

Every interactive primitive implements all eight. Not "the ones that apply" — deciding a state does not apply is itself one of the eight decisions, and it gets written down.

| State | Trigger | Must have |
|---|---|---|
| **default** | Resting | Two of {border, fill, hover-or-focus delta}. Never zero — an element with no signifiers reads as text |
| **hover** | Pointer over | A delta a pointer user can see. Never the *only* channel for anything |
| **focus-visible** | Keyboard or programmatic focus | A two-tone ring in the app's accent, 3:1 against the *adjacent* surface. Never `outline: none` alone |
| **active** | Pressed | Immediate, under 100ms, usually `transform: scale(0.97)` or a fill shift. This is the whole feeling of responsiveness |
| **disabled** | Precondition unmet | The reason, reachable by hover *and* focus — `aria-describedby`, not `title`. `aria-disabled` over the native attribute when the control must explain itself |
| **loading** | Async in flight | Layout preserved — same width, same height. Label stays readable or is replaced by an equal-width indicator. Not clickable twice |
| **error** | Operation failed | What failed, in the component or adjacent to it. Not routed to a toast that vanishes |
| **success** | Operation succeeded | The changed state itself. A transient confirmation only if the change is not visible |

### The three that get skipped

**Disabled without a reason** (A68) is the most common. A control that is dead and silent reads as broken. Two options, both acceptable:

- Keep it disabled, but attach the reason with `aria-describedby` pointing at real text — not `title`, which never fires on keyboard focus. Use `aria-disabled="true"` rather than the native `disabled` attribute, since a natively disabled element cannot be focused and therefore cannot explain itself. A native `<button>` with `aria-disabled` is already focusable, so it needs no `tabIndex`; and because `aria-disabled` is advisory only, the click handler must guard on it. See `primitives.md` §1.
- Leave it enabled and explain on click. Better when the precondition is non-obvious — the user learns why instead of guessing.

**Loading that reflows.** A button that swaps `Save changes` for a spinner shrinks, and everything after it jumps. Reserve the width: hide the label with `opacity: 0` under an absolutely positioned indicator, or set an explicit `min-width` measured from the longest label. Not `visibility: hidden` — that removes the label from the accessible name computation, so the button announces as a bare "button" for the whole request.

**Active.** Skipping it is why generated UIs feel dead under a finger. It is one line and it is the largest perceived-latency win available.

### Focus, specifically

```css
:focus-visible {
  outline: 2px solid var(--focus);
  outline-offset: 2px;
  box-shadow: 0 0 0 4px var(--bg);   /* the second tone — see below */
}
```

`--focus` is a token from `DESIGN.md`, in the app's own accent, not the browser's blue.

**Use a two-tone ring.** A single colour cannot be 3:1 against two arbitrary surfaces by
construction, and the ring lands on a different surface on every component — a dark button, a light
card, a tinted row. The inner halo in the page background guarantees separation regardless of what
sits behind it, which is the whole reason the two-tone pattern exists. With `outline-offset` the
ring sits outside the element, so the contrast that matters is against the surface *adjacent* to it,
not the element's own fill.

**Focus can be visible and still obscured.** A sticky header covering the focused row satisfies
"focus is visible" in code and fails it in use, which WCAG 2.2 added a criterion for. Add
`scroll-margin-block-start` equal to the sticky header's height on anything focusable inside a
scroll container.

Never remove focus on the assumption that pointer users find it ugly. `:focus-visible` already hides it from them.

---

## Part 2: the ten screen states

Every surface that loads data implements every one of these that can occur. Enumerate them explicitly at the start of the surface — as a literal list in a comment or a discriminated union — so the ones that cannot occur are *decided* rather than forgotten.

**Carry the payload each branch needs.** A union of bare tags forces every branch to reach for
values from the enclosing scope, which is how a branch ends up rendering another branch's data.

```ts
type SurfaceState<T> =
  | { kind: 'loading' }                                              // first load, nothing yet
  | { kind: 'empty-first-run' }                                      // no data has ever existed
  | { kind: 'empty-cleared' }                                        // data existed; user emptied it
  | { kind: 'empty-filtered'; filters: Filters; totalUnfiltered: number }
  | { kind: 'partial'; items: T[]; pending: number }                 // some loaded, more coming
  | { kind: 'ready'; items: T[] }                                    // the happy path
  | { kind: 'stale'; items: T[]; lastUpdated: string; retry: () => void }
  | { kind: 'error'; error: AppError; retry: () => void }            // load failed, nothing to show
  | { kind: 'forbidden'; requiredRole: string; contact?: string }    // authed, not authorized
  | { kind: 'not-found'; parentHref: string }                        // does not exist
  | { kind: 'offline'; queuedWrites: number }                        // no connection
```

### loading

Skeleton matching the shape of what arrives, at the real dimensions. Not a centered spinner (A61), not a layout that shifts when data lands (A62).

Rules that make a skeleton help rather than annoy:

- **Match the real geometry.** Same row height, same column widths, same number of rows as a typical page. A skeleton of the wrong shape causes the layout shift it was meant to prevent.
- **Do not skeleton what you already know.** Headers, filters and nav are already rendered; only the unknown region gets a skeleton.
- **Under about 200ms, show nothing.** A skeleton that flashes is worse than a brief blank. Delay the skeleton's appearance rather than the content's.
- **Over about 10 seconds, a skeleton is a lie.** Switch to real progress or an explanation.
- **Respect `prefers-reduced-motion`** — a still block, no shimmer sweep.

### empty-first-run vs empty-cleared vs empty-filtered

Three different problems, three components. Sharing one is proof the other two were never seen (A64).

Discriminate on two facts: whether any record has *ever* existed (a separate unfiltered existence query, cached per session) and whether a filter is active. **`empty-cleared`** is reachable on any surface with a delete, an archive or a completion, and without it a year-old account gets the first-run screen explaining what the product is for.

**First run** — the user has never had data. This is the most valuable screen in the app and it is usually the most neglected. It must carry: what this surface is for, in the domain's own words; the one action that creates the first item, as a real button; and, where it helps, what a populated version looks like — a sample, an illustration of the real thing, or an import path.

**Filtered to zero** — data exists, the current query excludes it. It must carry: the fact that filters are active, which filters, the count without them, and a one-click clear. Never say "No results" and stop — the user cannot tell whether the data is missing or their query is wrong.

```
┌ empty-first-run ─────────────────┐   ┌ empty-filtered ──────────────────┐
│  No loads scheduled yet.         │   │  No loads match these filters.   │
│  Loads appear here once dispatch │   │  Status: Delivered · Lane: I-80  │
│  assigns a driver to a lane.     │   │  1,284 loads without filters.    │
│                                  │   │                                  │
│  [ Schedule a load ]             │   │  [ Clear filters ]               │
│  or paste a manifest             │   │                                  │
└──────────────────────────────────┘   └──────────────────────────────────┘
```

### partial

Some data has arrived, more is coming — a streamed list, an infinite scroll, a slow secondary panel. Show what you have, indicate what is pending in place, and never block rendered content on unrendered content. Suspense boundaries at the seams so the shell and the fast data are not held hostage by the slow query.

### ready

The happy path. It is one of ten, not the whole surface.

### stale

Cached data on screen, background refresh failed. Show the data — it is better than nothing — with a quiet marker and the last-updated time, plus a manual retry. Silent staleness (A73) is how people act on wrong numbers, and it is invisible until it costs someone something.

### error

Must contain four things: **what failed** (the operation, named), **what it means** for the user, **what to do** (a retry bound to the failed operation, not a page reload), and **the technical detail available but not shouted** — collapsed, with a correlation id if you have one.

What it must not contain: the raw exception as the headline, or `Something went wrong. Please try again.` (A65, A104). Both say *nobody anticipated this*, which is exactly true and exactly what you are trying not to communicate.

Distinguish the recoverable from the terminal. A timeout gets a retry. A 422 gets a fix-your-input path. A 500 gets a report path. One error component with a `variant` is enough; one error component with one behaviour is not.

### forbidden vs not-found

Different screens (A74). `403` says you are signed in but this is not yours, and names who can grant access. `404` says it does not exist, and offers the parent list. Collapsing them confuses users and leaks existence for the resources you meant to hide.

### offline

Detect it, say so, and be explicit about writes: either queue them and reconcile on reconnect, or block them and say why. The failure to avoid is a write that silently vanishes.

**`navigator.onLine === false` is reliable; `true` is not.** It reports that a network interface
exists, not that anything is reachable — captive portals, dead VPNs and a downed API all report
`true`. Treat `false` as offline immediately, and treat `true` as a hypothesis your next failed
request disproves.

### session-expired

The eleventh state, and the one that loses work. It is **not** `forbidden`: the user was permitted a
moment ago and their credentials merely aged out. Re-authenticate in place, keep the form state, and
return them to the URL they were on (A123, A124). A surface that routes expiry to the login page
throws away whatever they were typing.

---

## Part 3: making states unskippable

Three techniques, in increasing order of enforcement. Pick one and use it consistently.

**1. The discriminated union.** Model the surface state as a union and switch on it exhaustively. In TypeScript, a `switch` with a `never`-typed default makes an unhandled state a compile error. This is the cheapest enforcement there is:

```ts
function assertNever(x: never): never {
  throw new Error(`Unhandled state: ${JSON.stringify(x)}`)
}

switch (state.kind) {
  case 'loading':         return <Skeleton rows={10} shape="table" />
  case 'empty-first-run': return <FirstRun />
  case 'empty-cleared':   return <AllClear />
  case 'empty-filtered':  return <NoMatches filters={state.filters} total={state.totalUnfiltered} />
  case 'partial':         return <Rows items={state.items} pending={state.pending} />
  case 'ready':           return <Rows items={state.items} />
  case 'stale':           return <Rows items={state.items} staleSince={state.lastUpdated} onRetry={state.retry} />
  case 'error':           return <LoadError error={state.error} retry={state.retry} />
  case 'forbidden':       return <Forbidden requiredRole={state.requiredRole} contact={state.contact} />
  case 'not-found':       return <NotFound parentHref={state.parentHref} />
  case 'offline':         return <Offline queued={state.queuedWrites} />
  default:                return assertNever(state)
}
```

Add a state to the union and every surface stops compiling until it is handled. That is the property you want.

**2. Required props on the primitive.** A `<DataTable>` whose `empty`, `error` and `loading` props are required cannot be rendered without them. Callers cannot forget what the type system demands.

**3. The states route.** One page rendering every primitive in every state and every surface state, kept in the repo. It costs one route and it is the fastest way to see, in five seconds, that the disabled style is missing or the error variant regressed. It also gives reviewers something to look at that is not the happy path.

---

## Part 4: transitions between states

The states matter; so do the moves between them.

- **Never jump backwards to loading.** A refetch on already-rendered data shows a subtle in-place indicator, not a skeleton over the content. Replacing content the user is reading with a skeleton is the most disorienting transition in a UI.
- **Optimistic first, reconcile second.** A mutation moves the UI immediately, then confirms or rolls back. See `data-layer.md`. Without it every action has a dead zone (A70) and the app feels remote.
- **Rollback must be visible.** If an optimistic update fails, the reversal is explained where it happened. A silent revert makes the user think they misclicked.
- **Preserve scroll and focus across state changes.** After a delete, focus moves to the next row and the change is announced in a live region (A89). After a filter change, scroll returns to the top of the list, not to the middle of nowhere.
- **Announce async changes to assistive tech.** `aria-live="polite"` for results counts and success; `aria-live="assertive"` sparingly, for errors that block. A visual-only state change is invisible to a screen reader user. **The live region must already be in the DOM before its content changes** — mount one persistent, empty region in the app shell and write into it. A region rendered in the same tick as its first message announces nothing, which is why so many implementations look wired and are silent.

---

## Part 5: the per-surface checklist

Before a surface leaves phase 4:

- [ ] Every state in the union that can occur is handled, and the ones that cannot are decided rather than omitted
- [ ] First-run, cleared and filtered-empty are three components with three sets of copy, and the surface can actually reach each
- [ ] The error state names the operation, offers a bound retry, and hides the raw detail
- [ ] Loading preserves layout; measured, not assumed
- [ ] Every primitive on the surface has all eight states
- [ ] Focus is visible, in the app's accent, on every interactive element
- [ ] Focus survives deletion, route change and dialog close
- [ ] The frequent mutations are optimistic, and their rollbacks are visible
- [ ] Filters, sort, page and query round-trip through refresh and the back button
- [ ] The surface has been seen with zero rows, one row, and more rows than fit

The last line catches more than the other nine combined. Most surfaces are only ever run against a convenient amount of seeded data.
