# Phases: what each one produces and when it is done

Read this before any phase. It carries the entry and exit conditions, the three spec templates, and the recovery procedure for a phase whose output turned out wrong.

This file documents BUILD, the default mode. **For SPEC, FEATURE, RETROFIT, SPRINT or CHECK, read `modes.md` first** — each runs a different subset of these phases and RETROFIT in particular has a procedure of its own. A filled worked example of every phase-0 output is in `../examples/`.

## Why the order is the mechanism

A build has roughly the same set of decisions regardless of who makes it. What differs is *when*. Made early, a decision propagates for free — every later file inherits it. Made late, the same decision is a refactor across every file that already guessed.

Three decisions in particular are almost always deferred, and each one deferred costs about a day later:

| Decision | Cost at phase 1 | Cost at phase 6 |
|---|---|---|
| The token layer | One config file | Every component carries an approximate value; fixing them produces a diff nobody can review |
| The state contract | Three extra props per primitive | Every surface has a happy path only; states get bolted on and look bolted on |
| URL as state | One hook | Every list rewrites its filter handling, and two of them do it differently |

Those three are why the order exists. Everything else in the phase list could be reordered; those three could not.

## Entry and exit conditions

| Phase | Entry | Exit |
|---|---|---|
| 0 COMMIT | A request | `PRODUCT.md`, `DESIGN.md`, `STACK.md` all exist with no empty lines |
| 1 FOUNDATION | Phase 0 exit | App builds, framework palette unreachable, tokens in one commit, one page renders in the app's own type and colour |
| 2 SHELL | Phase 1 exit | Every route exists with its error and loading boundary; nav names domain nouns; app navigable end to end with no features in it |
| 3 PRIMITIVES | Phase 2 exit | Every primitive the app needs renders all eight states, demonstrated on one page |
| 4 SURFACES | Phase 3 exit | Each surface passes its section of `app-slop.md`, its state contract, and the refresh and back-button tests |
| 5 CRAFT | Phase 4 exit | The five craft minimums plus the named signature and competence moment are present |
| 6 HARDEN | Phase 5 exit | a11y, perf budget and security gates green |
| 7 VERIFY | Phase 6 exit | Slop Index at or below 8, Commitment Score 5 or more of 6, app run and exercised |

**A phase is not done because the code exists. It is done because its exit condition is demonstrably true.** If you cannot demonstrate it, say so and name what you could not check.

---

## Phase 0 — COMMIT

No code. Three files. This is the phase people skip and it is the phase that determines whether the app is distinguishable from every other app.

### Getting the brief

You need four things before you can write anything. Ask for what is missing, in one message, not four:

1. **The subject.** What is this, concretely, for a named domain. Not "a project management tool" — "a tool for the two people who schedule contract welders across six sites."
2. **The audience.** Who uses it, how often, from what device, under what pressure. A tool used eight hours a day by an expert and a tool used twice a month by a novice have opposite correct answers on density, confirmation, keyboard and defaults.
3. **The primary task.** The one thing this app exists to make fast. Everything else is secondary by definition.
4. **Constraints.** Regulated, offline-capable, embedded, public-sector, existing brand, existing stack. Constraints override aesthetic preference and they are cheaper to hear now.

If the user will not supply a subject, generate three candidate framings and force a pick. Do not proceed on "a generic app" — a generic brief has exactly one correct output and everyone already has it.

### Where the non-default decisions come from

From the domain, not from your taste. Concretely:

- **Vocabulary.** The nouns the users already say. These become routes, page titles, button labels and table columns. A tool that says `Loads` where the industry says `Loads` is instantly more credible than one that says `Items`.
- **Artifacts.** What does this work produce on paper today? A dispatch sheet, a lab notebook, a call sheet, a rack diagram, a shipping manifest. Its layout, density and conventions are a design direction that no competitor has, because it came from outside the model.
- **Pressure.** What goes wrong in this job, and how fast. That tells you which action needs a confirm, which needs an undo, and which needs to be one keystroke.
- **The number that matters.** In every domain there is one figure people check first. Find it and it becomes your focal point.

### PRODUCT.md

```markdown
# PRODUCT.md

SUBJECT:      <one sentence, concrete, domain-specific>
AUDIENCE:     <who, how often, on what, under what pressure>
PRIMARY TASK: <the one thing this makes fast>
SUCCESS:      <how you would know it worked, in one measurable sentence>

## Domain vocabulary
<noun> = <what it is>          <- these become routes and columns
<verb> = <what it does>        <- these become button labels

## Screens
| Route | The one job of this screen | Primary action | Empty state says |
|---|---|---|---|

## Out of scope for v1
<explicit list; this is what stops the build from sprawling>

## COMPETENCE MOMENT
<the one interaction that makes an expert think a practitioner built this>
```

### DESIGN.md

Extends the `stop-design-slop` template. Where that skill is available, fill its Type / Color / Geometry / Space / Motion / Copy / Commitments blocks from `stop-design-slop/references/derivation.md` and add the app blocks below. Where it is not, use the reduced derivation in `tokens.md`.

```markdown
# DESIGN.md

CONCEPT:       <one sentence every choice agrees with>
DIRECTION:     <named direction, or the domain artifact it derives from>
NEVER:         <3-6 exclusions>

## Type / Color / Geometry / Space / Motion
<see stop-design-slop/references/method.md for the full block, or tokens.md>

## Density                    <- app-specific
default:      <comfortable | compact>
row height:   <px, comfortable> / <px, compact>
toggle:       <yes, persisted per user | no, and why>

## Elevation                  <- app-specific
base:         <no shadow, border only>
raised:       <value + what uses it>
overlay:      <value + what uses it>
Rule: nothing renders a shadow that is not on this scale.

## Status encoding            <- app-specific
<state>: <colour token> + <second channel: glyph, word, position, fill>
Rule: never colour alone.

## Tables                     <- app-specific
numbers:      right-aligned, tabular-nums
empty cell:   —
truncation:   <clamp lines | ellipsis + title>
row separator: <striping | hairline>, one only
sticky header: yes

## Forms                      <- app-specific
labels:       above, always
validate:     blur, then change-after-error, then submit
dirty guard:  <beforeunload + router guard | autosave draft>
primary:      <position and weight>

## Keyboard map               <- app-specific
Escape:       closes topmost layer, then clears search
Enter:        submits single-line forms
Cmd+Enter:    submits from textarea
Cmd+K:        <what>
<app shortcut>: <what>

## Commitments
1. FOCAL POINT:        <element>
2. TENSION:            <element that breaks the container>
3. SIGNATURE ASSET:    <device> in <role A>, <role B>, <role C>
4. UNCOMMON DECISION:  <what competitors would not do>
5. NAMED EXCEPTION:    <where the system is broken on purpose>
6. COMPETENCE MOMENT:  <from PRODUCT.md>

## Kept
<what looks like a tell but is deliberate, and why>

## Open
<decisions deferred, with the trigger that will force them>
```

### STACK.md

```markdown
# STACK.md

| Layer | Choice | Why this, here |
|---|---|---|
| Framework | | |
| Styling | | |
| Components | | |
| Data | | |
| Forms | | |
| Validation | | |
| Auth | | |
| DB | | |
| Deploy | | |

## Not installing
| Rejected | Because |
|---|---|

Rule: a row with an empty "why" does not get installed.
```

That last rule does most of the work. `stack.md` carries the defaults and the conditions for deviating.

---

## Phase 1 — FOUNDATION

Read `stack.md`, then `tokens.md`.

1. Scaffold with the framework's own tool. Do not hand-roll a scaffold.
2. **Delete the framework palette in the same commit.** Not "override" — delete, so a stray `bg-blue-500` fails the build rather than shipping.
3. Write the token layer from `DESIGN.md`. One commit, every token, no components yet.
4. Render one page — a heading, body text, a button, an input — and look at it. If it looks like the framework's demo, the tokens did not land.

**Exit test:** screenshot the page. Someone who knows the framework should not be able to name it from the screenshot.

---

## Phase 2 — SHELL

Routes, layout, nav, boundaries. Still no features.

Per route segment, at creation time: the page, its `error` boundary with a real recovery action, and its `loading` boundary sized to the content that will arrive. Writing these later means writing them badly, because by then the happy path defines the shape.

Nav from `PRODUCT.md`'s vocabulary. Check A1 to A13 before you commit the shell — every one of them is a fifteen-second fix now and a fifty-file change later.

**Exit test:** click every route. Every route renders. Break one deliberately (throw in a page component) and confirm the boundary catches it and the rest of the app still works.

---

## Phase 3 — PRIMITIVES

Read `states.md`. Build only the primitives this app needs — the YAGNI rung applies hard here. The eight in `primitives.md`: button, input (with its field wrapper), select/combobox, dialog, table, badge/status, one feedback surface, and skeleton. Eight, not forty. A checkbox is usually a variant of the field wrapper, not a ninth primitive.

The eight states are a build requirement, not a review item. A button whose loading state you will "add later" is not a button, it is a div you will have to revisit from every call site.

**Exit test:** one page rendering every primitive in every state, side by side. Keep it — it is the cheapest regression check you will ever have, and it costs one route.

---

## Phase 4 — SURFACES

Read `patterns.md`, `data-layer.md`, and the `app-slop.md` sections for what you are building.

Per surface, in this order:

1. **The state branches first.** Empty (both kinds), loading, error, forbidden. Before the success branch.
2. **The data contract.** What it fetches, in parallel, with what cache and what invalidation.
3. **The URL contract.** Which of filter, sort, page, query, tab, selection and open-record live in the URL. Almost all of them do.
4. **The success branch**, which now has to fit the shape the states established.
5. **The mutations**, with optimistic update on the frequent ones and error surfacing at the mutation site.

**The token rule binds here:** no new colour, radius, shadow, size, spacing or duration. If you need one, stop, add it to `DESIGN.md` and the token layer deliberately, then continue. This is the rule that keeps the app coherent, and it is the one most often broken at 11pm.

**Exit test per surface:** refresh with filters applied and land in the same view. Press back five times after five actions and arrive where you started. Delete all the data and see a real empty state. Kill the network and see a real error with a working retry.

---

## Phase 5 — CRAFT

The `mild` entries across `app-slop.md` sections 3 to 10, and where available `stop-design-slop/references/craft-details.md`.

The five that pay most:

1. `font-variant-numeric: tabular-nums` on every number in a column.
2. `Escape`, `Enter`, `Cmd+Enter` and one app shortcut wired and documented.
3. Relative time with the absolute value in `title`.
4. Optimistic update on the three most-used mutations.
5. One empty state written by someone who knows the next step.

Then the signature and the competence moment from `DESIGN.md`, if they are not already in.

---

## Phase 6 — HARDEN

`harden.md`. Accessibility, performance budget, security, production error paths.

---

## Phase 7 — VERIFY

`verify.md`. Gates, run, judge, score.

---

## When a phase's output turns out wrong

**A token is wrong (phase 1 discovered at phase 4).** Change it in the token layer, in one commit, and let it propagate. Do not patch the surface that revealed it. If the change is large enough to alter the app's character, it is a `DESIGN.md` amendment and gets recorded there.

**A primitive is missing a state (phase 3 discovered at phase 4).** Add it to the primitive, not to the caller. A state handled at three call sites will be handled three ways.

**The brief was wrong (phase 0 discovered at phase 4).** Stop and amend `PRODUCT.md`. Building on a brief you know is wrong produces an app that is internally consistent about the wrong thing, which is harder to fix than an incoherent one.

**You are in phase 6 and the app is generically pretty but has no commitments.** That is the low-slop, low-commitment failure. It is not fixable by more polish. Return to `DESIGN.md`, fill commitments 1 through 6 properly, and propagate them. Polish applied to an uncommitted design produces a very clean template.

**A previous pass damaged the app.** Reverting almost always beats repairing forward, for the reason in `stop-design-slop/references/method.md`: independent repairs do not agree with each other, and their disagreement reads worse than the original consistency.
