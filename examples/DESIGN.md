# DESIGN.md — Dispatch

CONCEPT:   A paper load board that updates itself. Dense, legible at arm's length, no ceremony.
DIRECTION: Utilitarian Tool / Density-First, sourced from the printed dispatch sheet this replaces.
NEVER:     cards for loads · a stat-card row · rounded corners over 2px · any animation on the board ·
           purple, teal, or a gradient anywhere · an icon where a word fits

## Type
display:  Roboto Condensed 700, self-hosted        ← condensed because manifest columns are narrow
text:     Roboto 400/500, self-hosted
mono:     Roboto Mono 400                          ← load numbers, rates, times
scale:    1.2 from 15px                            ← tight ratio: this is a data tool, not editorial
tracking: display -0.01em, body 0, caps 0.06em
leading:  display 1.15, body 1.45
measure:  64ch                                     ← only applies to note fields; the board is tabular

## Color
Framework palette deleted in `tailwind.config.js` (`colors:`, not `extend:`).
Hue sourced from DOT reflective tape and powder-coated trailer steel — photographed, sampled.

bg:        #14150F  charcoal, matte
surface:   #1C1D16
surface-2: #24261D
text:      #E8E9E0   secondary: #A8AA9C   muted: #6F7264
border:    #2E3128   border-strong: #43473A
accent:    #E4FF3A   DOT tape yellow-green, sampled
accent-fg: #14150F
ok:        #7FB800   warn: #FFA400   danger: #FF4B3E
accent appears only in: focus ring · the late-load marker · the primary button · the active nav rule
body contrast: #E8E9E0 on #14150F = 13.1:1   muted #6F7264 on #1C1D16 = 4.6:1  ✓

Dark is the default and the only theme. Justification: dispatchers work 6am to 6pm under warehouse
fluorescents at low screen brightness, and the board is on screen continuously. Light mode is a
`## Open` item, not shipped.

## Geometry
radius:  2px          ← everything: buttons, inputs, rows, the dialog. Near-square, like the sheet
border:  1px #2E3128
shadow:  see Elevation
Rule: an interactive element keeps at least two of {border, fill, hover/focus delta}.

## Space
scale: 4 / 8 / 12 / 16 / 24 / 32 / 48
within-group gaps ≤ 12, between-section gaps ≥ 32
grid: board is full-bleed. Detail is `minmax(0,1fr) 340px`, content left, driver panel pinned right.

## Motion
easing:    cubic-bezier(0.2, 0, 0, 1)
durations: fast 90ms / normal 140ms / slow 200ms
applies to: button press, dialog enter, row flash on remote update
never:     scroll reveals · row entrance animation · anything on the board during a phone call
prefers-reduced-motion: honored at the token layer

## Density                                          ← app-specific
default:      compact
row height:   36px comfortable / 28px compact
toggle:       yes, persisted per user. Dispatchers look at ~400 rows/day; the other user is the owner
              who opens it twice a week and wants it comfortable.

## Elevation                                        ← app-specific
base:     no shadow, 1px border            the board, panels, inputs
raised:   0 1px 0 #43473A                  the sticky header only
overlay:  0 12px 32px -12px #000000CC      dialogs, the driver popover
Rule: nothing renders a shadow that is not on this scale.

## Status encoding                                  ← app-specific
Never colour alone. Every status is colour + glyph + word.

covered:    ok      + ●  + "Covered"
at-risk:    warn    + ◐  + "At risk"      ← under 2h to pickup, no driver
late:       danger  + ▲  + "Late"          ← the accent marker sits in the row gutter as well
delivered:  muted   + ○  + "Delivered"

## Tables                                           ← app-specific
numbers:       right-aligned, tabular-nums, mono for load numbers and rates
empty cell:    —
truncation:    single line, ellipsis + title attribute. Never wrap: ragged rows kill vertical scan
row separator: hairline #2E3128. No striping, no card, no row shadow
sticky header: yes, opaque #1C1D16, inset bottom border
sortable:      pickup time, delivery time, rate, status. Nothing else.

## Forms                                            ← app-specific
labels:      above, always
validate:    blur → change-after-error → submit
dirty guard: router guard + beforeunload. Reassign is one field, so no autosave.
primary:     right, filled accent. Cancel is a text button on the left.

## Keyboard map                                     ← app-specific
Escape:      closes topmost layer, then clears the board filter
Enter:       submits single-line forms
Cmd+Enter:   submits from a textarea (load notes)
Cmd+K:       command palette — loads by number, drivers by name, lanes by city pair
/            focus the board filter
j / k        move row selection
r            reassign the selected load        ← the phone-call path: Cmd+K, number, r, driver, Enter
Cmd+V        on an empty board, paste a manifest

## Commitments
1. FOCAL POINT:        The board's first column — time-to-pickup, mono, largest type on the screen.
2. TENSION:            The board bleeds to both viewport edges with no container. The only page
                       element that does.
3. SIGNATURE ASSET:    A 3px accent gutter mark. Appears as: the late-row marker, the active nav
                       rule, and the focus ring's left edge on inputs.
4. UNCOMMON DECISION:  No dashboard, no charts, no metrics anywhere. A dispatcher's overview is the
                       board sorted correctly. Every competitor ships a KPI row; this ships none.
5. NAMED EXCEPTION:    The paste-a-manifest preview breaks the 2px radius and the density scale —
                       it is roomy, 8px radius, generous. It is the one delightful surface and it
                       is deliberately not part of the system.
6. COMPETENCE MOMENT:  Paste a manifest (see PRODUCT.md).

## Kept
- **The board is one long scrolling table with no pagination.** Looks like an oversight; is not.
  Dispatchers scan, they do not page. Virtualized past 500 rows with an export for find-in-page.
- **No avatars anywhere.** Drivers do not log in and dispatchers know them by name. An avatar
  column would be decoration occupying scan width.
- **`Void` is red and sits inline, not in a menu.** Voiding is frequent and reversible for 10
  minutes. Burying it behind `⋯` would cost more time than the accidental clicks it prevents.

## Open
- Light mode. Trigger: the owner asks, or anyone runs the board on a laptop outdoors.
- Multi-carrier tenanting. Trigger: the second carrier. Until then the tenant column is a lie.
- Row virtualization. Trigger: any customer over 500 active loads. Currently the largest is 90.
