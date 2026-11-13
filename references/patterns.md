# Patterns: each app surface, done correctly once

Phase 4. Read the pattern for the surface you are about to write, plus its `app-slop.md` section.

These are not style opinions. Each one is a place where the default answer is both common and wrong, and where writing it correctly the first time costs about the same as writing it the usual way.

---

## Navigation

**The nav is the app's table of contents and the first thing anyone reads.** It should be impossible to infer the product category from it and nothing else — if `Dashboard / Analytics / Projects / Team / Settings` fits, it describes no product (A1).

- Name the domain's nouns, from `PRODUCT.md`'s vocabulary block.
- Order by frequency of use, not by importance to the org chart. The thing people open forty times a day goes first.
- Active state uses two channels, not one gray fill (A8). Weight plus a rule, an indent, or an accent bar.
- Icons only where a convention exists. Eleven invented glyphs are eleven things to learn.
- Persistent context — which account, workspace, environment or tenant — where more than one exists (A11). This prevents real data loss.
- Mobile is not the desktop nav in a drawer (A13). Decide which three routes matter on a phone.

**Depth:** flat until the nav exceeds about nine items. Then group with headings, not with a second level of clicking. Collapsible sections that are always open are furniture.

---

## Tables

The densest information surface in most apps, and the one where defaults hurt most. Full tell list at A24 to A42.

**Structure**

Use `<table>`. Real `<thead>`, real `<th scope="col">`. Screen readers announce dimensions and headers, copy-paste lands correctly in a spreadsheet, and browser find works. A div grid with ARIA roles gives up all three and gains nothing.

**Alignment and figures**

```css
td.numeric, th.numeric { text-align: right; font-variant-numeric: tabular-nums; }
```

Numbers right, text left, tabular figures everywhere a number appears in a column. Two lines, and they are the difference between a data table and a list of divs.

**Columns**

Decide, per column: alignment, width behaviour, truncation rule, empty rendering, and whether it sorts. Five decisions per column, made once, written in `DESIGN.md`'s Tables block. Empty is an em dash, never blank (A32) — absent, zero and failed-to-load must be three different renderings.

**Header**

Sticky, with an opaque background and a border that survives the scroll:

```css
thead th {
  position: sticky; top: 0;
  z-index: var(--z-sticky);        /* required: without it, any positioned cell content paints over */
  background: var(--surface);      /* opaque, or rows show through */
  box-shadow: inset 0 -1px 0 var(--border);  /* not border-bottom: a collapsed border does not stick */
}
```

All four lines are load-bearing. A sticky element makes a stacking context at `z-index: auto`, so a row checkbox, a `position: relative` action button or an open row menu will paint over the header without the `z-index`. And `scroll-padding-top: var(--header-h)` on the scroll container keeps keyboard focus from landing underneath it.

**Sorting**

Sortable on the columns people sort by, with the current sort indicated on the active column only, and the state in the URL (A29). Sort server-side past a few hundred rows.

**Selection and bulk actions**

Selection exists only where a bulk action exists (A36). The bulk bar overlays or occupies reserved space — never reflows the rows, which moves the row the user was about to click. Show the count, offer select-all-matching-filter distinctly from select-all-on-page, and keep the destructive action away from the common one.

**Row actions**

The one or two people actually use, inline and visible; the rest behind a menu (A35). The menu's contents vary by row state. Reachable by keyboard and visible on touch — never hover-only (A91).

**Scale**

Under ~500 rows: render them, paginate server-side. Over that: virtualize, and accept that browser find and `Ctrl+A` stop working — say so in the UI, and provide an export.

**Density**

Two row heights from the token layer, persisted per user, where users look at hundreds of rows a day (A38). A candidate competence moment.

---

## Forms

Full tell list at A43 to A60. The shape that gets these right by construction:

```tsx
<form onSubmit={handleSubmit} noValidate>  {/* real form: Enter submits, autofill works.
                                             noValidate — see below */}
  <label htmlFor="email">Work email</label>
  <input
    id="email"
    name="email"
    type="email"                          {/* correct keyboard on mobile */}
    autoComplete="email"                  {/* password managers work */}
    aria-invalid={!!error}
    aria-describedby={error ? 'email-error email-hint' : 'email-hint'}   {/* both, not either */}
  />
  <p id="email-hint">Personal domains are not supported.</p>   {/* constraint before failure */}
  {error && <p id="email-error" role="alert">{error}</p>}      {/* linked, in reading order */}
  {/* describedby keeps the HINT as well as the error: swapping it removes the constraint
      from the accessibility tree at the exact moment the user needs it to fix the error. */}

  <button type="submit" disabled={pending}>
    {pending ? 'Sending…' : 'Send invite'}                     {/* verb + object, both states */}
  </button>
</form>
```

**`noValidate` on every form you validate yourself.** Without it, browser constraint validation runs first on a `type="email"` or `required` field: it blocks submission, your `onSubmit` never fires, your error rendering never runs, and the user gets a native bubble that cannot be styled or translated, shows one field at a time, and vanishes on scroll. Keep `required` alongside it — `noValidate` suppresses interactive validation while `required` still maps to `aria-required` for screen readers.

**Validation timing:** blur for the first pass, change once a field has already errored, submit as the final gate (A44). On a one-question-per-page flow, submit only. Validating on every keystroke from the first character is hostile; validating only on submit is a wall of six errors.

**On failure, keep the input** (A46). Always. Losing a user's typing is the most infuriating bug in this catalog.

**Layout:** one column. Multi-column forms increase completion errors and break on mobile. Group with headings and space, not with columns. Field width matches expected content (A57) — a postcode field the width of a postcode is a visible signal that someone thought.

**Destructive confirmation:** type the resource's name. A generic "Are you sure?" is clicked reflexively; typing `production-db` is not.

---

## Search

Three different things share the word, and conflating them is why search fields end up doing nothing (A4).

| Kind | Behaviour |
|---|---|
| **Filter** (this list) | Filter synchronously on every keystroke. Debounce the *URL write* (~300ms, `replace`) and the *live-region count* (~500ms), never the filter itself |
| **Lookup** (find and go) | Command palette, keyboard-first, grouped results, `Enter` navigates |
| **Query** (find across everything) | Its own results page, addressable URL, ranking explained, filters preserved |

Filtering 2,000 already-loaded rows is sub-millisecond, so a debounce on the filter is pure added latency on every keystroke. Debounce belongs on the network call and the history write. Where the *render* of the filtered list is the real cost, `useDeferredValue` beats a timer: it keeps the input responsive and leaves the previous list on screen while the new one renders, instead of showing nothing for 150ms.

Whichever it is: it goes in the URL, it has an empty-query state that is useful (recents, suggestions, scope explanation), and it has a zero-results state that says what was searched and offers a way to widen (A64).

**Ship the command palette** in any app used daily. `Cmd+K`, fuzzy over the domain's real entities and actions, `Enter` to go, arrow keys to move, `Escape` to close. It is the most reliable competence moment there is, and it is roughly a day's work.

---

## Filters

- **In the URL, always** (A93). Filters that vanish on refresh make a view unshareable, which makes support impossible.
- **Show what is active**, as removable chips, with a clear-all. A filter panel closed over active filters is how people conclude the data is missing.
- **Show the count** the filter would produce before applying it, where you can afford the query.
- **Zero results names the filters** and offers the unfiltered count (A64).
- **Never reset the page to 1 silently** on a filter change without saying so — or do reset it, which is usually right, and make the page indicator reflect it.

---

## Dialogs and drawers

**Ask first whether it should be a dialog at all** (A75). Editing a record is a page. Filtering is a panel. Viewing detail is a page or a drawer. A dialog is for a short, interrupting task the user opted into.

When it is genuinely a dialog:

```tsx
<dialog ref={ref} aria-labelledby="dlg-title">   {/* showModal() gives focus trap + inert + Escape */}
  <h2 id="dlg-title">Reassign load 4412</h2>
  …
</dialog>
```

Native `<dialog>` with `showModal()` handles the focus trap, the backdrop, `Escape`, and top-layer stacking. Hand-rolled overlays must implement trap, restore-focus-on-close and `inert` on the background manually, and they usually implement two of the three (A79).

**Never render `<dialog open={isOpen}>`.** The `open` attribute produces a *non-modal* dialog: no top layer, no backdrop, no focus trap, no `Escape`. It is the obvious thing to write in React and it silently gives up everything the element was chosen for. Call `showModal()` from an effect, as in `primitives.md` §4.

**Backdrop click is not built in.** The element gets the click when the backdrop is hit, so you wire it yourself — and that is exactly why the `<dialog>` carries no padding (`primitives.md` §4).

Rules: never nest (A76); confirm before discarding unsaved input on backdrop or `Escape` (A77); return focus to the trigger; and give it an accessible name (A83).

**Drawers** for context that accompanies rather than interrupts — a detail panel next to a list. Dismissible by `Escape`, by a visible control, and by swipe on touch.

---

## Confirmation versus undo

**Undo beats confirm for anything reversible** (A78). Confirmation dialogs are clicked through reflexively within a week; undo actually saves the file.

| Action | Pattern |
|---|---|
| Reversible, cheap | Do it. Show `Deleted 3 loads · Undo` for 8 to 10 seconds |
| Reversible, expensive to reverse | Do it, with a persistent undo affordance and a visible trash or archive |
| Irreversible, low blast radius | Single confirm naming the object: "Delete load 4412?" |
| Irreversible, high blast radius | Type the resource name to confirm |

Undo needs a real implementation — a soft delete, a tombstone, or a reversal mutation. An undo button that fails is worse than a confirm dialog.

---

## Settings

- **Group by what the user is trying to change**, not by which table the column lives in.
- **Apply immediately with a saved indicator**, or batch with an explicit save — never mix the two on one page, which is how people lose changes.
- **Every toggle does something.** A settings page of decorative switches is a strong *this is a mockup* signal (A102 territory).
- **Destructive settings live at the bottom**, visually separated, with typed confirmation.
- **Show the effective value** when a setting is inherited or overridden — "Using workspace default: 30 days".

---

## Onboarding and first run

The most valuable and most neglected surface in an app (A63, A64). Getting it right is a large share of whether the app feels made-for-someone.

- **Route by state** (A19). An empty account does not land on a dashboard of zeroes; it lands where the first thing gets created.
- **The first item is the goal.** Everything on the first-run screen serves creating or importing one real object.
- **Offer an import path** where the data exists elsewhere. Paste-a-CSV that actually parses is a competence moment.
- **Sample data must be labelled and removable**, and must never be mistaken for the user's own.
- **Skip the tour, but name what replaces it.** A product tour is what gets built instead of a legible interface, and if the interface needs a tour, fix the interface. It still does a job, so cover the job: the empty state teaches what the surface is for, the first item's creation flow teaches the model, an inline hint at the one genuinely novel interaction teaches that, and the command palette makes everything else discoverable. A tour pushes all of it at once, before the user has a reason to care; those four pull it at the moment it is needed.

---

## Notifications and feedback

| Channel | For |
|---|---|
| **Inline, at the site of the action** | Errors the user must resolve, validation, anything actionable |
| **Toast** | Confirmation of something whose result is off-screen. Never for errors that need action (A67, A80) |
| **Banner** | App-wide state: degraded service, trial expiring, action required |
| **Badge** | Counts of things waiting. Must be clearable and must be accurate |
| **Email** | Anything the user needs when they are not in the app |

Toast rules: cap the stack, collapse duplicates with a count, pause on hover and focus, scale duration to reading length, never auto-dismiss what must be acted on, and keep clear of the primary action and mobile system UI (A81, A82).

---

## Lists that are not tables

Feeds, cards, kanban, calendar. The same contract as tables, minus alignment: state in the URL, both empty states, sticky context, keyboard reachability, and a decision about scale before the data grows.

Kanban needs a non-pointer path to move a card (A92) — a move-to menu, or arrow keys in a grab mode. Drag-only is unusable by keyboard and unpleasant on touch.

---

## The detail layer: twenty things the best apps do

Each one is small, and together they decide whether an app feels built or generated. Where this
skill already covers one, follow the pointer. The rest are specified here. List from murphmaxxing's
"20 UI details the best apps have" (TikTok, 2026); the implementation notes are this skill's.

| # | Detail | Do this |
|---|---|---|
| 1 | Skeleton loaders | At the real shape, only after ~200 ms, no shimmer sweep (`motion.md` §4, §6) |
| 2 | Optimistic updates | `data-layer.md` §3, with rollback and a visible error |
| 3 | Command menu | `Cmd/Ctrl+K` once the app has more than ~15 destinations or actions. Opens instantly; searches actions *and* records |
| 4 | Shortcut hints | Show the shortcut in menu items and tooltips (`<kbd>⌘K</kbd>`, Ctrl on Windows and Linux), plus `aria-keyshortcuts`. A shortcut nobody can discover doesn't exist |
| 5 | Undo toasts | "Confirmation versus undo" above: act now, offer undo for ~5 s, commit after |
| 6 | Stale-while-revalidate | Show cached data instantly and refresh behind it (TanStack Query, SWR, Next's cache). Mark the refresh quietly, never with a blocking spinner |
| 7 | Prefetch and prerender | Prefetch likely next routes on hover or viewport (Next `<Link>` does in production). For multi-page apps, the Speculation Rules API (`<script type="speculationrules">`) |
| 8 | Image placeholders | `width`/`height` or `aspect-ratio` on every image, plus a blurred or colour placeholder (`next/image placeholder="blur"`, BlurHash, ThumbHash). Never a grey box that pops |
| 9 | View transitions | `motion.md` §4, route changes: only where they aid orientation, and off under reduced motion |
| 10 | Swipe-to-dismiss sheets | Mobile bottom sheets follow the finger 1:1, dismiss past a distance *or* velocity threshold, rubber-band upward, and still close by button and `Escape` (Vaul, or pointer events on `<dialog>`) |
| 11 | Interruptible animation | Anything the user can toggle mid-flight reverses from where it is: CSS transitions or springs, not keyframes |
| 12 | Back closes the overlay | On mobile, a full-screen sheet or dialog pushes a history entry so the back gesture (Android predictive back, iOS swipe) closes it instead of leaving the page |
| 13 | Hit slop | Hit areas bigger than the drawing: `::after { inset: -8px }` to reach 44 px on touch (`ux-laws` FITTS) |
| 14 | Safe-area insets | `viewport-fit=cover` + `padding-bottom: env(safe-area-inset-bottom)` on fixed bars (`responsive.md`) |
| 15 | One-time-code autofill | One input, `autocomplete="one-time-code"`, `inputmode="numeric"`, paste of the whole code accepted. Six boxes only if paste and SMS autofill still work |
| 16 | Tabular numbers | `font-variant-numeric: tabular-nums` on anything that changes or lines up: tables, timers, prices, counters |
| 17 | Balanced headlines | `text-wrap: balance` on headings, `text-wrap: pretty` on paragraphs: no orphans, no ragged one-word last lines |
| 18 | Continuous corners | Smooth (squircle) corners only on app-icon-like objects, via `corner-shape: squircle` where supported. Not on everything (`stop-design-slop` #290) |
| 19 | Idempotency keys | Every create or charge carries an `Idempotency-Key` so a retry or double-click can't do it twice (`data-layer.md`; Stripe accepts the header) |
| 20 | Safe triangle on submenus | Moving diagonally toward an open submenu must not close it. Use a menu primitive with a pointer grace area (Radix, Ariakit, React Aria), never a hover-only `:hover` cascade |

Check: walk the primary surface once on a phone and once by keyboard with this table open.
Anything absent that the surface needs is a phase-5 item, not polish for later.

---

## The pattern that is not on this list

Whatever your app actually is. These nine cover the scaffolding every app shares — which is exactly the part that, done by default, makes every app look the same. The surface that makes your app worth using is the one your domain requires, and it will not be in any pattern library. Spend the time you saved here on that one.
