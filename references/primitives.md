# Primitives: the eight components, specified

Phase 3. `states.md` says a primitive is not done until all eight states exist. This file says what each primitive's API and behaviour actually is, so "build a button" is not forty small decisions made at speed.

**Build only what the app touches.** Most apps need these eight. A ninth is a real decision; a design system for one screen is its own slop.

Two rules bind every primitive here:

1. **Every visual value is a token.** Not one hex, not one arbitrary px, in any of these files.
2. **The states are part of the API, not a styling afterthought.** If the caller can render the component in an impossible state, the API is wrong.

---

## 1. Button

The most-used and most-underspecified component in every app.

```tsx
type BaseButton = {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  size?: 'sm' | 'md'
  loading?: boolean
  icon?: ReactNode
  iconPosition?: 'start' | 'end'
}

// The reason is not optional when disabled is true. Enforced by the type rather than by a lint
// rule nobody wrote: a disabled control with no reason is exactly the impossible state rule 2
// forbids, so make it unrepresentable.
type ButtonProps = BaseButton
  & ({ disabled?: false; disabledReason?: never } | { disabled: true; disabledReason: string })
  & ButtonHTMLAttributes<HTMLButtonElement>
```

**Default `type="button"`.** A `<button>` with no `type` attribute is `type="submit"` per the HTML
spec, so every un-typed button inside a `<form>` submits it. Destructure `type = 'button'` in the
primitive and make callers opt into `'submit'` explicitly. One line, and it removes the single most
common React button defect there is.

**Four variants, not eight.** Primary (one per surface), secondary, ghost, danger. Every extra variant is a decision the caller now has to make on every use, and the answer will be inconsistent.

**Loading preserves width.** The single most-skipped detail. Hide the label with `opacity: 0` under
an absolutely positioned indicator, so the button does not shrink and shift everything after it:

```tsx
<button type={type} className="relative" disabled={disabled || loading} aria-busy={loading}>
  <span className={loading ? 'opacity-0' : undefined}>{children}</span>
  {loading && <Spinner className="absolute inset-0 m-auto" aria-hidden />}
</button>
```

**`opacity-0`, never `visibility: hidden` (Tailwind's `invisible`).** Both reserve layout, but a
`visibility: hidden` subtree is excluded from the accessible name computation, so the button's name
goes empty for the whole request and a screen reader announces a bare "button" at the exact moment
the user needs to know what they fired. `opacity: 0` stays in the accessibility tree. `aria-busy`
alone is not reliably announced on a button by any current screen reader, so if the wait is long
enough to matter, announce it in a live region as well.

**Disabled carries its reason.** A dead, silent control reads as a bug (A68). Two acceptable shapes:

```tsx
// (a) stays focusable so it can explain itself to a keyboard user.
//     A native <button aria-disabled> is ALREADY focusable — no tabIndex needed.
//     aria-disabled is advisory: the element still fires click, still activates on Enter and
//     Space, and still submits its form. Guard the handler; do not rely on preventDefault.
<button
  type="button"
  aria-disabled={true}
  aria-describedby={reasonId}                       // NOT title — see below
  onClick={(e) => {
    if (disabled) { e.preventDefault(); e.stopPropagation(); return }
    onClick?.(e)
  }}
/>
<span id={reasonId} className="sr-only">{disabledReason}</span>

// (b) better when the precondition is non-obvious: leave it enabled, explain on click
<button type="button" onClick={() => canSubmit ? submit() : explain(disabledReason)} />
```

**Not `title`.** No browser renders the `title` tooltip on keyboard focus, and screen readers
frequently suppress it when an accessible name already exists. `title` is a hover-only channel, so
using it to satisfy "the reason on hover *and* focus" satisfies neither half for the keyboard user
it was meant for. Use `aria-describedby` pointing at real text, plus a tooltip bound to both
`:hover` and `:focus-visible` — or an inline hint below the control, which needs no tooltip
primitive at all.

Native `disabled` cannot be focused, so it cannot be hovered by a keyboard user, so its tooltip is
unreachable. Prefer `aria-disabled` whenever there is a reason worth reading.

**Active state is one line and it is the whole feel of the app:** `active:scale-[0.97]` with a `--dur-fast` transition. Skipping it is why generated UIs feel dead under a finger.

**Never** put a `<button>` inside an `<a>`, or an `onClick` on a `<div>` (A90). Actions are buttons, navigation is anchors, and the distinction gives you keyboard activation, middle-click, and open-in-new-tab for free.

---

## 2. Input (and the field wrapper)

The input is trivial; the **field** around it is where the eight states live. Build the wrapper once and no form ever forgets `aria-describedby` again.

```tsx
type FieldProps = {
  label: string                  // required. There is no unlabelled field
  hint?: string                  // the constraint, shown BEFORE failure
  error?: string
  required?: boolean
  optional?: boolean             // mark BOTH: required gets the asterisk + a legend above the
                                 // form, optional gets the literal word in the label (A51)
  children: (a: FieldAria) => ReactNode
}
type FieldAria = { id: string; 'aria-describedby'?: string; 'aria-invalid'?: boolean }
```

```tsx
<Field label="Work email" hint="Personal domains are not supported." error={errors.email}>
  {(aria) => <input {...aria} type="email" autoComplete="email" name="email" />}
</Field>
```

The wrapper generates the id, wires `aria-describedby` to hint and error, sets `aria-invalid`, and renders the error below the control in reading order. Callers cannot get it wrong because they never touch it.

**What the caller must still choose, every time:**

| Attribute | Why it matters |
|---|---|
| `type` | Correct mobile keyboard, native validation, password-manager detection |
| `inputMode` | `numeric` for codes and PINs. A one-time code is `type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]*"` — that `autoComplete` value is what triggers SMS and keychain autofill on iOS and Android. Never `type="number"` for a code: it strips leading zeros and mutates on scroll |
| `autoComplete` | The difference between a ten-second and a ninety-second signup (A49) |
| `name` | Password managers and native form serialization key off it |

**Width matches expected content** (A57). A postcode field the width of a postcode is a visible signal that someone thought about it. Full-width-everything is the default and reads as one.

**Never a placeholder as a label** (A43). Placeholders are for format examples only, and they vanish exactly when the user needs them.

---

## 3. Select and combobox

Three different controls, chosen by option count:

| Options | Control |
|---|---|
| 2–5 | Radio group. Visible options need no click to discover |
| 6–12 | Native `<select>`. Free mobile behaviour, free keyboard, free accessibility |
| 13+ | Combobox with type-ahead |

Disjoint on purpose. At a boundary the fuzzy answer costs more than the wrong one: prefer the
visible control when the options are mutually exclusive and short-labelled.

The combobox is the only one worth building, and you build it on a headless primitive rather than
from scratch — the ARIA combobox pattern has roughly thirty keyboard and focus requirements and a
hand-rolled one implements about six.

**Radix has no Combobox.** It has never shipped one; Radix Select is the select-only listbox
pattern with no text input and no filtering, so it cannot satisfy the type-ahead requirement below.
The libraries that do ship an ARIA combobox are **React Aria** (`useComboBox`), **Ark UI**,
**Headless UI**, **Downshift** and **Ariakit**. If Radix is already the house dependency, Radix
Select covers the 6–12 row and you add one of the above for 13+.

Non-negotiable behaviours: type-ahead filters, `↑`/`↓` move without changing the value, `Enter` commits, `Escape` reverts and closes, the listbox is `aria-activedescendant`-driven so focus stays in the input, and the selected option is scrolled into view on open.

**Async options need a loading state inside the listbox and a distinct "no matches" that is not the same as "nothing loaded yet."**

---

## 4. Dialog

Use native `<dialog>`. `showModal()` gives you the focus trap, the top layer, `Escape`, and background inertness — four things a hand-rolled overlay gets two of (A79).

```tsx
export function Dialog({ open, onClose, title, children, dismissible = true }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()                       // NOT a hard-coded id: two dialogs would collide
  useEffect(() => {                             // dep array, or this re-runs every render
    open ? ref.current?.showModal() : ref.current?.close()
  }, [open])
  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      className="p-0"                           // see the backdrop note below
      onClose={onClose}                         // native close is the single source of truth
      onCancel={(e) => { if (!dismissible) e.preventDefault() }}
      onClick={(e) => { if (dismissible && e.target === ref.current) ref.current?.close() }}
    >
      <div className="p-6">                     {/* all padding lives here, not on <dialog> */}
        <h2 id={titleId}>{title}</h2>
        {children}
      </div>
    </dialog>
  )
}
```

`onCancel` is the `Escape` path — preventing it there is how you block dismissal on a dirty form
(A77). The `e.target === ref.current` check is the backdrop click, since the backdrop belongs to the
dialog element itself. **That is exactly why the `<dialog>` carries zero padding and an inner
wrapper carries all of it:** a click on the dialog's own padding also has `e.target ===
ref.current`, so a padded dialog dismisses when the user clicks the whitespace next to its heading.

**Set initial focus deliberately.** `showModal()` focuses the first focusable descendant in tree
order, which in a confirm dialog is usually the close X or, worse, the destructive button. Put
`autofocus` on the safest sensible control — the non-destructive option in a confirm, the first
input in a form dialog. If nothing should take focus, give the heading `tabIndex={-1}` and
`autofocus` it, so the dialog announces its own title.

**Where the platform now does it for you:** `<dialog closedby="any">` gives declarative light
dismiss with no backdrop-click handler and no padding gotcha. Check its Baseline status for your
target range and keep the JS path as the fallback.

**Rules:** never nest (A76). Return focus to the trigger on close — native does this if the trigger still exists; if you removed it, move focus somewhere sensible and announce it. Give every dialog an accessible name. Confirm before discarding unsaved input.

**Before building one, ask whether it should be a dialog** (A75). Editing a record is a page. Filtering is a panel. Viewing detail is a page or a drawer.

---

## 5. Table

The densest surface and the one where defaults cost most. Full tell list at A24–A42; `patterns.md` carries the composition rules.

The API that makes the right thing the easy thing:

```tsx
<Table
  sticky
  loading={<Skeleton rows={10} shape="table" />}
  error={<LoadError operation="Loading the board" retry={refetch} />}
  empty={filtersActive ? <NoMatches … /> : <FirstRun … />}   // two different nodes (A64)
>
  <thead><tr>
    <Th>Pickup</Th>
    <Th numeric sort={sort} onSort={setSort} field="rate">Rate</Th>
  </tr></thead>
  <tbody>
    {loads.map((l) => (
      <tr key={l.id}>
        <Td><RelativeTime iso={l.pickupAt} /></Td>
        <Td numeric>{money.format(l.rate)}</Td>
      </tr>
    ))}
  </tbody>
</Table>
```

`Td numeric` applies right alignment **and** `font-variant-numeric: tabular-nums` in one place. That single prop eliminates A24 and A25 across the entire app, and it is the highest craft-per-character detail in this skill.

**Use real `<table>` markup.** Screen readers announce dimensions and headers, `Ctrl+C` lands correctly in a spreadsheet, and browser find works. A div grid with ARIA roles gives up all three for nothing.

**Required props, so a caller cannot ship a table without its states:**

```tsx
type TableProps = {
  empty: ReactNode       // required — and a DIFFERENT node for filtered-empty (A64)
  error: ReactNode       // required. A surface with genuinely no error path passes null,
  loading: ReactNode     // so the omission is a decision rather than an oversight
}
```

All three required, matching the state contract in `states.md`. Optional props here would let the
primitive ship without an error or loading state, which is the exact failure the contract exists to
prevent.

**Empty cells render `—`, never blank** (A32). Absent, zero and failed-to-load must be three different renderings.

---

## 6. Badge and status

```tsx
<Status kind="late" />   // renders: ▲ Late, in --danger, with the gutter mark
```

**A status is never a colour alone** (A111). The component takes the status *kind*, not a colour and a label, so the colour-plus-glyph-plus-word triple defined in `DESIGN.md ## Status encoding` cannot be split at a call site.

**Badges mark exceptions.** If most rows have one, it is a column, not a badge (A112).

---

## 7. Feedback: toast, banner, inline

One surface each, and the choice between them is not stylistic:

| Where | For | Never |
|---|---|---|
| **Inline**, at the action | Errors the user must resolve, validation | — |
| **Toast** | Confirming something whose result is off-screen | Errors needing action (A67); results already visible (A80) |
| **Banner** | App-wide state: degraded, past due, action required | Anything dismissible-and-forgettable that matters |

Toast rules: cap the visible stack, collapse duplicates with a count, pause on hover and focus, scale the duration to reading length, never auto-dismiss what must be acted on, and stay clear of the primary action and mobile system UI.

Every one of the three announces to assistive tech — `role="status"` for confirmations, `role="alert"` for errors.

---

## 8. Skeleton

```tsx
<Skeleton rows={10} shape="table" />
```

Skeletons take the shape of what is coming, at the real dimensions (A61, A62). The rules that make one help rather than annoy:

- **Match the real geometry** — same row height, same column widths. A skeleton of the wrong shape causes the layout shift it was meant to prevent.
- **Do not skeleton what is already rendered.** Headers, filters and nav are there; only the unknown region gets one.
- **Delay ~200ms before showing.** A skeleton that flashes is worse than a brief blank. Delay the skeleton, never the content.
- **Past ~10s a skeleton is a lie.** Switch to real progress or an explanation.
- **Never replace content the user is reading.** A refetch over rendered data shows a subtle in-place indicator, not a skeleton.
- **Respect `prefers-reduced-motion`** — a still block, no shimmer sweep.

---

## The states route

One page rendering every primitive in every state. Keep it in the repo at `/_states` or similar.

```tsx
<StateGrid component={Button}
  variants={['primary','secondary','ghost','danger']}
  states={['default','hover','focus','active','disabled','loading']} />
```

It costs one route and it is the fastest regression check you will have: five seconds of looking tells you the disabled style went missing or the danger variant lost its focus ring. It also gives a reviewer something to look at that is not the happy path.

---

## What not to build

- **A `<Card>`** until something genuinely needs elevation. The card is the lazy grouping answer and it is how every surface ends up looking the same (A17, A18).
- **A layout component** wrapping a single `div` with padding.
- **A generic `<Modal>` on top of `<Dialog>`.** One dialog primitive.
- **A `<Text>` / `<Heading>` component** unless you are enforcing a scale the CSS cannot. Usually the CSS can.
- **Anything with one call site.** Inline it. Extract on the second use, not in anticipation of it.
