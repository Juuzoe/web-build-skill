# STACK.md — Dispatch

| Layer | Choice | Why this, here |
|---|---|---|
| Framework | Vite + React Router | No public surface, no SEO, no server rendering needed. Two dispatchers behind a login. A Next.js app would add a framework to fight for zero benefit |
| Styling | Tailwind, `colors:` replaced | Dense utility work across one big table; the token layer lives in CSS custom properties underneath so a future migration is a re-map |
| Components | Built here, 6 primitives | button, input, select, dialog, table, badge. That is everything this app touches. shadcn would have installed 40 and cost a day of overwriting defaults |
| Data | TanStack Query | Client-only app, needs dedup, background refetch every 30s, optimistic reassign, and invalidation by prefix. All four are why the library exists |
| Forms | Native `<form>` + `zod` | The largest form has four fields. `react-hook-form` would be more API than form |
| Validation | `zod`, one schema client and server | Client gets instant validation, server gets the trust boundary, they cannot drift |
| Auth | Lucia-style session cookie | Two users, own the user table, no social login, no SSO. A hosted identity provider would be more integration than product |
| DB | Postgres (Neon) + Drizzle | Relational to the bone: loads, drivers, lanes, assignments. Drizzle because the queries are the interesting part and I want to read them |
| Deploy | Fly.io, single region | Users are in one metro. Multi-region would add latency to the database for no user |

## Not installing

| Rejected | Because |
|---|---|
| Next.js | No SEO surface, no server components needed, no marketing pages. Framework cost with no framework benefit |
| shadcn/ui | 6 primitives needed. The install is 40 components and a day of overwriting defaults that are visible from orbit (A109) |
| TanStack Table | Sorting on four columns and no grouping, no resizing, no virtualization yet. `Array.prototype.toSorted` covers it in one line. Revisit at the row-virtualization trigger in `DESIGN.md ## Open` |
| `date-fns` | `Intl.DateTimeFormat` and `Intl.RelativeTimeFormat` cover every format on the board. The only arithmetic is "hours until pickup", which is subtraction |
| A state library | Board filters, sort and selection are in the URL. Server data is in the query cache. Density preference is the only genuinely global value and it is one `localStorage` key |
| `lucide-react` (barrel) | Four glyphs are used. They are inlined as SVG. A barrel import would ship the set (A122) |
| A charting library | The app has no charts. This is commitment 4 |
| A modal library | Native `<dialog>` + `showModal()` gives focus trap, backdrop, Escape and top-layer stacking for free |
| Sentry, initially | Two users who sit near each other and will phone. Trigger: the third customer |

Rule: a row with an empty "why" does not get installed.
