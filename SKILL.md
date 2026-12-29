---
name: build-web-app
description: Build a web app from scratch that does not read as AI-generated, by making the decisions at the moment they are cheap and writing the fix into the code instead of auditing for it later. Use when starting a new web app, dashboard, tool, SaaS product, admin panel, or internal app; when scaffolding a Next.js/React/Vite/Astro project; when adding a feature, screen, table, form or flow to an existing app; or when the user wants an app that feels hand-built rather than generated. Carries a 7-phase build order, a 224-tell app-slop catalog with the fix written next to each tell, the eight primitives specified, the state contract every surface must satisfy, corrected wiring for auth, database and billing, and runnable ship gates.
---

# build-web-app

## If you read nothing else

```
1. Write PRODUCT.md, DESIGN.md, STACK.md. Every line filled. No code yet.     phase 0
2. Scaffold (wiring.md). DELETE the framework palette. Tokens. One commit.    phase 1
3. Routes + error/loading boundaries. Nav named from the domain.              phase 2
4. Primitives, each with all eight states.                                    phase 3
5. Per surface: states FIRST, URL contract, then the happy path.              phase 4
6. Craft, harden, run ./gates.sh, exercise the app, judge it.                 phases 5-7
```

The three that are never skipped, whatever the time budget: **the token layer**, **the state branches**, **the URL as state**. Each costs minutes now and a day later. Everything else can compress.

## Read this before anything else

**Slop is not added to an app at the end. It is what a build produces when decisions are deferred.**

Every decision you do not make resolves to the model's default. The defaults are shared across every model and every scaffold, so two teams who defer the same forty decisions ship the same app. That is the whole mechanism. There is no separate "AI look" being applied on top; there is only the accumulated residue of forty unmade choices.

This has three consequences that set how this skill works.

**1. The fix belongs at write time, not review time.** An audit finds a deferred decision after it has hardened into ninety files. Each fix is then a refactor, the refactors get made independently, and independent fixes do not agree with each other — which is how a de-slopped app ends up more incoherent than the generic one it replaced. Making the same decision before the dependent code exists costs one line. So this skill never produces a findings list for you to work through later. Every rule in it is phrased as *write it this way*, and it fires at the phase where that code is being written.

**2. An app's slop lives in the states nobody built.** A landing page has one state. An app is a state machine per surface: loading, first-run-empty, filtered-empty, partial, ready, stale, error, forbidden, not-found, offline. A generated app builds the happy path and one centered spinner. The tell is not a gradient — it is that the table has no empty state, the form loses your input on a failed submit, the filters vanish on refresh, and every action has a 400ms dead zone. Users read those as *nobody used this*, which is the same signal as *nobody made this*. `references/states.md` is the contract; a surface is not done until it satisfies it.

**3. Order beats rules.** Tokens before components, the state contract before the happy path, primitives before features. Build the happy path first and the states get bolted on; build the state contract first and a component cannot compile without them. The phases below are not a checklist you may reorder.

**What this skill will not do: produce a generic app with the tells filed off.** Removing defaults one at a time yields blandness, and blandness reads as machine-made too. Each phase therefore pairs a removal rule with a commitment rule — the app must end with nameable decisions in it, not merely an absence of common ones.

## What this is and is not

| | `stop-design-slop` | **`build-web-app`** |
|---|---|---|
| When | Code exists | Code does not exist yet, or is being extended |
| Output | Findings, tiers, a score | Working code, three spec files, passing gates |
| Catalog | 292 tells, diagnostic | 224 app tells, each with its fix inline |
| Scope | Sites and pages: visual and copy | Apps: shell, data, forms, state, engineering |
| Verdict | "Here is what is wrong" | "Here is the app, here is what it commits to" |

They compose. Where the design layer needs depth — color math, type selection, a named direction — this skill hands off to `stop-design-slop/references/derivation.md` and `directions.md` rather than restating them. If you arrive with an app that already exists and looks generated, run `stop-design-slop` for the visual layer and `retrofit` mode here for the app layer.

## Modes

| Invocation | Mode | Phases |
|---|---|---|
| `/build-web-app` on a blank slate, or bare | **BUILD** (default) | 0 to 7 |
| `spec` in args | **SPEC**: write the three spec files, no code | 0 |
| `feature` in args, or invoked inside an app that has a `DESIGN.md` | **FEATURE** | 3 to 7, scoped to the new surface |
| `retrofit` in args | **RETROFIT**: existing app, no specs | 0 reconstructed, then 1 to 7 |
| `sprint` / `fast` in args | **SPRINT**: one-day app | 0 compressed, 1 to 7 run, gates unchanged |
| `check` in args | **CHECK**: run `app-slop.md` and the gates, change nothing | 7 |

Infer between BUILD and FEATURE rather than asking. A directory with no `package.json` is BUILD. A running app with a `DESIGN.md` is FEATURE. An app with neither is RETROFIT, and its phase 0 reconstructs the spec from what the code already commits to.

**Never silently upgrade FEATURE into a redesign.** If a new feature exposes a token that should change, record it in `DESIGN.md` under `## Open` and build against the current token.

## The build order

```
0 COMMIT      brief, three spec files, the six commitments        no code
1 FOUNDATION  stack, scaffold, token layer, defaults deleted      one commit
2 SHELL       routes, layout, nav, error and loading boundaries   the frame
3 PRIMITIVES  buttons, inputs, table, dialog, all eight states    no features yet
4 SURFACES    features on those primitives, data layer, URL state the app
5 CRAFT       the details that read as a hand                     the difference
6 HARDEN      a11y, perf budget, security, real error paths       the floor
7 VERIFY      gates, run it, judge it                             the exit
```

Two rules make the order load-bearing rather than decorative:

- **No primitive in phase 3 ships without its states.** Not "add loading later." The component's API includes its states or the component is not done.
- **No phase-4 surface may introduce a color, radius, shadow, font size, spacing value, or duration that is not already a token from phase 1.** If you need one, go back to phase 1 and add it there, deliberately, once. This single rule prevents the most common failure: ninety files each carrying their own approximate gray.

## Files

Read `phases.md` first, always. Then read what your current phase needs.

| File | Read at |
|---|---|
| `references/phases.md` | **Start here.** What each phase produces, its entry and exit conditions, the three spec templates, and what to do when a phase's output is wrong |
| `references/modes.md` | Whenever the mode is not plain BUILD. The full procedure for SPEC, FEATURE, RETROFIT, SPRINT and CHECK, including what SPRINT may never compress |
| `references/app-slop.md` | **The catalog.** 224 app tells (A1 to A224) grouped by surface, each with the fix written next to it. Consulted at the phase that writes that surface, never saved for the end |
| `references/primitives.md` | Phase 3. The eight components specified: API, behaviour, and the states as part of the contract |
| `references/wiring.md` | Phases 1, 2, 4. The concrete setup — scaffold, env, database, auth, billing, CI — with the common defects corrected inline |
| `references/architecture.md` | Phase 1 onward. Feature-first structure, the server/client boundary, naming, and the boundaries worth enforcing mechanically |
| `references/copy.md` | Phases 4 and 5. UI writing: the anatomy of each string type, the voice, the word list, and the copy pass |
| `references/datetime.md` | Phase 1 for the schema shapes, phase 4 for rendering. The three timestamp storage shapes, the five date bugs that ship, timezone selection, and money as one type |
| `references/offline.md` | Phase 4, when the primary task can lose the network. The four offline tiers, real connectivity detection, the service worker, and the outbox |
| `references/motion.md` | Phases 3 and 5. App motion, which is a different discipline from landing-page motion |
| `references/responsive.md` | Phases 2 and 4. What mobile means for an app, and the mechanics that only fail on a real device |
| `references/states.md` | Phase 3 onward. The eight component states and ten screen states, what each must contain, and the skeleton rules |
| `references/stack.md` | Phase 1. Stack decisions with a stated default and the conditions that justify deviating, plus what not to install |
| `references/tokens.md` | Phase 1. The token layer per framework, and how to make framework defaults unreachable rather than merely discouraged |
| `references/patterns.md` | Phase 4. Tables, forms, navigation, search, filters, dialogs, settings, onboarding, each done correctly once with the reasoning, plus the twenty-detail layer (command menu, shortcut hints, SWR, prefetch, placeholders, sheets, safe triangle…) |
| `references/data-layer.md` | Phase 4. Fetching, mutation, optimistic update, URL as state, cache invalidation, error propagation, auth boundaries |
| `references/shipping.md` | Phase 6 and after. The API error envelope and status codes, pagination shapes, the feature-flag lifecycle, release and migration safety, and the four things worth observing on day one |
| `references/harden.md` | Phase 6. Accessibility, performance budget, security, error boundaries, and the edge cases that only appear in production |
| `references/verify.md` | Phase 7. The runnable gates, the judge rubric, the two scores, and what to do when a gate fails |
| `gates.sh` | Phase 7, runnable. `SKIP_BUILD=1 ./gates.sh src` — 33 binary checks on the source, with ripgrep or plain grep, no other dependency |
| `examples/` | A filled `PRODUCT.md`, `DESIGN.md` and `STACK.md` for one real-shaped domain, plus a `surface-before.tsx` / `surface-after.tsx` pair with every tell annotated. **Read the example's README before copying anything from it** |

Design-system depth lives in the sibling skill and is not duplicated here: color and type derivation in `stop-design-slop/references/derivation.md`, 14 named directions in `directions.md`, 64 craft details in `craft-details.md`. When that skill is absent, `tokens.md` carries a reduced derivation that is enough to ship.

## Phase 0 — COMMIT

**Exit condition: three files exist, every line filled.** An empty line is a decision handed back to the model, and the model's answer is the same as everyone else's.

- `PRODUCT.md` — what the app does, for whom, the one job of each screen, the nouns and verbs of the domain, and what is explicitly out of scope for v1.
- `DESIGN.md` — the visual and interaction contract. Template in `phases.md`; it extends the `stop-design-slop` template with the app blocks: density, elevation, status encoding, table and form conventions, and the keyboard map.
- `STACK.md` — every dependency with the sentence that justifies it. A dependency with no sentence does not get installed.

**Refuse to proceed without a concept and an audience.** Not as ceremony: the domain's own vocabulary is where every non-default decision comes from. An app for freight dispatchers and an app for wedding planners share no good defaults, and an app built without knowing which one it is gets the defaults they do share, which is the template.

The five commitments carry over from `stop-design-slop` and gain a sixth for apps:

1. **Focal point** — the one element carrying the most weight on the primary screen.
2. **Tension** — the one element that breaks the container, the grid, or the baseline.
3. **Signature asset** — one device appearing in three different roles.
4. **The decision competitors would not make.**
5. **Named exception** — the one place the system is deliberately broken.
6. **The competence moment** — the one interaction that makes an experienced user think *someone who does this job built this*. A keyboard path through the primary task; a bulk operation that actually bulk-operates; a default that is already right; a paste that parses. Name it in `PRODUCT.md`. This is the highest-signal element in an app and it is never produced by deferring.

**Reject the obvious (every mode, before proposing any page layout or main headline).** Write down the most predictable layout or headline for this brief. Then offer at least three options that clearly differ from it and from each other. Every option must suit the client's trade and stay readable and usable.

## Phase 1 — FOUNDATION

Read `stack.md` and `tokens.md`.

Scaffold, then **delete the framework palette before writing a single component.** In Tailwind v4 — CSS-first, and what `npm create` scaffolds today — that is `--color-*: initial` inside `@theme`; there is no `tailwind.config.js` unless you opt into one. In v3 it is `theme.colors:` rather than `theme.extend.colors:`. Either way `bg-blue-500` must stop resolving. In a shadcn/ui install, overwrite every variable it wrote — `--background` through `--ring`, the `--chart-*` and `--sidebar-*` ramps, and `--radius` — in the same commit as the install. Renaming `zinc` to `neutral` changes nothing perceptual; making it unreachable changes everything downstream, because every later shortcut now fails loudly instead of silently landing on the default.

The token layer lands as **one atomic commit**. Scattering token edits across a build is the patchwork failure: half the app on the old scale, half on the new, and nobody able to tell which is intended.

## Phase 2 — SHELL

Routes, layout, navigation and the boundaries, before any feature.

Every route segment gets its error boundary and its loading boundary at the moment the route is created, not when something first crashes. In Next.js that is `error.tsx` and `loading.tsx` per segment; elsewhere it is an error boundary component and a Suspense fallback. An app that blanks to white on one bad component is the most legible *nobody ran this* signal there is.

Navigation names the domain's nouns, not the template's. If `Dashboard / Analytics / Projects / Team / Settings` fits your app, either your app is a template or you have not read `PRODUCT.md`. See A1 to A13.

## Phase 3 — PRIMITIVES

Read `states.md` and `primitives.md`. Build the primitives the app actually needs and no others — the YAGNI rung applies, and a design system built for one screen is its own slop.

**A primitive is not done until all eight states exist**: default, hover, focus-visible, active, disabled, loading, error, success. The disabled state carries its reason. The loading state preserves layout. Focus is never the browser default on a non-blue palette, and never removed.

## Phase 4 — SURFACES

Read `patterns.md`, `data-layer.md`, `copy.md`, and the `app-slop.md` section for the surface you are building.

Build each surface **states first**: write the empty, error and loading branches before the success branch. This inverts the usual order deliberately. Written last, states get whatever attention is left; written first, the success branch has to fit a shape that already accounts for them.

Every list, filter, tab, search and open record puts its state **in the URL**. The refresh test and the back-button test are not polish; they are the difference between a tool and a demo.

## Phase 5 — CRAFT

The details that separate an app someone made from an app something generated. The app-layer craft items are the `mild` entries across `app-slop.md` sections 3 to 10; `stop-design-slop/references/craft-details.md` carries 64 more for the visual layer.

The highest-signal five when time is short: tabular figures on every number in a column; `Escape`, `Enter` and `Cmd+K` wired; real relative time with the absolute value on hover; optimistic updates on the three most-used mutations; and one empty state written by someone who knows what the user should do next.

## Phase 6 — HARDEN

Read `harden.md`, then `shipping.md`. Accessibility, performance budget, security, and the error paths that exist only in production — then the layer between *correct* and *operable*: the API contract, feature flags, release safety and observability. Security is not garnish here: an app with auth and a database that ships an unauthenticated server action is broken, not merely generic.

## Phase 7 — VERIFY

Read `verify.md`. Run the gates, run the app, judge the render.

```
raw              = 3 × instant + 2 × strong + 1 × mild        from app-slop.md hits
Slop Index       = round(100 × raw / (raw + 40))              0 to 100, lower is better
Commitment Score = how many of the six commitments you can point at   0 to 6
```

| Slop | Commitment | Verdict |
|---|---|---|
| high | low | Generated. The starting point. |
| high | high | Opinionated but sloppy. Fix the tells. |
| **low** | **low** | **Bland. Passing the audit and failing the point.** |
| low | high | Ship it. |

**Ship gate:** Slop Index at or below 8, Commitment Score of 5 or more out of 6 and including the competence moment, every gate in `verify.md` green, and the app actually run and exercised rather than merely built.

## Anti-convergence

A skill that tells every user to avoid the same defaults manufactures a new default inside one cycle. Then this file's advice becomes the tell, and it is a worse one because it looks deliberate. Four guards, each a procedure rather than an intention:

1. **Derive from the project's own material, never from this file.** The hue is sampled from something in the domain — an artifact, a brand asset, a photographed object. Two apps built from this skill must differ in colour because their domains differ. `tokens.md` §3 carries the procedure; a hue picked because it "looks good" converges, a hue sampled from the thing itself cannot.
2. **Seed the direction from outside the model.** Mode collapse is inter-model as well as intra-model, so "be different" lands every model in the same basin. Pick from the mutually exclusive named directions in `stop-design-slop/references/directions.md`, or from the domain's real paper artifact, and record which.
3. **Invent the signature and the competence moment per project.** Both come from `PRODUCT.md`. There is no recipe for either in this skill, deliberately — a recipe would be a default.
4. **Refuse to run on a blank brief.** The skill's phase 0 will not proceed without a subject and an audience, because a generic brief has exactly one correct output and everyone already has it.

The example in `examples/` is a demonstration of the method, not a template. Its README says so at the top, and lifting its palette or its density is precisely the failure this section describes.

## Scope

Written against React and its frameworks, because that is where the defaults this skill fights are strongest and most uniform. Roughly 80% transfers unchanged to any stack: the phase order, the token layer, the state contract, `app-slop.md` sections 1 to 11 minus the React specifics, the patterns, the gates, and everything in `harden.md` and `verify.md`.

What is framework-specific and needs translating: the code samples in `data-layer.md`, the `error.tsx`/`loading.tsx` convention in phase 2, and the `vercel-react-best-practices` handoff. `stack.md` carries the mapping for Vue, Svelte, Astro and plain HTML. **State the translation you made** rather than silently applying a React idiom to a stack that has a better one — every framework has its own version of the state contract, and using it is better than porting React's.

## Guardrails

- **Every removal names its replacement.** An element does a job: orient, prove, convert, act, inform. Remove the element, keep the job covered, and say which element now covers it.
- **Conventions stay.** Nav position, form order, checkout, table semantics, `Cmd+K`, the back button. These are load-bearing user knowledge. Diverge on type, color, density, motion, copy and structure instead. An app that is hard to use is not distinctive, it is broken.
- **Accessibility outranks aesthetics, always.** No decision may drop body text below 4.5:1, remove a focus indicator, shrink a touch target below 24×24 CSS px (WCAG 2.2 AA; build to 44 as the house standard), or ignore `prefers-reduced-motion`.
- **Never simplify away** input validation at a trust boundary, authorization on a mutation, error handling that prevents data loss, or anything the user explicitly asked for. Everywhere else, take the lazier rung.
- **Parameterize per project.** If every app built with this skill looks alike, the skill has manufactured a new default inside one cycle. Derive the palette from the project's own material, and invent the signature and the competence moment from the domain, never from a recipe.
- **Keep receipts.** `DESIGN.md` gets a `## Kept` section listing what looks like a tell but is deliberate, with the reason. It makes restraint visible instead of indistinguishable from oversight.

## Agent compatibility

Plain Markdown against the open `SKILL.md` standard, requiring no tool by name. Degrade honestly: run what the host supports and state which gates you could not run rather than reporting them green.

| Host | Verify with |
|---|---|
| **Claude Code** | Browser pane (`preview_start`, `navigate`, `computer` screenshot, `resize_window`, `read_console_messages`), plus Bash for the grep gates and the build |
| **Codex / Cursor** | Shell for the grep gates and the build; browser tools where enabled, otherwise request screenshots |
| **Any other agent** | The grep gates and the build always run. Label the visual and interaction gates unverified |

`codex/` carries the Codex CLI port: a self-contained `/build-web-app` prompt, an always-on
`AGENTS.md` of eleven rules that hold on ordinary UI edits outside a guided build, and install
notes. `gates.sh` runs on ripgrep or plain grep, so it works in a bare container.

## Related skills

Use when the host provides them, skip silently otherwise.

| Skill | Used at | For |
|---|---|---|
| `stop-design-slop` | 0, 1, 5 | Direction specs, color and type derivation, the 64 craft details, the visual tell catalog |
| `design-taste` | 1, 3, 5 | Motion craft, the eight states in depth, the pre-flight matrix |
| `frontend-design` | 0 | Brief-first aesthetic direction and the signature element |
| `ponytail` | 1, 4 | The YAGNI ladder on stack and abstraction decisions |
| `vercel-react-best-practices` | 4, 6 | The 70 React and Next performance rules; `async-*` and `bundle-*` are the ones that matter at build time |
| `web-design-guidelines` | 7 | Vercel Web Interface Guidelines as a lint pass |
| `fortify` | 6 | Security review when the app has auth, payments, uploads, or a database |
| `dataviz` | 4 | Any chart, before the first line of chart code |
| `humanizer` | 5 | Marketing copy, docs and blog prose. UI copy is covered here |
