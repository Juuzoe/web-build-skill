# Changelog

## v1.1.1, 2026-11-14

- `gates.sh` section 8, the detail layer: warnings for tables without tabular numbers, no `text-wrap`, shortcuts handled but never shown, fixed bars without safe-area padding, OTP fields without `one-time-code`, images without dimensions, and Stripe create calls without an idempotency key. Tried read-only on censt-app and jlocate.

## v1.1.0, 2026-11-13

From the user's saved UI videos (murphmaxxing's "20 UI details", charles.unemployed's motion rules,
milesreevesai's animation libraries), checked against what the skill already said:

- **`patterns.md`: the detail layer.** Twenty details good apps share, each with the
  implementation, pointing to the existing section where the skill already covered it (skeletons,
  optimistic updates, undo, view transitions, hit slop, safe areas, tabular numbers, idempotency).
  New here: shortcut hints with `<kbd>` and `aria-keyshortcuts`, stale-while-revalidate, prefetch
  and Speculation Rules, image placeholders, swipe-to-dismiss sheets, interruptible animation,
  letting back close the overlay, one-time-code autofill done right, `text-wrap: balance` and
  `pretty`, continuous corners used sparingly, and the submenu safe triangle.
- **`motion.md`: small moves that separate crafted from default.** Exit back to the trigger,
  overlapping state changes, icon crossfades with scale and blur, mask reveals, rubber-banding
  past drag bounds, shared-object identity (`layoutId` / `view-transition-name`), no bounce on
  everyday transitions, and frequency of use as the budget. A note on why marketing pages may use
  the longer durations and staggers that the app rules forbid, and a hand-off to Emil Kowalski's
  animation skills.
- **`shipping.md`:** points to the `launch-check` skill before the first real user.

## v1.0.0, 2026-09-04

First release.
