# Motion in an app

Phase 3 and 5. App motion is a different discipline from landing-page motion, and applying the landing-page kind to an app is one of the clearer generated-app tells.

**The difference:** a landing page is watched once, so motion there can be spectacle. An app is used four hundred times a day, so every animation is paid for four hundred times. Motion that delights on the first view is an obstruction on the fortieth. In an app, motion has one job — to keep the user oriented while something changes — and any motion not doing that job is costing time.

---

## 1. The decision: does this move at all?

Animate only when one of these is true:

1. **Feedback** — the interface acknowledges an input. A button press, a toggle, a row selecting.
2. **State change** — something appeared, disappeared, or moved, and the user must not lose track of it.
3. **Spatial continuity** — a thing came from somewhere and is going back there. A popover from its trigger, a row into a detail view.
4. **Preventing a jarring cut** — a layout shift that would otherwise be a flash.

If none applies, do not animate. "It looks nice" plus "the user will see it four hundred times" equals no.

**Never animate keyboard-initiated actions.** A user driving the app from the keyboard is moving faster than your 200ms transition, and every one of them is a wait. `Cmd+K` opens instantly. `Escape` closes instantly. This single rule is most of what separates a tool that feels fast from one that feels syrupy.

---

## 2. The values

All from the token layer (`tokens.md`), never inline.

```css
--ease:      cubic-bezier(0.23, 1, 0.32, 1);   /* strong ease-out */
--dur-fast:  90ms;    /* press feedback, hover */
--dur:       140ms;   /* most transitions */
--dur-slow:  220ms;   /* dialogs, drawers, anything crossing the screen */

@media (prefers-reduced-motion: reduce) {
  /* 0.01ms, never 0ms: a zero-duration transition never fires `transitionend`, so anything
     that unmounts or advances state on that event hangs forever. */
  :root { --dur-fast: 0.01ms; --dur: 0.01ms; --dur-slow: 0.01ms; }
}
```

**Under 200ms for anything routine.** Motion research puts the threshold of "instant" around 100ms and "responsive" around 200-300ms; an app's interactions live at the fast end because they repeat.

**Ease-out for entering and for everything the user initiated.** It starts fast and settles, which reads as responsive. **Never `ease-in` on UI** — it starts slow, which reads as lag no matter how short the duration. `ease-in-out` is for something moving through and out, which in an app is almost nothing.

**The CSS keywords are weak.** `ease-out` is a mild curve; a custom cubic-bezier with a strong initial slope reads as decisive where the built-in reads as mushy. One house curve for the whole app.

**Token overrides cover only what your own code authored with tokens.** They do nothing for
`@keyframes`, because `animation-duration` does not read `--dur` unless every author wrote
`animation-duration: var(--dur)` — and the two commonest app animations, the skeleton pulse and the
spinner, are keyframe-based. Pair the tokens with a blanket reset:

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
  /* view transitions ignore the preference by default — the UA cross-fade runs regardless */
  ::view-transition-group(*), ::view-transition-old(*), ::view-transition-new(*) {
    animation: none !important;
  }
}
```

Reduced motion means *reduced*, not *removed*: keep the opacity and colour changes that carry
meaning and drop the movement. That is why the blanket reset zeroes duration rather than setting
`animation: none` on everything — and why a `--dur-fade` that stays non-zero is worth keeping
separate from the transform-carrying durations.

---

## 3. Animate only `transform` and `opacity`

These two are the only properties the compositor can animate without layout or paint. Everything else — `width`, `height`, `top`, `left`, `margin`, `padding`, `font-size` — forces layout on every frame and drops frames on a mid-range phone.

```css
/* no */   transition: height 200ms;                        /* layout, every frame, whole page */
/* yes */  transform: scaleY(...)                           /* compositor only */
/* accepted, with a reason */  grid-template-rows: 0fr → 1fr
```

Be honest about the exception: `grid-template-rows`, `max-height` and height collapse all run layout
every frame, which is what this section forbids. They are accepted because the animating subtree is
small and isolated — put `contain: layout paint` on it and the cost stops at that subtree. Do not
use them on a long list. `interpolate-size: allow-keywords` with `height: auto` is the modern answer
where support allows. `filter`, `backdrop-filter` and `clip-path` are also composited in Chrome and
Firefox, so the two-property rule is a default, not a boundary.

**`will-change` is a last resort**, applied just before the animation and removed after. Left on permanently it costs memory on every element that has it.

---

## 4. The specific interactions

### Press
```css
button:active { transform: scale(0.97); transition-duration: var(--dur-fast); }
```
One line, and it is the single largest perceived-responsiveness win in the whole file. Skipping it is why generated UIs feel dead under a finger.

### Enter and exit
Never from `scale(0)` — it reads as a cartoon. Start at `scale(0.96)` with `opacity: 0`. Exit is
faster than enter, usually about two-thirds the duration: the user has already decided, and waiting
for a dismissal is worse than waiting for an appearance.

**For anything in the top layer — `<dialog>`, `popover` — a plain transition silently does nothing,**
because the element enters from `display: none` and discrete properties do not transition without
being told to:

```css
dialog { transition: opacity var(--dur), transform var(--dur),
                     display var(--dur) allow-discrete, overlay var(--dur) allow-discrete; }
@starting-style { dialog[open] { opacity: 0; transform: scale(0.96); } }
```

The `overlay` line is not optional: without it the element leaves the top layer immediately and the
exit animation is cut off. And any handler that unmounts on `transitionend` needs a timeout fallback,
because under reduced motion the event may never arrive.

### Popovers, menus, tooltips
Scale from their **trigger's** origin, so the spatial relationship is legible:
```css
.popover { transform-origin: var(--anchor-origin); }   /* set from the trigger's position */
```
Modals are the exception — they are centered and unanchored, so they scale from their own center.

### Small moves that separate crafted from default
- **Exit back to the trigger.** A popover or menu that grew from its trigger shrinks back into it.
  Fading out toward the centre breaks the spatial story the entrance told.
- **New state in while the old one leaves.** Overlap the two (crossfade) rather than out-then-in,
  which doubles the wait.
- **Icon swaps crossfade with scale and blur.** Copy → check: the old icon goes to `scale(0.8)`,
  `blur(2px)`, `opacity: 0` while the new one comes in from the same, about 150 ms. Never a hard swap.
- **Reveals use a mask, not a slide.** `clip-path` or `mask-image` for reveals and colour changes
  that should feel like the surface changing, not an object moving.
- **Rubber-band past drag boundaries.** Past the edge, move a fraction of the pointer distance
  (≈0.2, decreasing) and spring back on release. A hard stop feels broken.
- **Shared objects keep their identity.** When the same object moves between two layouts, animate
  it as one element: Motion's `layoutId`, or the same `view-transition-name` on both.
- **No spring bounce on everyday transitions.** Bounce belongs to physical, user-thrown objects (a
  released drag, a flicked sheet). On dialogs, menus and toasts it reads as toy-like.
- **Frequency of use sets the budget.** The more often an interaction happens, the less it
  animates. Emil Kowalski's rule is §1 of this file in one line.

**Marketing pages differ, on purpose.** A page seen once can afford dropdowns at 150–250 ms,
entrances staggered ~30 ms per row, and arcs on moving objects (charles.unemployed's motion rules,
TikTok, 2026). In the app, keep this file's numbers. For motion work beyond these defaults, use
Emil Kowalski's skills if installed: `animate` to build, `review-animations` to audit, `gestures`
for drag and sheets.

### Rows and list changes
- **Appearing rows:** fade in, no slide, no stagger. A staggered list is charming once and slow forever.
- **Removed rows:** collapse the height so the list does not jump, then remove. Or, better, keep the row with an undo affordance for a few seconds and remove it silently after (A78).
- **Remote updates:** a brief background flash on the changed row, so the user notices without the row moving.
- **Reordering:** the FLIP technique, or the View Transitions API. If you cannot do it smoothly, do it instantly — a janky reorder is worse than an instant one.

### Loading
Skeletons may pulse, gently, and must not under reduced motion. A shimmer sweep across every surface is decoration, not information (A116). Nothing at all under ~200ms.

### Route changes
Usually nothing. An app navigated forty times an hour should not animate its navigations; the perceived cost compounds. Where a transition genuinely aids orientation — a detail view expanding from its row — use the View Transitions API. Same-document needs `document.startViewTransition()`; only cross-document is declarative, via `@view-transition { navigation: auto }`. **It does not respect reduced motion**: the UA default cross-fade runs regardless, so you must disable it yourself in the block above. A reader who assumes otherwise ships motion to exactly the users who asked for none.

---

## 5. What not to do in an app

The landing-page vocabulary, applied to a tool:

- **Scroll-triggered reveals** on app content. Content that fades in as you scroll a data table is content you cannot scan.
- **Parallax** anywhere in an app.
- **Ambient loops** — floating orbs, gradient drift, particles. They cost battery continuously and inform nothing.
- **Count-up numbers** on metrics. A number that animates to its value cannot be read while it does so, and it is read four hundred times.
- **Staggered entrance** on every list.
- **Hover-scale on cards.** Combined with the shadow it is the most-copied hover in existence.
- **Animated page-load sequences** in a tool people open forty times a day.
- **Marquees, typewriter text, animated gradients on buttons.**

Each of these is legitimate somewhere. None of them is legitimate on a surface someone works in.

---

## 6. Motion as feedback for slowness

The most valuable motion in an app is not decorative — it is the motion that hides latency:

- **Optimistic updates** (`data-layer.md` §3) remove the wait entirely, which beats any animation of the wait.
- **Press feedback within 100ms** tells the user the input registered even when the result takes 400ms. Without it they click twice.
- **Progress that reflects reality.** A determinate bar that is accurate is worth more than any spinner. A fake progress bar that stalls at 90% is worse than none.
- **Skeletons at the real shape** make the wait feel shorter because the eye starts parsing the layout before the data lands.

If an interaction feels slow, look at these four before reaching for an animation. Motion cannot make a slow app fast; it can only make a fast app legible.

---

## 7. The check

- [ ] Every animation is under 200ms unless it crosses the screen
- [ ] One house easing curve, from the token layer, no inline durations
- [ ] Only `transform` and `opacity` animate
- [ ] `prefers-reduced-motion` handled at the token layer, verified by toggling the OS setting
- [ ] Keyboard-initiated actions are instant
- [ ] No ambient, scroll-triggered, or count-up motion anywhere in the app
- [ ] Press feedback on every button
- [ ] Tested on a mid-tier phone with 4× CPU throttling, not on the laptop

The last one catches what the others miss. Motion that is imperceptible on a development machine is where the frame drops live.
