# App slop: 224 tells with the fix written next to each (A1–A224)

Landing-page catalogs miss almost everything on this list, because an app's tells are not in its decoration. They are in the states nobody built, the keyboard nobody wired, the URL nobody used, and the forty small defaults nobody overrode. `stop-design-slop` covers the visual and copy layer for pages; this covers the app layer, and the two catalogs do not overlap by number or by subject.

## How to use this file

**Read the section for the surface you are about to write, before you write it.** This file is not a review checklist. A tell caught at write time costs one line; the same tell caught in phase 7 costs a refactor that will not agree with the other nine refactors you make that day.

Severities: **instant** — one look and an experienced user knows. **strong** — noticed within a minute of real use. **mild** — accumulates; any one is forgivable, ten are not.

Scoring for phase 7: `raw = 3×instant + 2×strong + 1×mild`, `Slop Index = round(100 × raw / (raw + 40))`.

**The catalog does not drive design.** It drives removal and repair. What makes an app good is in `PRODUCT.md` and `DESIGN.md`. Optimizing this list to zero and nothing else produces a correct, blank, forgettable app — the failure mode named in the SKILL.

---

## 1. Shell and navigation (A1–A13)

**A1 · instant** — Nav items are the template's nouns: `Dashboard / Analytics / Projects / Team / Settings`. **FIX:** name the domain's nouns from `PRODUCT.md`. A dispatch tool has `Loads / Drivers / Lanes / Invoices`. If your nav would fit any SaaS, it describes no product. The nav is the app's table of contents and it is the first thing read.

**A2 · instant** — Emoji used as nav or status icons. **FIX:** one icon set, or no icons. Emoji render differently per OS, carry no weight relationship to your type, and cannot be recolored for state.

**A3 · strong** — Every nav item has an icon, including ones with no conventional icon (an icon for "Settings" is a gear; an icon for "Reconciliation" is a shape you invented and the user must learn). **FIX:** icons on items with a real convention, labels alone elsewhere. Mixed is fine and reads as considered; inventing eleven glyphs reads as filler.

**A4 · strong** — A search input in the top bar that does nothing, or searches only the current page. **FIX:** either wire it across the app's real entities or delete it. A dead search field is the single loudest *this is a mockup* signal in a shell.

**A5 · strong** — Bell icon with no notification system behind it. **FIX:** delete it until notifications exist.

**A6 · strong** — Avatar dropdown containing exactly `Profile / Settings / Log out` in an app with no profile page. **FIX:** the menu contains the routes that exist. One item is a fine menu.

**A7 · strong** — Sidebar collapse toggle in an app whose sidebar is 200px and whose content is not width-constrained. **FIX:** ship the toggle only where the content genuinely competes for width — a canvas, a table over ten columns, a code view. Otherwise it is a control that only ever un-does itself.

**A8 · strong** — Active nav state is `bg-muted rounded-md` and nothing else, so at a glance the current location is a slightly different gray. **FIX:** two channels minimum. Weight change plus a rule, indent, or accent bar. Location must survive a squint.

**A9 · mild** — Breadcrumbs on a two-level hierarchy. **FIX:** breadcrumbs start earning their space at depth three. Below that, a back affordance to the parent list is the honest control.

**A10 · mild** — The logo links nowhere, or links to `/` which is a marketing page the logged-in user cannot use. **FIX:** in-app, the logo goes to the app's primary surface.

**A11 · strong** — No visible signal of which account, workspace, environment or tenant the user is in, in an app that has more than one. **FIX:** persistent context in the shell. This is the mistake that causes real data loss when someone acts in the wrong workspace.

**A12 · mild** — Footer inside the app shell, carrying marketing links. **FIX:** app shells do not need footers. Version, support and legal go in the account menu or a status line.

**A13 · mild** — Mobile is the desktop sidebar in a slide-over, with the same items at the same density. **FIX:** decide what mobile is *for* in this app. Often it is 3 of the 9 routes, and shipping those 3 well beats shipping 9 badly.

---

## 2. Overview and dashboard surfaces (A14–A23)

**A14 · instant** — Four stat cards in a row, each with a label, a large number, and `+12.5% from last month` in green with an up-arrow. **FIX:** this is the single most recognizable generated-app shape in existence. Ask what decision the number supports; if none, delete it. If one, show the number in the context that supports the decision — a value against its threshold, a queue against its capacity, a trend with its axis. Never four, never all the same shape, never a delta the user cannot act on.

**A15 · instant** — A chart present because dashboards have charts, with no axis labels, no units, and no answer to a question anyone asked. **FIX:** every chart states the question it answers in its title (`Orders per day, last 30 days`), labels its units, and is deletable if the question is not real. Load `dataviz` before writing chart code.

**A16 · strong** — "Recent activity" feed with avatars, in an app with one user. **FIX:** activity feeds are for multi-actor systems. In a single-actor app, the user knows what they just did.

**A17 · strong** — Everything on the page is a `Card`. Sections, stats, the table, the chart, the empty state. **FIX:** a card means *this is a distinct object at a different elevation*. Use borders, dividers, headings and whitespace to group; reserve elevation for what genuinely floats. See A109.

**A18 · instant** — Nested cards: a card containing cards. **FIX:** always wrong. Flatten to a container plus items, or promote the inner items to the page.

**A19 · strong** — The dashboard is the post-login landing page for a user with no data, so the first impression of the product is eight zeroes. **FIX:** route by state. Empty account lands on the create-first-thing surface, populated account lands on the overview. This is one conditional and it changes the entire first-run experience.

**A20 · strong** — Metric cards with no time range control and no stated range, so `1,284` means nothing. **FIX:** every aggregate states its window, and the window is controllable if more than one is plausible.

**A21 · mild** — Percentage deltas computed against a period with too little data, producing `+3400%`. **FIX:** suppress the delta below a minimum denominator and say so (`not enough history`). A nonsense number is worse than no number.

**A22 · mild** — The overview duplicates the list page: same rows, same columns, fewer of them. **FIX:** an overview answers *what needs my attention*, a list answers *show me everything*. If the overview cannot answer the first question, it should be the list.

**A23 · mild** — Numbers rendered without locale formatting (`1284.5`, `0.07`). **FIX:** `Intl.NumberFormat` with an explicit locale and the right notation — currency, percent, compact. Raw floats in a UI are a debug view.

---

## 3. Tables and lists (A24–A42)

**A24 · instant** — Numeric columns left-aligned. **FIX:** numbers right-align, text left-aligns, so magnitude is comparable down the column. This one rule separates a data table from a div grid.

**A25 · instant** — Numbers in proportional figures, so digits shift width between rows. **FIX:** `font-variant-numeric: tabular-nums` on every numeric cell, every countdown, every timestamp, every metric. Non-negotiable, one line, and the highest craft-per-character detail in the entire skill.

**A26 · strong** — Tabular data rendered as a grid of cards. **FIX:** if the items share a schema and users compare across them, it is a table. Cards are for heterogeneous items browsed one at a time. Card grids scan worse, print worse and sort worse.

**A27 · strong** — Timestamps as raw ISO strings, or as `2 hours ago` with no way to see the actual time. **FIX:** relative for recency, absolute in the `title` and on hover, and absolute outright past about a week. `<time dateTime={iso} title={absolute}>2 hours ago</time>`. Relative means *calendar days*, not 24-hour blocks, and it must tick — see `datetime.md` §3.

**A28 · strong** — Every column sortable, including `Notes` and `Avatar`. **FIX:** sort what people sort by. An indicator on a column that never gets clicked is noise, and it implies the others were considered when they were not.

**A29 · strong** — Sort state is not in the URL and resets on refresh. **FIX:** see section 8. Sort, filter, page, query and selection all belong in the URL.

**A30 · strong** — Pagination controls under twelve rows. **FIX:** paginate when the data warrants it. Below one page, show the count and nothing else.

**A31 · strong** — Page-number pagination on a dataset that changes while you page through it, so rows repeat and rows vanish. **FIX:** cursor pagination for feeds and anything ordered by recency. Page numbers are for stable, finite, addressable sets.

**A32 · strong** — Empty cells render as blank whitespace. **FIX:** one shared `<Empty />` primitive rendering an em dash with `aria-label="no value"`, so absent is distinguishable from *failed to load* and from *zero*. Three different states, three different renderings. Put the glyph in that one component, not inline at every call site, so the A105 gate stays meaningful.

**A33 · strong** — Text truncated with `text-overflow: ellipsis` and no way to see the full value. **FIX:** `title` attribute at minimum, a tooltip or an expand affordance where the value matters. Truncation without recovery destroys data.

**A34 · strong** — Long table with no sticky header, so by row 40 the columns are unlabeled. **FIX:** `position: sticky; top: 0` on `thead th` — the cells, not the `thead`, which is not itself stickable in every engine. Four parts, and three of them are the ones people miss: an opaque background; `box-shadow: inset 0 -1px 0 var(--border)` rather than `border-bottom`, because under `border-collapse: collapse` the border belongs to the collapsed grid and gets left behind when the cell sticks; a `z-index` above the rows; and `scroll-padding-top` equal to the header height on the scroll container, so keyboard focus never lands underneath it.

**A35 · strong** — Row actions live behind a `⋯` menu containing `Edit / Duplicate / Delete` for every row type. **FIX:** the one or two actions people actually take go inline and visible; the rest go in the menu. And the menu's contents differ by row state — you cannot "Publish" what is already published.

**A36 · strong** — Checkbox selection with no bulk action, or a bulk bar that appears and shifts the whole table down. **FIX:** selection exists only where a bulk action exists. The bulk bar overlays or occupies reserved space, never reflows the rows.

**A37 · strong** — Destructive row action styled identically to the safe ones. **FIX:** destructive actions get a distinct treatment and are never adjacent to the most-used action. Position is the real safety mechanism; color is the label.

**A38 · mild** — No density option in an app whose users look at hundreds of rows a day. **FIX:** a comfortable/compact toggle persisted per user. Two padding tokens. This is a competence moment candidate (see A118).

**A39 · mild** — Row height changes between rows because one cell wraps. **FIX:** decide: fixed height with truncation, or wrapping with a `max-lines` clamp. Ragged rows make vertical scanning impossible.

**A40 · mild** — Zebra striping plus row borders plus hover fill plus a card wrapper. **FIX:** pick one row separator. Striping *or* hairlines. Hover is a separate channel and may coexist with either.

**A41 · mild** — Column widths recalculated per page of data, so columns jump as you page. **FIX:** fix the layout with `table-layout: fixed` and explicit widths, or measure once.

**A42 · mild** — The table is not a `<table>`. It is nested divs with `role` attributes or nothing. **FIX:** use `<table>`, `<thead>`, `<th scope="col">`. Screen readers announce dimensions and headers, `Ctrl+C` copies into a spreadsheet correctly, and browser find works. A div grid gives up all three for nothing.

---

## 4. Forms (A43–A60)

**A43 · instant** — Placeholder used as the label, so the label disappears the moment the user types. **FIX:** a real `<label>` above the input, always. Placeholders are for format examples (`MM/YY`), never for names.

**A44 · instant** — Validation fires only on submit, so the user learns about six errors at once after filling everything. **FIX:** on a multi-field form, validate on blur for the first pass, on change once a field has already errored, and on submit as the final gate. That sequence feels responsive without being hostile mid-typing. **Two scope corrections:** on a one-question-per-page flow, GOV.UK is explicit that you do *not* validate on blur — wait for the continue button, because there is nothing to compare against yet. And a field of known fixed length (postcode, card number, CVC, one-time code) validates the moment the character count is reached, not on blur. Clearing an error is always keystroke-level, never blur-level.

**A45 · instant** — Submit button neither disables nor shows progress, so a slow network gets three submissions. **FIX:** disable on submit *and* show progress *and* make the mutation idempotent server-side. All three; the first two are UX and the third is correctness.

**A46 · instant** — A failed submit clears the form. **FIX:** never reset on error. The user's input is theirs; losing it is the most infuriating bug in this entire catalog.

**A47 · strong** — Every validation message is `This field is required`. **FIX:** say what is wrong and what would be right. `Enter a work email — personal domains are not supported here.` Field-specific messages are the cheapest evidence a human wrote the form.

**A48 · strong** — Error text appears with no programmatic link to its input. **FIX:** `aria-describedby` pointing at the message id, `aria-invalid="true"` on the input, and the message rendered below the field in the reading order.

**A49 · strong** — No `autocomplete` attributes, so password managers and browser autofill do nothing. **FIX:** `autocomplete="email"`, `"current-password"`, `"new-password"`, `"street-address"`, `"one-time-code"`. It costs one attribute and it is the difference between a ten-second signup and a ninety-second one.

**A50 · strong** — Numeric, email and phone fields typed as `text`, so mobile shows a QWERTY keyboard. **FIX:** correct `type` plus `inputMode` — `inputMode="numeric"` with `pattern="[0-9]*"` for codes, `type="email"`, `type="tel"`.

**A51 · strong** — Required marked with a red asterisk and nothing else. **FIX:** mark **both**. Baymard's testing: when only optional fields were marked, 32% of users hit a validation error from leaving a required field blank; marking only required bought nothing measurable (86% vs 89% completion on an unmarked vs marked optional field). Only 14% of desktop sites mark both. So: `required` on the input, an asterisk plus a legend above the form explaining it, and the literal word `(optional)` in the label text of optional fields — not a tooltip, not a colour. Colour and a glyph alone fail both screen readers and anyone who has not learned the convention. Exception: a one-question-per-page flow needs neither marker.

**A52 · strong** — Async uniqueness (username, slug, email) checked only when the server rejects the submit. **FIX:** debounce a check on blur with a clear pending state, and still validate on the server. The client check is courtesy; the server check is truth.

**A53 · strong** — Navigating away from a dirty form loses everything silently. **FIX:** `beforeunload` for hard navigations plus a router guard for soft ones, or autosave a draft. Choose one and say which in `DESIGN.md`.

**A54 · strong** — `Cancel` sits next to `Save` with identical weight. **FIX:** the primary action is visually primary and, in a modal, on the right in Western layouts. Cancel is a text button or a link. Equal weight makes every submission a decision.

**A55 · strong** — A multi-step form keeps no state, so the back button restarts it. **FIX:** step in the URL, values in a store that survives the step change, and every step revisitable without loss.

**A56 · mild** — No `autofocus` on the first field of a single-purpose form. **FIX:** focus it on mount. Do not autofocus inside a page with other content, and never steal focus after load.

**A57 · mild** — Inputs are full page width, so an email field is 900px. **FIX:** size the field to the expected content. A postcode field the width of a postcode is a real signal that someone thought about it.

**A58 · mild** — Constraints (password rules, character limits, accepted file types) revealed only on failure. **FIX:** state them before the user types, and show remaining count live for hard limits.

**A59 · mild** — Select with fourteen options and no search; select with two options that should be radios. **FIX:** under about five, radios. Over about ten, a combobox with type-ahead. Native `<select>` in the band between.

**A60 · mild** — Form fields not wrapped in a `<form>`, so `Enter` does not submit. **FIX:** a real `<form>` with `onSubmit`. Free, and it fixes keyboard submission, native validation and password-manager detection at once.

---

## 5. States (A61–A74)

Full contract in `states.md`. These are the tells that appear when it is not followed.

**A61 · instant** — Every loading state is a centered spinner. **FIX:** skeletons matching the shape of the incoming content for structured surfaces; inline progress in the button for actions; a spinner only where the shape is genuinely unknowable.

**A62 · instant** — Content arriving shifts the layout. **FIX:** reserve the space. Skeletons occupy the real dimensions, images carry `width`/`height` or `aspect-ratio`, and async regions have a `min-height`. Measure with CLS in phase 6.

**A63 · instant** — Empty state is the word `No data` in gray, centered. **FIX:** an empty state names what goes here, why it is empty, and the one action that fills it — as a button, not a sentence.

**A64 · instant** — The first-run empty state and the filtered-to-zero empty state are the same component. **FIX:** they are opposite problems. First run: *here is what this is for, make one*. Filtered to zero: *your filters exclude everything, here is the clear-filters button and the count without filters*. Shipping one for both is proof the second was never seen.

**A65 · strong** — Error state renders the raw exception, or `Something went wrong. Please try again.` **FIX:** say what failed, what it means, and what to do — with a retry that actually retries the failed operation, not a page reload. Keep the technical detail available but collapsed, with a correlation id if you have one.

**A66 · strong** — No retry at all, so the only recovery is a full refresh. **FIX:** every failed fetch and every failed mutation gets a retry affordance bound to that operation.

**A67 · strong** — Errors from a mutation are swallowed into a toast that vanishes in three seconds, leaving no evidence and no recovery path. **FIX:** mutation errors surface *at the site of the mutation* and persist until acknowledged or resolved. Toasts are for confirmations, not for failures the user must act on.

**A68 · strong** — Disabled controls with no reason given. **FIX:** either explain on hover and focus (`Add at least one recipient to send`), or do not disable — let it click and explain. A dead control with no explanation reads as a bug.

**A69 · strong** — No offline or connection-lost handling in an app people use on the move. **FIX:** detect, tell them, queue or block writes explicitly, and reconcile on reconnect. At minimum, do not let a write silently vanish. Pick a tier before writing any of it — `offline.md` §1. And `navigator.onLine === true` does not mean reachable (§2).

**A70 · strong** — No optimistic update, so every action has a visible dead zone before the UI reflects it. **FIX:** optimistic update with rollback on the three or four most-used mutations. See `data-layer.md`. This is the single largest contributor to an app feeling slow versus feeling built.

**A71 · strong** — Success communicated only by a toast, so anything missed is unverifiable. **FIX:** the primary evidence of success is the changed state on screen. A toast is a secondary confirmation and is optional when the change is visible.

**A72 · mild** — Partial failure treated as total failure: nine of ten rows saved, the UI says "Error". **FIX:** report per-item outcomes and let the user retry only the failures.

**A73 · mild** — Stale data shown with no indication it is stale after a background refetch failure. **FIX:** show the data with a quiet staleness marker and the last-updated time. Silent staleness is how people act on wrong numbers.

**A74 · mild** — Forbidden and not-found collapse into the same screen. **FIX:** `403` says you do not have access and who to ask; `404` says it does not exist. Conflating them is confusing for the user and leaks existence information for the ones you meant to hide.

---

## 6. Dialogs, toasts and feedback (A75–A84)

**A75 · instant** — A modal for everything: creating, editing, viewing, filtering, confirming. **FIX:** modals are for a short, focused, interrupting task the user opted into. Editing a record is a page or an inline edit. Filtering is a panel. Viewing is a page or a drawer. The modal reflex is the clearest sign the surface was not designed.

**A76 · instant** — Nested modals. **FIX:** always wrong. Replace the content of the one modal, or make the second step a page.

**A77 · strong** — Clicking the backdrop discards a filled form with no warning. **FIX:** dialogs containing unsaved input do not dismiss on backdrop or `Escape` without confirming. Dialogs containing nothing dismissable-losing should dismiss on both.

**A78 · strong** — Confirmation dialog for a reversible action. **FIX:** undo beats confirm. Perform it, show `Deleted 3 items · Undo` for a real window, and reserve the confirm dialog for what genuinely cannot be undone — typed-name confirmation for those.

**A79 · strong** — Focus is not trapped in the dialog, or is not returned to the trigger on close. **FIX:** native `<dialog>` with `showModal()` handles both, plus `inert` on the background. Hand-rolled overlays must do it manually: trap, restore, and label with `aria-labelledby` on the heading.

**A80 · strong** — A toast for every action, including ones with an immediately visible result. **FIX:** toast only when the result is off-screen or invisible. A toast confirming what the user can see is noise that trains people to ignore toasts.

**A81 · strong** — Toasts stack without limit, or overlay the primary action. **FIX:** cap the visible stack, collapse duplicates with a count, and position clear of the primary action and of mobile system UI.

**A82 · mild** — Toast timeout too short to read, or errors that auto-dismiss. **FIX:** scale duration to reading length, pause on hover and focus, and never auto-dismiss anything the user must act on.

**A83 · mild** — Dialog with no accessible name, so a screen reader announces "dialog". **FIX:** `aria-labelledby` on the title, `aria-describedby` on the body.

**A84 · mild** — Full-screen modal on mobile with the close button under the notch, or a drawer that cannot be dismissed by swipe or by `Escape`. **FIX:** test on a real viewport with safe-area insets; provide both a visible close and a gesture.

---

## 7. Keyboard and pointer (A85–A92)

**A85 · instant** — `Escape` closes nothing. **FIX:** the top layer owns `Escape` through the platform — `<dialog showModal()>` fires `cancel` and closes itself, and the `popover` attribute gets light dismiss for free. A global `document` handler on top of those **double-fires and closes two layers on one keypress**, because the keydown bubbles before the platform acts. So: let the top layer handle its own, and scope the global handler to what the platform does not cover — surfaces you built yourself outside the top layer, and clearing a filled search field — bailing early when `document.querySelector('dialog[open]')` or an open popover exists.

**A86 · instant** — `Enter` does not submit the focused form, or submits when the user meant a newline in a textarea. **FIX:** `Enter` submits single-line forms; `Cmd/Ctrl+Enter` submits from a textarea; `Enter` inside a textarea inserts a newline.

**A87 · strong** — No keyboard path through the primary task in a tool people use daily. **FIX:** pick the primary task and make it completable without a mouse, then document the map in `DESIGN.md`. This is the most common competence moment (commitment 6).

**A88 · strong** — Focus indicator removed, or left as the browser default blue on a non-blue palette. **FIX:** `:focus-visible` with a ring in the app's own accent, at 3:1 against both the element and the page behind it. Never `outline: none` without a replacement.

**A89 · strong** — Focus order does not match visual order, or focus is lost entirely after a delete or a route change. **FIX:** DOM order matches visual order; after removing the focused element, move focus to the nearest sensible neighbour and announce the change in a live region.

**A90 · strong** — Interactive behaviour attached to a `<div>` with an `onClick`. **FIX:** `<button>` for actions, `<a href>` for navigation. You get keyboard activation, focus, the correct role, middle-click, and open-in-new-tab for free — and you cannot retrofit all five onto a div.

**A91 · strong** — Affordances that exist only on hover, so touch and keyboard users never find them. **FIX:** row actions and reveal-on-hover controls must be reachable by focus and visible on touch. Hover may increase prominence; it may not be the only path.

**A92 · mild** — Custom drag-and-drop with no keyboard or menu alternative. **FIX:** every reorder or move offers a non-pointer path — a move-to menu, or arrow keys with a grab mode.

---

## 8. URL and routing state (A93–A99)

**A93 · instant** — Filters, search, sort, tab and page live in `useState`, so a refresh loses the view and no view is shareable. **FIX:** the URL is the state store for anything that describes *what the user is looking at*. Query params with a typed parser, `replace` for keystroke-rate changes and `push` for deliberate ones. This is the single highest-value item in this section and it is one hook.

**A94 · strong** — The back button leaves the app or breaks the page. **FIX:** every soft navigation and every URL-backed state change must round-trip through history correctly. Test: perform five actions, press back five times, arrive where you started.

**A95 · strong** — No deep link to a single record; everything is reached by clicking from the list. **FIX:** every entity has an addressable URL. Support cannot help a user whose screen has no address.

**A96 · strong** — Auth read from `localStorage` after mount, so every load flashes the logged-out UI. **FIX:** resolve the session server-side, or gate the first paint on a cookie the server can read. The flash is instantly recognizable as a client-only auth bolt-on.

**A97 · strong** — A route that should be server-rendered is client-only, so it has no content for crawlers and a blank first paint. **FIX:** decide per route: public and content-bearing goes server-rendered; authenticated app shell may be client-side.

**A98 · mild** — Modal state not in the URL, so back closes the whole page rather than the dialog. **FIX:** for dialogs representing a resource (a record, a step), put them in the URL. Ephemeral confirmations stay out.

**A99 · mild** — Scroll position lost on back-navigation from a long list. **FIX:** restore scroll on popstate; most frameworks do this correctly unless you have overridden the scroll container.

---

## 9. Copy (A100–A108)

**A100 · instant** — `Welcome back, User!` **FIX:** use the name, or do not greet. A greeting with a broken variable is a *nobody logged in and looked* signal.

**A101 · instant** — Placeholder people and companies: `John Doe`, `jane@example.com`, `Acme Inc`, `Lorem ipsum`. **FIX:** in a demo, use plausible domain-real data. In production, an empty state, never a fake row.

**A102 · instant** — Fabricated metrics presented as real: `99.99% uptime`, `10,000+ users`, a fake activity feed. **FIX:** delete or source. This is the honesty tier and it is not a matter of taste.

**A103 · strong** — Buttons labelled `Submit`, `OK`, `Confirm`. **FIX:** verb plus object, matching what happens: `Save changes`, `Send invite`, `Delete 3 loads`. And the label survives the flow — a `Publish` button produces a `Published` confirmation, not a `Success` one.

**A104 · strong** — `Something went wrong. Please try again.` **FIX:** covered in A65. Name the operation, the likely cause, and the next step.

**A105 · strong** — Em dashes *inside sentences* of UI copy. **FIX:** the strongest single text tell in current LLM output. Use commas, colons, periods or parentheses. The rule is about prose, not glyphs: the empty-cell em dash (A32) is a typographic mark, lives in one shared component, and is exempt.

**A106 · mild** — Section heading restates the nav item that got you there (`Settings` → `Settings`). **FIX:** the page heading either says something the nav did not, or is not there. Do not print the same word twice, 40px apart.

**A107 · mild** — Tooltips that restate their trigger's label. **FIX:** a tooltip adds information — the shortcut, the constraint, the consequence — or it is deleted.

**A108 · mild** — Marketing register inside the app: `Supercharge your workflow`, `Seamlessly sync`, `Unlock insights`. **FIX:** in-app copy is instructional, not persuasive. The user already bought it; now tell them what the button does.

---

## 10. Visual, app-specific (A109–A116)

These are the app-layer visual tells. The page-layer catalogue is in `stop-design-slop`.

**A109 · instant** — Untouched component-library defaults: shadcn's `--radius: 0.625rem`, the chroma-zero OKLCH neutrals (`oklch(L 0 0)` on every variable but `--destructive`), the stock `--chart-*` and `--sidebar-*` ramps, Inter, the default `--ring`. **FIX:** phase 1. Overwrite every variable in the same commit as the install, delete the ramps you do not use, and delete the framework palette so the defaults cannot be reached. See `tokens.md`. Achromatic neutrals beside one saturated red is itself the fingerprint — a palette with zero chroma everywhere is a palette nobody chose.

**A110 · strong** — Every surface at the same elevation, or five different shadow values across the app. **FIX:** an explicit elevation scale with three or four levels and a stated meaning for each: base, raised, overlay, and a top layer. Named in `DESIGN.md`, and nothing renders a shadow that is not on it.

**A111 · strong** — Status conveyed by colour alone. **FIX:** colour plus a second channel — a glyph, a word, a fill pattern, a position. Fails colourblind users otherwise, and fails everyone at a glance in a dense table.

**A112 · strong** — A badge on everything, so badges stop meaning anything. **FIX:** badges mark exceptions. If most rows have one, it is a column, not a badge.

**A113 · strong** — Chart uses the library's default palette, unrelated to the app's. **FIX:** categorical series come from the app's own ramp, tested in both themes and for contrast against the plot background. Load `dataviz`.

**A114 · strong** — Dark mode built as an inversion, keeping the same shadows and the same saturated accent. **FIX:** dark mode is a separate derivation. Elevation goes lighter rather than shadowed, accents desaturate, pure white text becomes off-white. `stop-design-slop/references/derivation.md` phase 8.

**A115 · mild** — Icons from one set at inconsistent sizes and stroke weights, or two sets mixed. **FIX:** one set, two sizes maximum, one stroke weight, aligned to the type's optical weight.

**A116 · mild** — Loading skeletons that shimmer with a gradient sweep on every surface, including ones that resolve in 40ms. **FIX:** skeletons for perceptible waits only; a still neutral block reads calmer than a shimmer, and shimmer respects `prefers-reduced-motion`.

---

## 11. Engineering and correctness (A117–A122)

These are correctness problems that also read as generated. `harden.md` and `vercel-react-best-practices` carry the depth.

**A117 · instant** — Sequential awaits producing a request waterfall on the primary screen. **FIX:** `Promise.all` for independent fetches; start early and await late; Suspense boundaries so the shell streams. `async-parallel`, `async-defer-await`.

**A118 · instant** — A mutation authorized only by hiding the button. **FIX:** every server action, route handler and mutation re-checks authentication and authorization on the server, on every call. The UI is a convenience, never a boundary. `server-auth-actions`.

**A119 · instant** — Secrets exposed to the client via `NEXT_PUBLIC_` or a bundled config. **FIX:** grep the built client bundle for your key prefixes before shipping. It is one gate in `verify.md` and it has caught real keys.

**A120 · strong** — No error boundary, so one thrown render blanks the app. **FIX:** phase 2. A boundary per route segment with a real recovery action, plus a root boundary as the backstop.

**A121 · strong** — Unvalidated request input reaching the database or the filesystem. **FIX:** parse at the boundary with a schema (`zod` or equivalent), and treat the parsed type as the only thing downstream sees. Never trust a client-side type assertion.

**A122 · mild** — The whole icon library, date library or component library in the client bundle for three imports. **FIX:** direct imports over barrel files, `next/dynamic` for heavy client-only components, and a bundle check in `verify.md`. `bundle-barrel-imports`, `bundle-dynamic-imports`.

---

## 12. Auth and account (A123–A140)

The most-visited surface in most apps and the one most often built from a template. Every tell here is also a support ticket.

**A123 · instant** — Session expires mid-form and the work is gone. **FIX:** refresh the session silently while the tab is active; when it does expire, keep the form state, show a re-authentication prompt in place, and restore on success. Losing a half-written record to a token clock is unforgivable and entirely preventable.

**A124 · instant** — After a session expiry the user lands on `/login` and, once signed in, on `/`. **FIX:** carry the attempted URL through the login round trip and return them there. One query param.

**A125 · strong** — Login form with no path to password reset, or a reset link that only appears after a failed attempt. **FIX:** visible from the first render.

**A126 · strong** — Password requirements revealed only when the submit fails. **FIX:** state them before typing, validate live against each rule, and accept anything that meets them. Do not silently truncate at some server-side maximum.

**A127 · strong** — Password reset says "no account with that email". **FIX:** the same neutral response either way — "If that address has an account, a reset link is on its way." Enumeration is how credential-stuffing lists get validated.

**A128 · strong** — Reset and magic-link tokens with no expiry, or reusable after use. **FIX:** short expiry, single use, invalidated on password change, and bound to the requesting session where possible.

**A129 · strong** — A magic link opened in a different browser than it was requested from fails with no explanation. **FIX:** either support it deliberately or say exactly why it did not work and offer to resend. This is the single most common magic-link support ticket.

**A130 · strong** — Logging out clears local state but leaves the server session valid. **FIX:** revoke server-side. A client-side logout is a UI gesture, not a security boundary.

**A131 · strong** — Social login and email signup create two accounts for the same person. **FIX:** match on verified email and link identities, or refuse the second path with an explanation naming the first. Silent duplication is a data problem you will be untangling for years.

**A132 · strong** — Email verification blocks the entire product. **FIX:** gate what the risk model actually requires — sending mail, inviting others, spending money — and let the rest through. A wall before any value is seen is the highest-drop-off screen you will ever ship.

**A133 · strong** — Email address changed with no confirmation of the new address and no notification to the old one. **FIX:** confirm the new, notify the old, and keep the old valid until the new is confirmed. This is an account-takeover path.

**A134 · strong** — MFA with no recovery codes. **FIX:** generate them at enrolment, force an acknowledgement, and provide a support path. MFA without recovery converts a lost phone into a lost account.

**A135 · strong** — Signup asks for company size, role and phone number before the user has seen anything work. **FIX:** ask for what authentication needs. Everything else is asked later, in context, when the answer changes what the product does.

**A136 · mild** — No visible list of active sessions or devices, and no way to revoke them. **FIX:** a session list with device, location, last-seen and a revoke button, once the app holds anything worth protecting.

**A137 · mild** — Session length set by reflex — 15 minutes in a tool people keep open all day, or 30 days in one holding payroll. **FIX:** derive it from what the session can do, and say the choice in `PRODUCT.md`.

**A138 · mild** — OAuth callback failures render the provider's raw error. **FIX:** map to a message naming what failed and what to do, keeping the provider detail collapsed.

**A139 · mild** — No account deletion path. **FIX:** provide one, say what it removes and what is retained for legal reasons, and honour it. In many jurisdictions this is not optional.

**A140 · mild** — Signup and login are one form with a mode toggle that loses input when switched. **FIX:** separate routes, or preserve every shared field across the switch.

---

## 13. Payments and billing (A141–A152)

**A141 · instant** — Plan limits enforced in the UI only. **FIX:** enforce server-side on every write. The hidden upgrade button is not a limit; it is a suggestion, and the endpoint is reachable with `curl`.

**A142 · instant** — Prices hardcoded in the client. **FIX:** prices come from the payment provider or the server, always. A stale client price is a customer who was charged something other than what they saw.

**A143 · instant** — Webhook handler is not idempotent, so a redelivery double-credits the account. **FIX:** record the event id and no-op on a repeat. Providers redeliver by design; this is not an edge case.

**A144 · strong** — No past-due or failed-payment state, so a lapsed card silently becomes either free service or a locked-out user with no explanation. **FIX:** an explicit dunning state with a banner naming the problem, the grace period, and a one-click path to fix the card.

**A145 · strong** — Trial expires with no warning. **FIX:** warn at a useful distance, again near the end, and say exactly what happens at expiry — read-only, locked, or deleted.

**A146 · strong** — Checkout breaks on the back button or a double submit. **FIX:** idempotency key on the charge, disabled submit with progress, and a resumable checkout URL.

**A147 · strong** — Cancellation hidden, or requiring an email to support. **FIX:** self-serve cancel, in the same place as upgrade, with the effective date stated. Making cancellation hard produces chargebacks, not retention.

**A148 · strong** — Amounts formatted by hand (`'$' + price.toFixed(2)`). **FIX:** `Intl.NumberFormat` with the actual currency. Store money in minor units as integers, never in a float. **Take the exponent from the runtime, never a constant of 2:** `new Intl.NumberFormat('en', { style: 'currency', currency }).resolvedOptions().maximumFractionDigits` gives JPY 0, USD 2, KWD 3. Dividing yen by 100 is a hundredfold error and dividing dinars by 100 is a tenfold one; both render as plausible numbers and neither throws.

**A149 · mild** — Upgrade and downgrade with no explanation of proration or of what happens to data over the new plan's limit. **FIX:** show the prorated amount and the effect before confirming.

**A150 · mild** — No invoice or receipt access. **FIX:** a billing history page. Every business customer needs this and will ask on day one.

**A151 · mild** — Tax and VAT ignored in a product sold internationally. **FIX:** use the provider's tax handling. Do not compute tax yourself.

**A152 · mild** — The billing page shows the plan but not current usage against its limits. **FIX:** usage against limit is the number the user actually wants; the plan name is the number you wanted.

---

## 14. Files and uploads (A153–A162)

**A153 · instant** — No progress indication on upload. **FIX:** real progress from the upload event, per file, with the total. A spinner for a 40MB file on hotel wifi reads as frozen. **`fetch` cannot report upload progress** — the streaming request body is Chromium-only and needs `duplex: 'half'`, so real progress means `XMLHttpRequest` and `xhr.upload.onprogress` against the presigned URL.

**A154 · instant** — File type validated by extension, or by the `Content-Type` the client sent. **FIX:** both are the client's declaration and both are trivially forged. Sniff the leading bytes server-side and reject on mismatch; for images, re-encode through a decoder so a payload that is not an image fails to parse. Cap size in the presigned policy itself (`content-length-range`), not in client-side JavaScript.

**A155 · strong** — Size and type limits discovered only after the upload fails. **FIX:** state them next to the control and reject client-side before transfer starts.

**A156 · strong** — One failed file fails the whole batch. **FIX:** per-file state, per-file retry, and a summary that names what succeeded.

**A157 · strong** — No cancel. **FIX:** `xhr.abort()` (or an `AbortController` if you are on a streaming request body), plus an abort-multipart call so the provider does not keep billing for orphaned parts.

**A158 · strong** — Large files routed through the app server. **FIX:** presigned direct-to-storage upload. Proxying user files through your API is a memory and cost problem that appears exactly when you get traction.

**A159 · strong** — Uploaded filenames used as-is for storage paths. **FIX:** generate the storage key yourself; keep the original name as metadata only. User-controlled paths are traversal and collision bugs.

**A160 · mild** — Drag-and-drop with no click-to-browse fallback, or a drop zone with no visible drag state. **FIX:** both paths, plus a clear hover and drop state, plus paste-to-upload where images are involved.

**A161 · mild** — Images stored and served at original resolution. **FIX:** resize and re-encode on ingest, serve modern formats with `width`/`height` set so nothing shifts.

**A162 · mild** — No preview before commit for anything visual. **FIX:** show what was uploaded before it is final, with a remove control.

---

## 15. Import, export and bulk operations (A163–A172)

Where the competence moment most often lives (commitment 6 in `SKILL.md` — name yours in `PRODUCT.md`), and where generated apps most often have nothing at all.

**A163 · instant** — No import path when the data demonstrably exists somewhere else. **FIX:** the first question of any tool that replaces a spreadsheet is how the spreadsheet gets in. Build the import before the third feature.

**A164 · instant** — CSV import with no preview and no column mapping. **FIX:** parse, show the first rows mapped to fields, let the user correct the mapping, then commit. Importing blind is how people put phone numbers in the email column.

**A165 · strong** — One malformed row aborts the entire import. **FIX:** import what parses, report what did not with the row number and the reason, and offer a corrected re-upload of just those rows.

**A166 · strong** — No export at all. **FIX:** every list exports what is currently filtered and sorted, in a format a spreadsheet opens. Data people cannot get out is data they will not put in.

**A167 · strong** — Export ignores the current filters and dumps everything, or dumps raw JSON. **FIX:** export the view, as CSV, with the column headers the UI shows.

**A168 · strong** — Bulk action with no progress and no partial-failure report. **FIX:** progress with a count, then a per-item outcome, then a retry scoped to the failures.

**A169 · strong** — Paste does not parse. **FIX:** where users arrive with text from somewhere else — a manifest, a list of emails, a set of ids — accept a paste and parse it. This is one of the cheapest competence moments available and almost nobody ships it.

**A170 · mild** — No downloadable template for import. **FIX:** a sample file with the expected headers and one example row.

**A171 · mild** — Bulk delete with no undo and no confirmation naming the count. **FIX:** name the count, and prefer a reversible soft delete with an undo window over a confirm dialog.

**A172 · mild** — Import runs synchronously in the request and times out on a real file. **FIX:** queue it, show progress, notify on completion.

---

## 16. Mobile and touch (A173–A184)

**A173 · instant** — The desktop table on a phone, horizontally scrolling, with no alternative. **FIX:** decide what the mobile view of that data is. Usually a card list showing the three columns that matter, with a link to the full record. Occasionally horizontal scroll *is* right — then freeze the identifying column and say so.

**A174 · instant** — `100vh` on a mobile layout, so the bottom is under the browser chrome. **FIX:** `100dvh`, with `100vh` as the fallback. This one line fixes the most common mobile layout bug there is.

**A175 · strong** — Safe-area insets ignored, so a fixed header sits under the notch or a bottom bar under the home indicator. **FIX:** `viewport-fit=cover` plus `env(safe-area-inset-*)` padding on anything pinned to an edge.

**A176 · strong** — Fixed bottom action bar covered by the on-screen keyboard. **FIX:** the visual viewport API, or move the action into the flow when an input has focus. Test with the keyboard open — it is not the same viewport.

**A177 · strong** — Input `font-size` under 16px, so iOS zooms on focus and never zooms back. **FIX:** 16px minimum on inputs. Scale the visual size with padding, not with font size.

**A178 · strong** — Touch targets under 24×24 CSS px, or targets spaced 2px apart. **FIX:** WCAG 2.2 AA (SC 2.5.8) requires 24×24, or a 24px offset to every adjacent target. Ship 44×44 with 8px between on primary touch surfaces — that is SC 2.5.5 AAA and the Apple HIG figure — and fall back to the 24px-plus-spacing path only in dense grids, deliberately. Adjacent small targets are worse than one small target.

**A179 · strong** — Tooltips as the only carrier of information. **FIX:** there is no hover on touch. Anything a tooltip says must be reachable another way, or be genuinely supplementary.

**A180 · mild** — Custom scroll containers that break momentum and rubber-banding. **FIX:** momentum is the default on iOS 13+; `-webkit-overflow-scrolling` has been a no-op since 2019 and still parses, so it looks applied and does nothing. You break momentum by hijacking wheel or touch events, or with `overflow: hidden` on an ancestor. Use `overscroll-behavior: contain` to stop chaining and otherwise leave the platform's scrolling alone.

**A181 · mild** — Pull-to-refresh implemented badly, or the page-level one firing inside a scrollable panel. **FIX:** `overscroll-behavior-y: contain` on inner scrollers. Prefer the platform's own gesture over a custom one.

**A182 · mild** — `user-select: none` applied globally to stop accidental selection. **FIX:** apply it to the specific controls that need it. Users copy text out of apps constantly.

**A183 · mild** — A long list rendered in full on a low-memory device. **FIX:** virtualize, or paginate. A phone will kill the tab where a laptop merely stutters.

**A184 · mild** — Hover styles applied on touch, so a tapped item stays "hovered" until something else is tapped. **FIX:** `@media (hover: hover)` around hover styles.

---

## 17. Realtime and collaboration (A185–A194)

**A185 · instant** — A remote update overwrites what the user is currently typing. **FIX:** never replace a focused, dirty field from a remote change. Buffer it, and either merge on blur or show that a newer version exists with an explicit take-theirs control.

**A186 · instant** — A realtime subscription not scoped to the tenant, so one workspace receives another's events. **FIX:** authorize the subscription on the server, per channel, at connect and on every message. This is the most common realtime data leak.

**A187 · strong** — Concurrent edits resolve to silent last-write-wins. **FIX:** pick one deliberately — optimistic locking with a version, a conflict prompt, or a CRDT — and say which in `DESIGN.md`. Choosing nothing is choosing silent data loss.

**A188 · strong** — No reconnection handling, so a dropped socket means a stale screen with no indication. **FIX:** exponential-backoff reconnect, a visible connection state, and a resync on reconnect.

**A189 · strong** — Polling every second for data that changes hourly, or a websocket held open for a daily figure. **FIX:** match the mechanism to the change rate. Most "realtime" requirements are satisfied by a 30-second refetch and cost a fraction as much.

**A190 · strong** — No presence in a surface two people will have open at once. **FIX:** show who else is here. It is what stops two people doing the same work, and it is the cheapest collaboration feature there is.

**A191 · mild** — A remote change announced by a toast with no way to see what changed. **FIX:** indicate the change in place — a row highlight, a diff, a jump-to control.

**A192 · mild** — Presence colours and names reassigned on every reconnect. **FIX:** derive the colour deterministically from the user id so a person keeps their colour.

**A193 · mild** — No indication whether the view is live or a snapshot. **FIX:** say which, with a last-updated time on snapshots.

**A194 · mild** — An optimistic local update and an inbound remote update for the same record race, producing a flicker or a revert. **FIX:** reconcile by version or timestamp, not by arrival order.

---

## 18. Notifications and email (A195–A204)

**A195 · instant** — Transactional email that is the framework's default template, or unstyled HTML. **FIX:** email is a product surface. It inherits the type, colour and voice from `DESIGN.md`, and it is the surface most likely to be seen by someone who is not yet a user.

**A196 · strong** — Email sent synchronously inside the request. **FIX:** queue it. An SMTP timeout must never become a failed signup.

**A197 · strong** — Notifying the actor about their own action. **FIX:** exclude the actor. Being emailed about what you just did is the fastest route to a mail filter.

**A198 · strong** — No batching, so a busy hour produces forty emails. **FIX:** debounce per user per event type, and digest anything high-volume.

**A199 · strong** — Notification preferences that are not honoured, or a settings page of switches wired to nothing. **FIX:** wire them or remove them. An ignored preference is worse than an absent one.

**A200 · strong** — No email for the events that genuinely matter — failed payment, new sign-in, permission change, an export finishing. **FIX:** those are the emails people want; the ones about activity usually are not.

**A201 · mild** — HTML-only email with no plain-text part. **FIX:** send both. It affects deliverability as well as accessibility.

**A202 · mild** — No unsubscribe or preference link in non-transactional mail. **FIX:** include it, honour it immediately, and keep it distinct from account-critical mail. In many jurisdictions this is a legal requirement.

**A203 · mild** — A link in an email that requires login and then drops the user on the home page. **FIX:** carry the destination through the login round trip (A124).

**A204 · mild** — A badge count that never clears, or counts something different from what the panel shows. **FIX:** the badge counts exactly what opening it will resolve, and clears when it is resolved.

---

## 19. Tenancy, roles and permissions (A205–A214)

**A205 · instant** — A tenant-scoped query missing its `where`, returning every tenant's rows. **FIX:** scope at the data layer, not per call site — a repository or a row-level security policy that cannot be bypassed by forgetting. This looks perfectly correct in a single-tenant development database, which is why it reaches production.

**A206 · instant** — Switching workspace does not clear the cache, so the previous tenant's data renders under the new one's name. **FIX:** include the tenant id in every query key and reset the cache on switch.

**A207 · strong** — Roles copied from a template — `Admin / Member / Viewer` — that do not match how the organization actually works. **FIX:** derive roles from `PRODUCT.md`. Most small teams need two, and one of them is usually about billing rather than data.

**A208 · strong** — Billing permissions conflated with administrative ones. **FIX:** the person who pays and the person who administers are frequently different, and giving the finance contact write access to production data is how apps get rejected in procurement.

**A209 · strong** — Impersonation with no banner and no audit entry. **FIX:** an unmissable persistent banner naming who is impersonating whom, a hard exit, an audit record, and writes blocked or explicitly marked.

**A210 · strong** — Removing a user silently deletes or orphans their content. **FIX:** decide and state it — reassign, transfer to the workspace, or archive — and show the consequence before confirming.

**A211 · strong** — Invites with no pending state, so nobody can tell who was invited and never accepted. **FIX:** a pending list with resend and revoke, and an expiry on the invite token.

**A212 · mild** — No way to see who currently has access to a resource. **FIX:** an access list on anything shareable. "Who can see this?" is the most common question about any shared object.

**A213 · mild** — No audit log in an app where one is expected — anything with money, permissions, or regulated data. **FIX:** append-only, with actor, action, target and time. Add it early; reconstructing history later is impossible.

**A214 · mild** — No way to transfer ownership, so an owner who leaves the company strands the account. **FIX:** an explicit transfer flow, and never a single un-transferable owner.

---

## 20. AI features inside the app (A215–A224)

The previous nineteen sections describe defaults nobody overrode. This one is the inverse: a good interface copied wholesale out of a chat product into an app where nobody chats. "Decide early" does not prevent these, because a decision *was* made — to imitate.

**A215 · instant** — The sparkle glyph as the AI affordance: `✨`, or `Sparkles` from the icon set, on the button, in the nav, beside the input. **FIX:** name the action. `Summarize`, `Draft reply`, `Find similar loads`. Nielsen Norman tested the sparkle on 107 people: 16.8% read it as favourites, 16.8% as visual effects, 11.2% as new content, and not one read it as AI. It carries no meaning — and among those who have since learned it, it now means *the button that wastes your time*.

**A216 · instant** — A streaming response with no stop control. **FIX:** a stop that aborts the request, keeps the partial output, and returns focus to the input. One `AbortController`.

**A217 · instant** — The model writes to the user's data directly: edits the record, sends the mail, applies the filter. **FIX:** propose, then apply. Show the diff, name what changes, require one deliberate act to commit. A model is not an authorization boundary, and it is a worse one than a hidden button (A118).

**A218 · strong** — Text streamed token by token for output computed in one shot. **FIX:** stream what streams. Faking it adds latency to buy an aesthetic, and the cadence is wrong to anyone who uses a real chat product.

**A219 · strong** — Shimmering text as the app's generic loading state, on surfaces with no model behind them. **FIX:** shimmer now reads as *a model is producing this*. A database read gets the app's own skeleton (A61, A116).

**A220 · strong** — The AI panel cannot be closed, is not in the URL, and takes a fixed third of the viewport. **FIX:** treat it as a surface like any other — dismissable, width persisted, conversation state in the URL when it is worth linking to (A93), and absent on a viewport that cannot spare it.

**A221 · strong** — Chat is the only interface to an operation with three parameters. **FIX:** a fixed-shape operation gets a form. Natural language is the right control when the input space is genuinely open and the wrong one when the user types the same sentence every morning.

**A222 · strong** — AI output with no provenance: no citation, no source row, no *based on these 14 records*. **FIX:** name what it read. Inside your own app you own the corpus, so this is cheap. People rarely open citations, which is the point — the citation exists to make a wrong answer checkable at the moment someone doubts it.

**A223 · strong** — Output that can only be regenerated, never edited. **FIX:** the output lands in something editable. Regenerate is a slot machine; edit is a tool.

**A224 · strong** — The AI feature has no failure states. **FIX:** five, each with its own copy and recovery: rate limit, timeout, refusal, empty result, and output that will not parse. This is `states.md` applied to the surface with the widest failure set in the app.

---

## The instant list, for a fast pass

If you have time for one sweep, these carry the most signal per minute:

**Core (24):** A1, A2, A14, A15, A18, A24, A25, A43, A44, A45, A46, A61, A62, A63, A64, A75, A76, A85, A86, A93, A100, A101, A102, A109

**Engineering (3):** A117, A118, A119

**AI features (3),** if the app has any: A215, A216, A217

**Surface-specific (16)** — check the ones your app actually has: A123, A124 (auth) · A141, A142, A143 (billing) · A153, A154 (uploads) · A163, A164 (import) · A173, A174 (mobile) · A185, A186 (realtime) · A195 (email) · A205, A206 (tenancy)

## Sources

Nielsen Norman Group on error message guidelines, form design and the ten usability heuristics · WCAG 2.2 SC 1.4.1, 2.4.7, 3.3.1, 3.3.3 · WAI-ARIA Authoring Practices for dialog, combobox, grid and menu patterns · Vercel Web Interface Guidelines · Vercel React Best Practices (`async-*`, `bundle-*`, `server-auth-actions`) · MDN on `autocomplete`, `inputmode`, `<dialog>` and `font-variant-numeric` · web.dev on Cumulative Layout Shift and skeleton screens · `stop-design-slop/references/` for the page-layer catalogue this file deliberately does not duplicate
