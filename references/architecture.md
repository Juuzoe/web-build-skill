# Architecture: where things live, and the boundaries that hold

Phase 1 and 2, revisited at every phase. Structure is not slop in the visual sense, but a generated codebase is as recognizable as a generated interface, and for the same reason: forty deferred decisions resolving to the same defaults.

**The failure this file prevents:** an app where nobody can answer "where does this go?" without guessing, so every new file lands somewhere plausible and the structure stops meaning anything by month three.

---

## 1. Organize by feature, not by kind

The default scaffold groups by what a file *is*. It is wrong at every scale above a tutorial:

```
src/
  components/     ← 60 files, unrelated
  hooks/          ← 30 files, unrelated
  utils/          ← the junk drawer
  types/          ← types 400 lines from what they describe
```

Changing one feature touches four directories, no directory tells you what the app does, and deleting a feature means grepping for its debris. Group by what the code is *about*:

```
src/
  app/                    routes only: page, layout, error, loading
  features/
    loads/
      components/         used only by loads
      queries.ts          the data contract for loads
      schema.ts           zod schemas, shared client and server
      types.ts
      index.ts            the feature's public surface
    drivers/
  components/             genuinely shared primitives, from primitives.md
  lib/                    genuinely shared, dependency-free helpers
  styles/tokens.css
```

Two properties this buys: a feature is deletable in one `rm -rf`, and the location of new code is a question with an answer.

**The rule for promotion:** a component moves from `features/x/components/` to `components/` on its **second** consumer, not in anticipation of one. Anticipatory sharing produces a shared component shaped by one caller that fights the second.

**`index.ts` is the feature's public API.** Import `features/loads`, not `features/loads/components/internal/row-actions`. Reaching inside is how a refactor becomes impossible; a lint rule (`no-restricted-imports`) makes it enforceable rather than aspirational.

---

## 2. `lib/utils.ts` is a smell

Every generated app has one, and by month two it holds date formatting, a class-name merger, an API client, three regexes and a debounce.

**A file named after no concept accumulates code that belongs to no concept.** Name the module after what it does: `lib/format-money.ts`, `lib/dates.ts`, `lib/cn.ts`. Three named files beat one drawer, and a grep for `utils` returns a to-do list.

Before adding to `lib/` at all, run the ladder from `stack.md`: does the platform do it (`Intl`, `URLSearchParams`, `structuredClone`, `Object.groupBy`), does something installed do it, can it be one line?

---

## 3. The server / client boundary

The boundary that matters most and is drawn least deliberately.

**Three rules:**

1. **Secrets never cross.** Anything importable from a client component is public. Keep server-only modules in `server/`, and use the framework's poison pill (`import 'server-only'`) so a mistaken import fails at build rather than at a security review.
2. **Push `'use client'` down, not up.** Marking a layout as client makes its entire tree client. The correct place is the leaf that actually needs interactivity — usually a button, not the page around it.
3. **Send data, not objects.** A server component passing an entire record to a client component that uses two fields serializes the whole thing over the wire, including the fields you did not mean to publish. Project before you pass.

**Where validation lives:** one `schema.ts` per feature, imported by both sides. The client gets instant feedback, the server gets the trust boundary, and they cannot drift because there is one schema (`data-layer.md` §5).

---

## 4. Naming

Consistency matters more than the specific convention, but three conventions are worth adopting because they remove a decision:

- **Files: kebab-case.** `load-row.tsx`. Case-insensitive filesystems on macOS and Windows make `LoadRow.tsx` vs `loadRow.tsx` a bug that only appears in CI on Linux.
- **Components: PascalCase. Hooks: `useThing`. Booleans: `is`/`has`/`can`.**
- **Name by domain, not by shape.** `LoadRow`, not `TableRow2`. `DriverPicker`, not `SelectWrapper`. The nouns come from `PRODUCT.md` — the same vocabulary as the nav, the columns and the button labels. An app whose code uses the domain's words is navigable by anyone who knows the domain.

**Do not name after position or novelty.** `NewSidebar`, `Sidebar2`, `SidebarFinal` are all evidence that nothing was deleted.

---

## 5. What to keep out of the tree

- **A `types/` directory** for types used in one place. A type lives next to what it describes; only genuinely cross-feature types are worth centralizing.
- **`constants.ts`** as a global bag. Constants live with their feature.
- **Barrel files everywhere.** A feature's single `index.ts` is a boundary and earns its keep. A barrel per directory defeats tree-shaking and creates import cycles (A122).
- **An abstraction with one implementation.** No interface for one class, no factory for one product, no config for a value that never changes.
- **Generated scaffolding you did not use.** The example route, the demo component, the commented-out block. Delete it — a scaffold's leftovers are a builder watermark.
- **Dead flags and commented code.** Version control remembers; the tree should not.

---

## 6. Boundaries worth enforcing mechanically

An architectural rule nobody can check is a preference. Four that are cheap to enforce and prevent most rot:

```jsonc
// eslint: no-restricted-imports
{ "patterns": [
    { "group": ["@/features/*/*"], "message": "Import the feature's index, not its internals." },
    { "group": ["@/app/*"],        "message": "Routes are leaves. Nothing imports from app/." }
]}
```

- **Features do not import each other's internals.** Cross-feature needs go through `index.ts`, or the shared thing moves to `components/` or `lib/`.
- **Nothing imports from `app/`.** Routes are leaves; a route importing another route is a structure problem wearing a shortcut.
- **`lib/` imports nothing from `features/`.** If a helper needs a feature's types, it is not a helper.
- **Client code imports nothing from `server/`.** Enforced by `server-only` at build time.

A cycle is the signal that a boundary is wrong. Fix the boundary rather than the import.

---

## 7. Environment and configuration

**Parse the environment once, at startup, with a schema.** Not `process.env.FOO!` scattered through the codebase.

```ts
// server/env.ts — imported by server code only
export const env = EnvSchema.parse(process.env)   // throws at boot, not at 3am
```

An app that boots with a missing variable and fails on the first request that needs it is an app that will fail in production and not in staging. Fail at boot.

**Public and private are separate objects**, and the public one is the only thing a client module may import. That makes A119 — secrets in the bundle — a type error rather than a grep.

---

## 8. Migrations and data

- **Migrations in the repo from the first table.** A schema that exists only in someone's database is not a schema.
- **Never edit a shipped migration.** Add a new one.
- **A seed script that produces realistic volume**, not three rows. Most performance and layout bugs are invisible below a few thousand rows and obvious above (`harden.md` §4).
- **The seed uses domain-plausible data**, never `John Doe` (A101), so screenshots and demos never carry placeholder identities.

---

## 9. Size, and when to stop

Structure is overhead. It pays for itself at scale and costs at small scale, so match it:

| App size | Structure |
|---|---|
| One or two screens | `src/` flat. A `features/` directory for two features is ceremony |
| Three to ten screens | The layout in §1 |
| Larger, multiple teams | The same, plus enforced boundaries in §6 and possibly a package split |

**Do not scaffold the large structure for the small app.** Empty directories named for features that do not exist are the architectural version of a stat-card row: the shape of a real app, with nothing in it. Grow the structure when the second thing arrives, which is the same rule as promotion in §1.
