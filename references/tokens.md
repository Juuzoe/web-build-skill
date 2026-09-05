# The token layer: making defaults unreachable

Phase 1. One commit. Before any component.

**The central move: delete the framework's defaults rather than override them.** Overriding leaves `bg-blue-500` resolving to blue. Deleting makes it fail. The difference matters because at 11pm on a Thursday, someone reaches for a shortcut — and the only reliable way to stop that is to make the shortcut not work.

Renaming `zinc` to `neutral` changes nothing perceptual. Deleting the ramp changes everything downstream.

---

## 1. Delete the palette

### Tailwind v4

```css
/* app.css */
@import "tailwindcss";

@theme {
  /* Wipe every default namespace, then define only what DESIGN.md names. */
  --color-*: initial;
  --font-*: initial;
  --radius-*: initial;
  --shadow-*: initial;

  --color-bg:        #0E0F0D;
  --color-surface:   #171815;
  --color-text:      #EDEEE9;
  --color-muted:     #9A9C93;
  --color-border:    #2A2C27;
  --color-accent:    #C8FF4D;
  --color-danger:    #FF6B5A;
  /* ... */
}
```

After `--color-*: initial`, `bg-blue-500` produces no class. That is the whole mechanism.

### Tailwind v3

`colors:` replaces; `extend.colors:` merges. Use the first.

```js
// tailwind.config.js
const colors = require('tailwindcss/colors')

module.exports = {
  theme: {
    colors: {                        // NOT extend.colors — this replaces the palette
      transparent: 'transparent',
      current: 'currentColor',
      bg:      'var(--bg)',
      surface: 'var(--surface)',
      text:    'var(--text)',
      muted:   'var(--muted)',
      border:  'var(--border)',
      accent:  'var(--accent)',
      danger:  'var(--danger)',
    },
    borderRadius: { none: '0', DEFAULT: 'var(--radius)', full: '9999px' },
    fontFamily:   { display: ['var(--font-display)'], sans: ['var(--font-text)'], mono: ['var(--font-mono)'] },
    extend: {},                      // extend stays empty until something needs it
  },
}
```

Note `borderRadius` and `fontFamily` are also replaced, not extended. A single radius token applied to buttons, cards, inputs and images alike is one of the strongest coherence signals available, and it is free.

### shadcn/ui

The install writes a full variable block. **Overwrite all of it in the same commit as the install** — including `--radius`, which defaults to `0.625rem` and is visible at a glance to anyone who has seen another shadcn app.

Since the Tailwind v4 rewrite the init writes **OKLCH color functions**, not space-separated HSL
triplets, and `@theme inline` consumes them directly rather than wrapping them in `hsl()`. The stock
palette is achromatic — `oklch(L 0 0)`, chroma exactly zero — on every variable except
`--destructive` and the five `--chart-*` ramps. Chroma-zero neutrals next to one saturated red is
itself the fingerprint; see A109.

```css
:root {
  --background: oklch(0.14 0.01 96);   /* every one of these gets a value from DESIGN.md */
  --foreground:  oklch(0.93 0.01 96);
  --card:        oklch(0.18 0.01 96);
  --popover:     oklch(0.18 0.01 96);
  --primary:     oklch(0.90 0.20 118);
  --secondary:   oklch(0.24 0.01 96);
  --muted:       oklch(0.24 0.01 96);
  --accent:      oklch(0.90 0.20 118);
  --destructive: oklch(0.64 0.21 25);
  --border:      oklch(0.28 0.01 96);
  --input:       oklch(0.28 0.01 96);
  --ring:        oklch(0.90 0.20 118);   /* the stock --ring is a dead giveaway */
  --radius:      0.125rem;               /* whatever DESIGN.md says; never 0.625rem */
  /* and every --chart-* and --sidebar-* the init wrote, or delete them */
}
```

Then edit the components you install. shadcn hands you the source precisely so you can change it; leaving it untouched forfeits the only advantage it has over a component kit.

### Vanilla CSS

Custom properties on `:root`, and a lint rule that fails on a raw hex outside the token block. See §7.

---

## 2. What the token layer contains

Every value in `DESIGN.md`, and nothing that is not in `DESIGN.md`.

```css
:root {
  /* Type */
  --font-display: 'Family', <fallback stack>;
  --font-text:    'Family', <fallback stack>;
  --font-mono:    'Family', ui-monospace, monospace;

  --text-xs:   0.75rem;    --text-sm:  0.875rem;   --text-base: 1rem;
  --text-lg:   1.25rem;    --text-xl:  1.563rem;   --text-2xl:  1.953rem;
  --text-3xl:  2.441rem;   --text-4xl: 3.052rem;   /* ratio from DESIGN.md */

  --leading-tight: 1.15;   --leading-body: 1.55;
  --tracking-display: -0.02em;  --tracking-body: 0;  --tracking-caps: 0.06em;
  --measure: 68ch;

  /* Colour — see §3 for the derivation */
  --bg: …;         --surface: …;      --surface-2: …;
  --text: …;       --text-2: …;       --text-muted: …;
  --border: …;     --border-strong: …;
  --accent: …;     --accent-fg: …;
  --ok: …;         --warn: …;         --danger: …;
  --focus: var(--accent);

  /* Geometry */
  --radius: …;                        /* one value, everywhere */
  --border-w: 1px;

  /* Elevation — three or four levels, each with a stated job */
  --elev-0: none;                                    /* base: border only */
  --elev-1: 0 1px 2px rgb(0 0 0 / 0.06);             /* raised: cards that float */
  --elev-2: 0 8px 24px -8px rgb(0 0 0 / 0.18);       /* overlay: dialogs, popovers */

  /* Space — one scale, no off-scale values anywhere */
  --sp-1: 4px;  --sp-2: 8px;  --sp-3: 12px; --sp-4: 16px;
  --sp-5: 24px; --sp-6: 32px; --sp-7: 48px; --sp-8: 64px; --sp-9: 96px;

  /* Density — app-specific. ONE token, overridden by mode below. Never two side by side. */
  --row-h:   44px;
  --cell-px: var(--sp-3);

  /* Motion */
  --ease: cubic-bezier(0.23, 1, 0.32, 1);
  --dur-fast: 120ms;  --dur: 180ms;  --dur-slow: 280ms;

  /* Layers — semantic, never 9999 */
  --z-dropdown: 10; --z-sticky: 20; --z-overlay: 30; --z-modal: 40; --z-toast: 50; --z-tooltip: 60;
}

[data-density="compact"] { --row-h: 32px; --cell-px: var(--sp-2); }

@media (prefers-reduced-motion: reduce) {
  /* 0.01ms, NOT 0ms — see below */
  :root { --dur-fast: 0.01ms; --dur: 0.01ms; --dur-slow: 0.01ms; }
}
```

Two details worth keeping:

- **Reduced motion handled at the token layer** turns one media query into app-wide compliance, instead of a `prefers-reduced-motion` block per component that someone will forget.
- **`0.01ms`, never `0ms`.** A transition with zero combined duration does not run and therefore never fires `transitionend`. Anything that unmounts an element, advances a state machine or resolves a promise on that event hangs forever — a dialog that will not close, a toast that never clears. It reproduces only on machines with reduced motion enabled, which is why it ships. `0.01ms` is visually instantaneous and still fires.
- **Semantic z-index.** `--z-modal: 40` is legible; `z-index: 9999` is an admission that nobody knows what is on top.

---

## 2a. Two tiers, and the wall between them

The layer in §2 is one tier: `--bg` holds a literal. That cannot be themed. A second theme — dark, a
customer brand, high contrast — means redeclaring all forty tokens.

Split it in two, in the same file.

**Tier 1, primitives.** The raw ramp, named for what it *is*. No component ever references one.

```css
--c-ink-900:  oklch(18% 0.012 96);
--c-ink-100:  oklch(93% 0.008 96);
--c-lime-500: oklch(86% 0.180 118);
```

**Tier 2, semantics.** The role, named for what it *does*. The only names a component may write.

```css
--bg:     var(--c-ink-900);
--text:   var(--c-ink-100);
--accent: var(--c-lime-500);
--focus:  var(--c-lime-500);
```

Two rules, both load-bearing:

1. **A semantic token never names its value.** `--color-blue-primary` dies the day the brand goes
   green, and it will go green. Use `--accent`, `--bg-raised`, `--border-strong`, `--text-muted`. If
   you cannot name the role, you do not have a role — you have a one-off.
2. **A primitive never names a role.** `--c-lime-500`, not `--c-accent-500`. Tier 1 is a paint chart
   with no opinions.

A theme rebinds tier 2 and never touches a component. That is the whole payoff.

**Do not open a third tier.** Component tokens (`--btn-bg`, `--table-row-h`) exist in Spectrum and
Material 3 because those systems ship to thousands of consumers who cannot edit the component
source. You can edit the component source. Every tier-3 token is one more that every future theme
must also define, and that is how a 40-token system becomes a 900-token system nobody can change.

## 2b. Modes

**A mode changes a token's value. It never changes which token a component reads.** Break this once
and every mode after it costs a full pass over every component. This is why §2 declares one
`--row-h` and overrides it, rather than shipping `--row-h` and `--row-h-compact` side by side: the
table writes `height: var(--row-h)` and has never heard of density.

Modes are independent attributes on the root, not a combinatorial set of theme names:

```html
<html data-theme="dark" data-brand="northwind" data-density="compact">
```

```css
[data-brand="northwind"] { --c-accent-500: oklch(62% 0.14 258); }               /* swaps a primitive */
[data-theme="dark"]      { --bg: var(--c-ink-900); --text: var(--c-ink-100); }  /* rebinds semantics */
[data-density="compact"] { --row-h: 32px; --cell-px: var(--sp-2); }             /* overrides geometry */
```

Three brands x two themes x two densities is seven blocks, not twelve. `.theme-dark-compact` is the
shape that multiplies.

Cap them. Two themes, one density toggle, and brands only when a customer is paying for one. Every
mode is a full pass in `verify.md`, and an untested mode is worse than an absent one.

---

## 3. Reduced derivation

Use `stop-design-slop/references/derivation.md` when it is available — it carries the full OKLCH ramp construction, the APCA contrast solve, type scoring and pairing gates. What follows is the minimum that ships without it.

### Colour

**Source the hue from the project's own material, not from a preference.** The domain's artifacts, the brand's existing assets, the physical objects the work involves. A hue chosen because it looks nice converges; a hue sampled from the thing itself does not, because the thing itself is not shared.

Then:

1. **Pick one accent hue.** Chroma under about 0.16 in OKLCH unless the direction genuinely calls for a shout. High chroma at large surface area is the "AI purple glow" mechanism.
2. **Build neutrals tinted toward that hue** — 0.005 to 0.015 chroma. Untinted gray next to a saturated accent looks dirty; tinted neutrals look intentional and cost nothing.
3. **No pure `#000` or `#fff`.** Off-black and off-white, always. Pure black has no shadow left to give, and pure white on a screen is a wall.
4. **Solve contrast, do not eyeball it.** Body text at 4.5:1 minimum against its actual background, large text at 3:1, and the focus ring at 3:1 against *both* the element and the surface behind it. Compute it; the failure mode is muted gray on tinted near-white, which passes the eye and fails the meter.
5. **Accent appears in a listed set of roles and nowhere else.** Write the list in `DESIGN.md`. An accent used everywhere is a background.
6. **Dark mode is a derivation, not an inversion** (A114). Elevation goes lighter rather than shadowed, accents desaturate 10 to 20%, text goes off-white not white.

### Type

- **Two families, three at most:** display, text, and mono where the app shows data. One family in several weights is a legitimate and often better answer.
- **Pair on a contrast axis** — serif with sans, geometric with humanist. Two similar-but-not-identical sans faces read as a mistake.
- **A ratio, not a list of sizes.** 1.2 for dense tools, 1.25 for general apps, 1.333 for editorial. Generate the scale from a base of 16px.
- **Avoid the reflex defaults.** Inter, and the AI-favourite serifs (Fraunces, Instrument Serif, Playfair) as automatic choices. Each is a good typeface and each is currently a signature. If one is genuinely right for the brief, use it and note in `DESIGN.md` that you chose it deliberately.
- **Set the details once, in the token layer:** `--measure: 68ch` on prose, tracking that tightens as size increases, `text-wrap: balance` on headings and `pretty` on paragraphs.

### Space and radius

- One scale, derived from the type base. No off-scale values anywhere in the app.
- Within-group gaps small (≤ `--sp-4`), between-section gaps large (≥ `--sp-8`). Differentiated spacing is what makes grouping legible at squint distance; one uniform gap everywhere is the flat, ungrouped look.
- **One radius.** Applied to buttons, cards, inputs and images alike. Mixed radii read as accidental. `0` is a strong, valid choice; `0.625rem` is the shadcn default and reads as one.

---

## 4. The app-specific token blocks

These do not appear in page-oriented design systems and they are where app coherence comes from.

**Density.** *One* row-height token, overridden under a `[data-density]` attribute — not two named tokens side by side. Two co-existing tokens push the mode decision into every consumer, so each table, row and cell has to branch on which one to read, and a third density means a three-way branch at every call site. One token that changes value is the same mechanism the duration and elevation scales already use. Persist the choice per user if `DESIGN.md` calls for a toggle, and never scatter `py-2` and `py-3` through the tables.

**Elevation.** Three or four levels, each with a stated job. Nothing in the app renders a shadow that is not on the scale (A110). This single rule eliminates the five-different-shadows problem before it starts.

**Status.** Every status gets a colour token *and* a second channel — a glyph, a word, a fill, a position (A111). Define the pairs in the token layer so a status can never be rendered as colour alone:

```css
--status-ok:      var(--ok);       /* + check glyph  + "Delivered" */
--status-warn:    var(--warn);     /* + clock glyph  + "Pending"   */
--status-danger:  var(--danger);   /* + alert glyph  + "Failed"    */
```

**Focus.** `--focus` is its own token, defaulting to the accent but separable — some accents fail contrast against some surfaces and need a dedicated ring colour.

---

## 5. Fonts, loaded correctly

- Self-host, or use the framework's font module (`next/font`). Both eliminate the render-blocking round trip to a third party and the layout shift that comes with it.
- `font-display: swap`, with a fallback stack whose metrics are adjusted (`size-adjust`, `ascent-override`) so the swap does not reflow.
- Subset to the characters you use. A display face loaded at four weights for two headings is a real and pointless cost.
- Variable fonts where available: one file, every weight.

---

## 6. Dark mode

Decide in phase 1, not phase 6. Retrofitting is a rewrite of the colour layer.

```css
:root { color-scheme: light; /* every light token defined here */ }

/* System preference, unless the user explicitly chose light */
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) { color-scheme: dark; /* dark tokens */ }
}

/* The explicit toggle — must live OUTSIDE the media query */
:root[data-theme="dark"] { color-scheme: dark; /* dark tokens */ }
```

⚠ **Do not nest the media query inside the `[data-theme="dark"]` selector.** A nested `@media`
hoists, so the rule only applies when the query matches — meaning a user on a light OS who clicks
your dark toggle gets `data-theme="dark"` and no dark tokens at all. The failure is asymmetric and
therefore easy to miss: the light override works, the dark one is dead, for exactly the users who
went looking for the toggle.

Three rules: never define a colour only inside a media query; set `color-scheme` in **both** dark
branches so form controls, scrollbars and the canvas follow; and derive the dark palette rather than
inverting it.

---

## 7. The lint that keeps it true

The token layer decays without enforcement. One grep in CI does most of the work:

```bash
# Raw hex outside the token file
rg -n '#[0-9a-fA-F]{3,8}\b' --glob '!**/tokens.css' --glob '!**/*.svg' src/

# Framework palette classes that should no longer resolve
rg -n '\b(bg|text|border|ring)-(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-[0-9]{2,3}\b' src/

# Off-scale spacing and arbitrary values
rg -n '\[[0-9]+px\]' src/

# Escape hatches that mean the system was bypassed
rg -n 'z-index:\s*9{3,}|!important' src/

# shadcn defaults left untouched
rg -n -- '--radius:\s*0\.5rem' src/
```

Run them at the end of phase 1 (they should be empty by construction) and again in phase 7. A hit is not a style opinion — it is a component that will not follow a token change, which means the design system has a hole in it exactly where someone was in a hurry.
