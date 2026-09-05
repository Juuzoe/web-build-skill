# Responsive: what mobile means for an app

Phase 2 and 4. Tell list at A173–A184.

**A site reflows. An app re-decides.** Reflowing a marketing page to a narrow column mostly works, because a page is a document and a document has one column at heart. An app is a set of dense, simultaneous surfaces, and squeezing them produces something technically responsive and practically unusable: a nine-column table scrolling sideways, a filter panel three taps deep, a primary action under the keyboard.

The question is never "how does this layout shrink". It is **"what is this app for, on a phone?"** — and the honest answer is usually a subset.

---

## 1. Decide the mobile job first

In `PRODUCT.md`, per screen, one line: what a user does here on a phone.

For most tools the answer is one of:

| Mobile job | Consequence |
|---|---|
| **Check** — read a status, see what changed | Read-only view, no filters, no bulk. Ship three routes well |
| **Act on one thing** — approve, reassign, respond | Deep-link straight to the item, one primary action, no navigation |
| **Capture** — photo, scan, note, location | Camera and input are the whole screen; everything else is elsewhere |
| **Full parity** — genuinely all of it | Rare, expensive, and usually a claim rather than a decision |

Choosing "check" for a dispatch board and building those three routes properly beats building nine badly (A13). **Say which you chose.** A phone experience that is a shrunken desktop is a decision nobody made.

---

## 2. Breakpoints from content, not from devices

Device widths are a moving target and always have been. Add a breakpoint at the width where **the layout actually breaks** — measure it by narrowing the window until something is wrong, then set the value there.

A useful default set, named for what changes rather than for a phone:

```css
/* Custom properties are NOT allowed in a media-query prelude — `@media (min-width: var(--bp))`
   is invalid and the whole query is dropped. Use @custom-media, a build-time variable, or just
   write the number. These names are for the design conversation. */
@custom-media --compact (min-width: 40rem);   /* 640px  single column below this */
@custom-media --medium  (min-width: 56rem);   /* 896px  sidebar appears */
@custom-media --wide    (min-width: 80rem);   /* 1280px detail panel beside the list */
```

Three is usually enough for an app. Six means the layout is being patched at each width rather than designed.

**Prefer intrinsic layout to breakpoints.** Most responsive behaviour needs no media query at all:

```css
/* min() is load-bearing: a bare minmax(18rem, 1fr) track does not shrink below 18rem, so it
   overflows a 320px phone with page padding, or any container narrower than the floor. */
.grid  { grid-template-columns: repeat(auto-fit, minmax(min(18rem, 100%), 1fr)); }
.split { flex-wrap: wrap; }  /* with a min-width on the children */
.stack > * + * { margin-block-start: var(--sp-4); }
```

**Container queries for components.** A component does not know the viewport; it knows its own box. A card in a sidebar and the same card in a main column should differ by container width, not by page width — which is the whole reason a media-query-based component breaks the moment it is reused somewhere narrower.

```css
.panel { container-type: inline-size; }
@container (min-width: 30rem) { .row { grid-template-columns: 1fr auto auto; } }
```

---

## 3. Tables on a phone

The single biggest app-specific responsive decision (A173). Four honest options:

| Option | When |
|---|---|
| **Card list** — the 3 columns that matter, tap for the full record | Default for most tools. The user is scanning, not comparing |
| **Horizontal scroll with a frozen identifying column** | When the user genuinely compares across columns. Freeze column one or the rows are meaningless |
| **Column priority** — drop columns as width shrinks, in a stated order | Good middle ground; state the order in `DESIGN.md ## Tables` |
| **Not on mobile** — link to the desktop view or an export | Legitimate when the answer to §1 is "check" and this table is not part of checking |

What is not an option: nine columns scrolling sideways with no frozen column, which is every one of them illegible at once.

---

## 4. The mobile-specific mechanics

These are where responsive layouts actually fail in production, and none of them appear when resizing a desktop browser.

**`100dvh`, not `100vh`** (A174). `vh` is the *largest* viewport, so a `100vh` layout is taller than the visible area while the browser chrome is showing. `dvh` tracks the visible viewport. Use `100vh` only as a fallback line above it.

**Safe-area insets** (A175). Anything pinned to an edge needs padding for the notch and the home indicator:

```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content">
```
```css
.app-bar    { padding-block-start: env(safe-area-inset-top); }
.bottom-bar { padding-block-end: max(var(--sp-4), env(safe-area-inset-bottom)); }
```

**The keyboard is not part of the viewport** (A176). A fixed bottom action bar is covered when the keyboard opens. The declarative fix comes first: `interactive-widget=resizes-content` in the viewport meta makes the layout viewport shrink for the keyboard and removes the need for any JS. Where that is not enough, use the visual viewport API, or move the action into normal flow while an input is focused:

```js
visualViewport?.addEventListener('resize', () => {
  document.documentElement.style.setProperty('--vv-height', `${visualViewport.height}px`)
})
```

**16px minimum on inputs** (A177). Below it, iOS zooms on focus and does not zoom back. Scale the visual size with padding.

**Hover styles behind a query** (A184), or a tapped element stays "hovered":

```css
@media (hover: hover) and (pointer: fine) {
  .row:hover { background: var(--surface-2); }
}
```

`hover` and `pointer` describe the **primary** pointer only. A Windows touch laptop reports
`pointer: fine` and `hover: hover` because the trackpad is primary, plus `any-pointer: coarse` — so
this query is true there and the finger still gets a stuck hover. Where a surface must serve both,
gate *sizing* on `any-pointer: coarse` and keep the hover query for *styling*.

**`overscroll-behavior: contain`** on inner scrollers, so scrolling a panel does not scroll the page behind it or trigger pull-to-refresh (A181).

**24×24 CSS px minimum** (WCAG 2.2 AA, SC 2.5.8), or a 24px offset to every adjacent target. Ship **44×44 with 8px between** on primary touch surfaces — SC 2.5.5 AAA and the Apple HIG figure. Adjacent small targets are worse than one small target (A178).

---

## 5. Input and pointer, not "mobile"

Screen size and input method are different axes, and conflating them is why touch laptops and desktop-sized tablets break. Query the capability:

```css
@media (pointer: coarse) { /* bigger targets, no hover-dependence */ }
@media (hover: none)     { /* every hover affordance needs another path */ }
```

A 1280px window with a touchscreen needs coarse targets and a desktop layout. A 700px desktop browser window needs fine targets and a compact layout. Width alone tells you neither.

---

## 6. Testing

Resizing the desktop browser tests one thing: reflow. It does not test the keyboard, the safe area, momentum scroll, touch targets, the URL bar collapsing, or memory. Do these:

- [ ] A real phone, or device emulation with CPU throttling — not a narrow desktop window
- [ ] The primary mobile job from §1, completed end to end
- [ ] Every form with the keyboard **open**: is the submit reachable, is the focused field visible
- [ ] Landscape, where the vertical space is a third of what you designed for
- [ ] A device with a notch and a home indicator
- [ ] The longest realistic string in the narrowest cell
- [ ] Rotate mid-flow: is state preserved
- [ ] **Zoomed to 200%** (SC 1.4.4) and at a **320px-equivalent viewport** (SC 1.4.10 Reflow: no two-dimensional scrolling). These are the two normative tests. An OS text-size check is not one of them — iOS Dynamic Type does not resize Safari web content by default, so it passes trivially and proves nothing
- [ ] Safari on iOS specifically — `dvh`, `<dialog>`, date inputs and scroll behaviour all differ

---

## 7. What does not change

Responsive is not permission to drop the floor. On every width:

- Focus stays visible, and the tab order still matches the visual order.
- Contrast is unchanged — a muted grey that passed at desktop still has to pass.
- Every state from `states.md` still exists. Empty, error and offline are *more* likely on a phone, not less.
- The URL still holds the view state (A93), so a link sent from a phone opens the same thing on a desktop.
- Nothing becomes hover-only.

**Mobile-first is a CSS technique, not a product strategy.** Writing the narrow styles first and layering wider ones on is good practice because it defaults to the simpler layout. It does not answer §1, and §1 is the decision that matters.
