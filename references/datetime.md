# Time, timezones, numbers and money

Phase 1 for the schema decisions, phase 4 for the rendering. Nothing in an app is got wrong as often or as invisibly as this: every bug below passes review, ships, and surfaces weeks later as "the dates are off by a day for some people".

**Two of these decisions are schema decisions and cannot be repaired from the stored data later.** Get them right in phase 1 or accept that the intent is gone.

---

## 1. The three storage shapes

Every timestamp column is one of three things. Decide per column at schema time.

| Meaning | Store | Column |
|---|---|---|
| Something that **happened** | UTC instant | `timestamptz` — `created_at`, `paid_at`, audit rows |
| Something that **will happen** at a wall-clock time | local date-time **plus** IANA zone id | `timestamptz` + `text` — a 09:00 standup, a delivery window |
| A **day** with no time | plain date | `date` — invoice date, birthday, contract start |

**A future event is not a UTC instant.** Governments move DST boundaries and change offsets several times a year, sometimes with weeks of notice. A 09:00 New York standup written as `2026-11-01T13:00:00Z` silently becomes an 08:00 standup when the rule moves, and nothing in the row records that 09:00 was the intent. Store `2026-11-01T09:00` plus `America/New_York` and resolve to an instant on read.

**A floating date is not midnight UTC.** `2026-03-15` stored as `2026-03-15T00:00:00Z` renders as March 14 for every user west of Greenwich — most of the Americas, all day, every day. A birthday has no time and no zone: a `date` column, a `Temporal.PlainDate` in code, never a `Date`.

**In Drizzle, `timestamp()` with no options is `timestamp WITHOUT time zone`** and Postgres silently discards the offset on write. Always `{ withTimezone: true }` (`wiring.md` §3).

On the wire: instants as `2026-03-14T18:22:07Z`; zoned events as `2026-11-01T09:00:00-04:00[America/New_York]` (RFC 9557, which is what `ZonedDateTime.toString` emits and `from` round-trips); floating dates as `2026-03-15`, no `T`.

**Set `disambiguation` deliberately.** A wall time in the spring-forward gap does not exist; one in the fall-back overlap happens twice. `ZonedDateTime.from` defaults to `compatible` — later for gaps, earlier for overlaps — which is right for a calendar and wrong for a billing cutoff, where `'reject'` throws instead. Leave `offset: 'reject'` at its default: it throws exactly when a zone's rules changed under a stored row, which is the bug you would otherwise never find.

---

## 2. The five date bugs that ship

Each is one line, passes review, and is wrong in production.

1. **`new Date('2026-03-15')` is UTC midnight; `new Date('2026-03-15T00:00:00')` is local midnight.** The spec splits on whether a time component is present. A date-only value round-tripped through `Date` renders a day early everywhere west of Greenwich. `Temporal.PlainDate.from('2026-03-15')` has no zone to be wrong about.
2. **`d.setMonth(d.getMonth() + 1)` on January 31 gives March 3.** `Date` mutators overflow silently, so every "next month" button built this way skips February. `PlainDate.add({ months: 1 })` clamps to the 28th, and takes `overflow: 'reject'` if you would rather know.
3. **Adding 24 hours is not adding one day.** They differ by an hour across a DST boundary, so "due in 3 days" as `+259200000` lands at the wrong wall time twice a year. Calendar units go on a `ZonedDateTime`; milliseconds go on an `Instant`.
4. **`startOfDay` assumes midnight exists.** It does not, in every zone on every date. `ZonedDateTime.startOfDay()` returns the day's first instant whatever it is; zeroing the clock fields does not.
5. **Offsets are not whole hours.** India +05:30, Nepal +05:45, Chatham +12:45. Any offset dropdown, any `offset / 3600000`, any zone modelled as a number is broken for well over a billion people — and invisible to anyone testing in a whole-hour zone.

**The only date arithmetic you hand-roll is on `Instant`**, where the unit is nanoseconds and there is no calendar. Anything with a calendar or a zone goes through Temporal or through the database.

**Temporal's availability:** Baseline limited. Firefox 139, Chrome and Edge 144, Node 26 — and **absent from Safari at every version**. Ship the official polyfill in the browser, or keep `date-fns` for arithmetic there. Never a date library for formatting alone; that is `Intl` (`stack.md`).

---

## 3. Rendering a timestamp

A27 gives the markup and the relative/absolute switch. Four things sit under it.

**Relative time means calendar days, not 24-hour blocks.** At 00:30, something from 23:30 was *yesterday*, not "1 hour ago". Diff plain dates, not instants — and pass `numeric: 'auto'`, which is what produces "yesterday" instead of "1 day ago" and stops "in 0 days" for right now. Almost every hand-rolled helper ships the `'always'` default.

```ts
const rtf  = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' })
const days = Temporal.PlainDate.from(then).until(Temporal.PlainDate.from(now)).days
if (Math.abs(days) < 2) return rtf.format(-days, 'day')
```

**Relative time that never updates is worse than absolute time.** A row rendered once says "2 minutes ago" an hour later. Use one shared interval for the whole page, not one per row: 10s under a minute, 60s under an hour, then stop and go static. Clear it on `visibilitychange` so a background tab is not repainting.

**Name the zone wherever two people in different zones read the same value** — dispatch, scheduling, on-call, anything with a handoff. `timeZoneName: 'short'` gives `EST`, `'shortOffset'` gives `GMT-5`. Put it in the column header, not on every row.

**Ranges use `formatRange`; durations use `Intl.DurationFormat`.** `formatRange` collapses the shared parts per locale — `Jan 10 – 20, 1906`, not two formats and a hyphen. `DurationFormat` handles unit order and plurals per locale, which is where every hand-built `${h}h ${m}m` eventually breaks.

---

## 4. Timezone selection

**Detect. A picker the user has to touch is a failure of the default.** `Intl.DateTimeFormat().resolvedOptions().timeZone` gives `Europe/Berlin`. Save it on first visit and ask again only when the detected value stops matching the saved one — then as a one-line "You appear to be in Lisbon now. Switch?", not a modal.

**Build the list from the runtime.** `Intl.supportedValuesOf('timeZone')` returns the canonical IANA ids, sorted, and updated with the browser. The pasted list of 24 GMT offsets is wrong for India, Nepal, Chatham and Newfoundland, and cannot represent a zone at all — only an offset.

**Label rows with the live local time, not the offset.** People recognize "it is 4:15pm there", not "UTC-05:00", and an offset baked into a label is wrong half the year.

**Store the id, never the offset.** `America/New_York` — not `-05:00`, not `EST` (three different zones use it), not `-300`. An offset cannot be turned back into a zone.

**The one place a picker is mandatory:** scheduling something *for someone else's* zone — a recruiter booking an interview, a dispatcher setting a delivery window. There the zone is data about the event, not a preference of the viewer, and it belongs in the form next to the time.

---

## 5. Money and numbers

**Money is one type: an integer count of minor units plus an ISO 4217 code.** `{ amount: 129900, currency: 'USD' }` — two columns, `integer` and `char(3)`. Never a bare number: an amount with no currency is a number that will eventually be added to a different currency.

**Take the exponent from the runtime, never `/ 100`** (A148):

```ts
new Intl.NumberFormat('en', { style: 'currency', currency }).resolvedOptions().maximumFractionDigits
// JPY 0 · USD 2 · KWD 3
```

Dividing yen by 100 is a hundredfold error; dividing Kuwaiti dinars by 100 is tenfold the other way. Both render as plausible numbers and neither throws.

**One formatter module, constructed once at module scope, parameterized by a locale resolved from the user** — saved preference, else `Accept-Language` on the server, else `navigator.languages[0]`, passed down as one value. `new Intl.NumberFormat('en-US', …)` hardcoded across forty components is its own tell: a German user reading `1,284.50` in an app that already knows their locale. Constructing in a render path also costs real time — each `toLocaleString` searches a large localization database, and a fresh formatter per cell across 500 rows is a visible frame drop.

---

## 6. The check

- [ ] Every timestamp column is one of the three shapes, and the choice is written in the schema
- [ ] No `timestamp` without `withTimezone` on anything that is an instant
- [ ] Future events store a zone id, not a resolved UTC instant
- [ ] No `new Date(string)` on a date-only value anywhere
- [ ] No `+ 86400000` used to mean "one day"
- [ ] Relative time updates on a shared interval and stops when the tab is hidden
- [ ] Money is minor units plus a currency code; no float, no `/ 100`
- [ ] One locale value resolved once and threaded down; no hardcoded `'en-US'`
- [ ] Tested with the machine timezone set to `Pacific/Chatham` (+12:45) and to `America/Sao_Paulo`
