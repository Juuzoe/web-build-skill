# build-web-app — OpenAI Codex CLI port

`/build-web-app` for the [Codex CLI](https://developers.openai.com/codex/cli): build a web app that
does not read as AI-generated, by making each decision at the moment it is cheap and writing the fix
into the code — never by auditing for it afterward.

## What it does

- **Decides before it builds.** Three spec files (`PRODUCT.md`, `DESIGN.md`, `STACK.md`) with every
  line filled, because an empty line is a decision handed back to the model and the model's answer
  is the same as everyone else's.
- **Deletes the defaults rather than overriding them.** The framework palette is removed in phase 1
  so `bg-blue-500` fails instead of shipping. Overriding leaves the shortcut working; deleting is
  what actually stops it at 11pm on a Thursday.
- **Builds the states before the happy path.** Ten screen states, eight component states, both
  empty states. This is where an app gives itself away, and it is the half a landing-page checklist
  never covers.
- **Ships runnable gates.** 36 binary checks on a built TypeScript app, plus a fifteen-minute exercise list that finds more
  than every gate combined.

## Codex vs the Claude Code skill

Same phases, same catalog, same ship gate. Three adaptations:

- **One self-contained prompt.** Claude Code loads reference files progressively as each phase
  needs them; Codex gets `prompts/build-web-app.md`, which carries the whole method — phases, spec
  templates, the state contract, the 27 instant tells, the gates and the scoring — in one file. The
  full 224-tell catalog and the per-phase depth stay in [`../references/`](../references/); clone
  the repo and read them when a phase needs more than the prompt carries.
- **`apply_patch` and `shell`.** Edits go through `apply_patch`, commands through `shell`.
  `gates.sh` runs on ripgrep *or* plain grep, so it works in a bare container with no extra install.
- **No browser pane assumed.** The grep gates, the build and `gates.sh` always run. The visual
  gates — the 5-second test, the category-reflex check, responsive behaviour — need a screenshot.
  Where Codex has no browser, **label those unverified rather than reporting them green**; the
  prompt says so explicitly and it is the rule that keeps the report honest.

## Install

```bash
git clone https://github.com/Juuzoe/web-build-skill.git /tmp/bwa
mkdir -p ~/.codex/prompts
cp /tmp/bwa/codex/prompts/build-web-app.md ~/.codex/prompts/build-web-app.md
cp /tmp/bwa/gates.sh ./gates.sh && chmod +x ./gates.sh    # optional, per project
```

Open Codex in any project and run `/build-web-app`.

**Optional — always-on guardrails.** Drop `codex/AGENTS.md` where Codex reads always-on
instructions, so the eleven rules hold on every UI edit, not only inside a `/build-web-app` pass.
This is the higher-leverage half of the port: most slop enters through ordinary one-off edits, not
through a guided build.

```bash
cp /tmp/bwa/codex/AGENTS.md ~/.codex/AGENTS.md        # global, all projects
# or project-scoped, merged into the project's own:
cat /tmp/bwa/codex/AGENTS.md >> ./AGENTS.md
```

## Usage

1. `cd` into the project.
2. Run `/build-web-app`, optionally with a mode: `spec`, `feature`, `retrofit`, `sprint`, `check`.
3. It infers the mode when you do not name one — no `package.json` is a fresh build, an existing
   `DESIGN.md` is a feature, an app with neither is a retrofit.
4. Phase 0 asks for the subject, audience, primary task and constraints in one message, then writes
   the three spec files and stops for your read before any code.
5. Phases 1 to 7 run in order. Phase 7 runs `./gates.sh`, exercises the app, and reports two scores.

## The ship gate

```
Slop Index <= 8            from the 224-tell catalog, lower is better
Commitment Score >= 5/6    of the six commitments, pointed at in the running app
```

Both, or it does not ship. **Low slop with low commitment is the failure this exists to prevent** —
every gate green and an app nobody would recognize an hour later. It is not fixable by more polish;
polish on an uncommitted design produces a very clean template.

## The three rules that are never skipped

Whatever the time budget, in every mode including `sprint`:

1. **The token layer** — skipping it saves twenty minutes and costs the entire visual coherence.
2. **The state branches** — a demo hits the empty and error states in front of an audience.
3. **The URL as state** — refresh and the back button are the difference between a tool and a demo.

Each costs minutes now and a day later.

## Deep references

`prompts/build-web-app.md` is self-contained. The full per-phase algorithms are **shared with the
Claude Code skill** in this repo's [`../references/`](../references/):

`phases.md` (entry/exit conditions, the three spec templates) · `modes.md` (SPEC, FEATURE, RETROFIT,
SPRINT, CHECK) · `app-slop.md` (all 224 tells with fixes, in 20 sections by surface) · `primitives.md` · `wiring.md` · `architecture.md` · `copy.md` · `motion.md` · `responsive.md` · `datetime.md` · `offline.md` · `shipping.md` · `states.md` (the
state contract) · `stack.md` (defaults, deviation conditions, and the non-React mapping) ·
`tokens.md` (making defaults unreachable, per framework) · `patterns.md` (tables, forms, search,
filters, dialogs, settings, onboarding) · `data-layer.md` (fetching, mutation, optimistic, URL
state, auth boundary) · `harden.md` (a11y, perf, security, production-only paths) · `verify.md`
(gates, exercise list, judge rubric).

A filled worked example of every phase-0 output, plus an annotated before/after surface, is in
[`../examples/`](../examples/). **Read its README before copying anything from it** — lifting its
palette is exactly the convergence failure the method exists to break.
