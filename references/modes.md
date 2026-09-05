# Modes: the six entry points and what each one actually runs

`SKILL.md` names six modes. This file is their procedure. A mode you can invoke and cannot execute is worse than no mode.

Pick by inference, not by asking:

```
package.json absent                        → BUILD
DESIGN.md present, new surface requested   → FEATURE
app exists, no DESIGN.md                   → RETROFIT
"spec" / "plan" / "just the spec"          → SPEC
"quick" / "prototype" / "by tonight"       → SPRINT
"check" / "audit" / "score this"           → CHECK
```

When two fit, the narrower one wins. When the user names a mode, the user wins.

---

## BUILD — phases 0 to 7

The default and the one `phases.md` documents in full. Nothing to add here.

**The one thing that goes wrong:** starting at phase 1 because phase 0 feels like paperwork. The three spec files are not documentation; they are the decisions, and skipping them means making the same decisions later, worse, forty times. If the user is impatient, run SPRINT — which still writes them, compressed — rather than skipping phase 0.

---

## SPEC — phase 0 only

Produce `PRODUCT.md`, `DESIGN.md` and `STACK.md`, write no code, stop.

Use when the user wants to decide before building, is handing the spec to someone else, or is evaluating whether to build at all.

**Procedure**

1. Run the brief interview from `phases.md` §"Getting the brief". One message for everything missing, not four.
2. Fill all three files. **Every line.** A `<placeholder>` left in place is the failure of this mode — the entire deliverable is that no line is blank.
3. Where a decision genuinely depends on something unknown, write the decision you would make *plus* the trigger that would change it, under `## Open`. That is a filled line. `<TBD>` is not.
4. Show the user the three commitments most likely to be contested — usually the direction, the density, and the competence moment — and say plainly which you would change first if they disagree.

**Exit:** three files, no `<`, no `TBD`, no empty table cells.

```bash
rg -n '<[a-z][^>]*>|TBD|TODO' PRODUCT.md DESIGN.md STACK.md   # must be empty
```

---

## FEATURE — phases 3 to 7, scoped

An app that already has a `DESIGN.md`. You are adding one surface, not reopening the system.

**Procedure**

1. **Read `DESIGN.md` and `PRODUCT.md` first.** Not the codebase first — the spec first, so you inherit decisions instead of re-deriving them from whatever file you happened to open.
2. **Inventory before building.** Grep for the primitives that already exist. A second `<Button>` because you did not look is the most common way a design system rots.
3. Phase 3 only if the surface needs a primitive that does not exist. Build it into the shared layer with all eight states, not into the feature folder.
4. Phase 4 as normal: states first, URL contract, then the happy path.
5. Phases 5 to 7 scoped to the new surface plus anything it touched.

**The binding constraint:** no new token. If the surface needs a colour, radius, spacing or duration that is not in the token layer, you have found a gap in the system — record it in `DESIGN.md` under `## Open` with the surface that exposed it, and build against the nearest existing token. Adding a token mid-feature is how an app ends up with three grays that are almost the same.

**Never silently upgrade to a redesign.** If the honest answer is "this surface reveals the type scale is wrong", say that, finish the feature against the current scale, and let the user decide whether to open phase 1.

**Exit:** the new surface passes its `app-slop.md` sections and its state contract; `rg` for new hex and off-scale values returns nothing; the rest of the app is unchanged in the diff.

---

## RETROFIT — reconstruct the spec, then phases 1 to 7

An app exists. There is no `DESIGN.md`. The code already made every decision, badly and implicitly, and your job is to make them explicit before changing anything.

This is the hardest mode and the one most likely to make things worse, for the reason in `stop-design-slop/references/method.md`: independent repairs do not agree with each other, and their disagreement reads worse than consistent genericness.

**Procedure**

### 1. Extract what the code already commits to

Do not design. Measure. The app has a de facto system; write it down.

```bash
# Every colour actually in use, by frequency — the top few are the real palette
rg -oh '#[0-9a-fA-F]{3,8}\b|oklch\([^)]*\)|hsl\([^)]*\)' src/ | sort | uniq -c | sort -rn | head -30

# Every radius, shadow, font-size and spacing value actually in use
rg -oh 'rounded-[a-z0-9]*|border-radius:[^;]*' src/ | sort | uniq -c | sort -rn
rg -oh 'shadow-[a-z0-9]*|box-shadow:[^;]*'     src/ | sort | uniq -c | sort -rn
rg -oh 'text-[a-z0-9]*|font-size:[^;]*'        src/ | sort | uniq -c | sort -rn
rg -oh '\b[pmg][xytblr]?-[0-9]+\b'             src/ | sort | uniq -c | sort -rn | head -20

# The nav, which is the de facto product definition
rg -n 'href=|to=' src/**/nav* src/**/sidebar* 2>/dev/null
```

A palette of 40 near-identical grays is the normal result. That count *is* the finding.

### 2. Write `DESIGN.md` describing the app as it is

Fill every block with what the code does today, not what you wish it did. Mark each line `keep` or `change`. This file is now the diff target, and it is the first time the app has had one.

Write `PRODUCT.md` from the nav, the routes and the database schema. If you cannot state the primary task from reading the app, that is the headline finding and it outranks every visual one.

### 3. Consolidate, do not restyle

Phase 1, but as a consolidation: pick the intended value from each cluster of near-identical values and collapse the cluster onto it. Forty grays become six. This changes almost nothing visually and it is the change that makes every later change possible.

**One atomic commit. Verify visually before and after.** If the app looks different, you restyled rather than consolidated — revert and pick more conservative representatives.

### 4. Then the phases, in order, on what exists

- Phase 2: add the missing error and loading boundaries. Almost always missing, always cheap, always high value.
- Phase 3: give the existing primitives their missing states. Do not rewrite them.
- Phase 4: work `app-slop.md` surface by surface, highest-traffic surface first.
- Phases 5 to 7 as normal.

### 5. Only then, if asked, change the direction

A direction change on a retrofitted app is a `stop-design-slop` REDESIGN, and it needs an explicit word from the user. Do not drift into it.

**The rule that keeps RETROFIT safe:** every commit is either *consolidation* (no visual change) or *repair* (fixes something broken). Neither is *restyling*. If a commit is restyling, you have left RETROFIT and need permission.

---

## SPRINT — one day, gates unchanged

A prototype, a demo, a weekend build. The user is trading scope for time, and the job is to trade the right things.

**What compresses**

| Phase | Compressed to |
|---|---|
| 0 COMMIT | 15 minutes. `PRODUCT.md` and `DESIGN.md` collapse into one page. `STACK.md` becomes a list with one-word reasons |
| 1 FOUNDATION | Palette deleted, ~12 tokens, one type pair. No dark mode unless it is the point |
| 2 SHELL | Routes plus a single shared error and loading boundary, not per-segment |
| 3 PRIMITIVES | Only what this app touches. Often four components |
| 4 SURFACES | One or two surfaces, done properly |
| 5 CRAFT | The five minimums only |

**What does not compress, ever**

These are not polish; cutting them produces something that is broken rather than something that is small:

- **The token layer.** Skipping it saves twenty minutes and costs the entire visual coherence, which is the thing a prototype is being judged on.
- **Empty, loading and error states** on every surface you build. A demo hits them in front of an audience.
- **Form input survives a failed submit** (A46).
- **Server-side authorization** if there is auth at all (A118). A prototype that leaks data is not a prototype, it is an incident.
- **No secrets in the client bundle** (A119).
- **Focus visible** (A88).
- **The competence moment.** It is the only reason anyone will remember the demo. Cut a whole feature to keep it.

**What to cut instead:** routes, entities, settings, admin surfaces, dark mode, responsive polish below tablet, tests beyond the one end-to-end path, and every "we'll need this eventually".

**Say what you cut.** End with three lines: what is real, what is stubbed, what is missing. A prototype presented as finished is the one way a sprint fails badly.

---

## CHECK — audit only, change nothing

Score an app against this skill without touching it. The one mode that produces findings rather than code.

**Procedure**

1. Run every runnable gate in `verify.md` §1.
2. Walk `app-slop.md` surface by surface against the running app. Record each hit as `A<n>, where, severity`.
3. Run the exercise list in `verify.md` §2 — this finds more than the greps and it is the part people skip because it takes fifteen minutes.
4. Score both axes. Report the per-section breakdown, not just the index.
5. Audit the six commitments. A commitment you cannot point at in the running app is absent.
6. **Change no files.** Not even an obvious one-line fix. If the user wants fixes, that is FEATURE or RETROFIT, and mixing them means the report describes an app that no longer exists.

**Report the two numbers together and say which gap matters.** An app at Slop 6 / Commitment 1 is not a good app that needs polish — it is the bland failure, and reporting only the low slop index would be actively misleading.

**Degrade honestly.** A gate you could not run is not a gate that passed. Name it.

---

## Mode transitions

| From | To | When | Requires |
|---|---|---|---|
| CHECK | RETROFIT or FEATURE | User wants the findings fixed | Their explicit go-ahead |
| SPEC | BUILD | Spec approved | Nothing; this is the intended path |
| FEATURE | phase 1 | The feature exposed a genuine token gap | User's decision, recorded in `## Open` |
| RETROFIT | REDESIGN | Direction itself is the problem | An explicit word, and it is `stop-design-slop`'s job, not this skill's |
| SPRINT | BUILD | The prototype is becoming the product | Run phase 0 properly, now, before the shortcuts calcify |

The last row is the one that matters in practice. A sprint that quietly becomes production is how most of the apps this skill exists to prevent came to exist.
