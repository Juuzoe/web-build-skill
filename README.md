# build-web-app

Build a web app that does not read as AI-generated. A skill for Claude Code and OpenAI Codex.

## The idea

Slop is what a build produces when you defer decisions.

Every decision you skip resolves to the model's default. Models and scaffolds share those defaults,
so two teams who skip the same forty decisions ship the same app. No tool paints an "AI look" over
your work. You are looking at the residue of forty unmade choices.

Three things follow from that.

**Fix at write time, not review time.** An audit finds a deferred decision after it has hardened into
ninety files. Each fix becomes a refactor, you make the refactors one at a time, and independent
fixes do not agree with each other. That is how a de-slopped app ends up more incoherent than the
generic one it replaced. Making the same decision before the dependent code exists costs one line.
So this skill never hands you a findings list. Every rule reads as *write it this way*, and it fires
at the phase where you write that code.

**An app gives itself away through the states nobody built.** A landing page has one state. An app
has ten per surface: loading, first-run-empty, filtered-empty, partial, ready, stale, error,
forbidden, not-found, offline. A generated app ships the happy path and one centered spinner. Then
the table has no empty state, the form loses your input on a failed submit, the filters vanish on
refresh, and every action sits in a 400ms dead zone. Users read that as *nobody used this*, which is
the same signal as *nobody made this*.

**Order beats rules.** Tokens before components, the state contract before the happy path. Build the
happy path first and you bolt the states on afterward. Build the state contract first and a
component cannot ship without them.

## How it relates to stop-design-slop

|  | stop-design-slop | build-web-app |
|---|---|---|
| When | Code exists | Code does not exist yet, or you are extending it |
| Output | Findings, tiers, a score | Working code, three spec files, passing gates |
| Catalog | 292 tells, diagnostic | 224 app tells, each with its fix inline |
| Scope | Sites and pages: visual and copy | Apps: shell, data, forms, state, engineering |

They compose. For colour math, type selection or a named art direction, this skill hands off to
[stop-design-slop](https://github.com/Juuzoe/stop-design-slop) rather than restating it.

## Install

### Claude Code

```bash
git clone https://github.com/Juuzoe/web-build-skill.git ~/.claude/skills/build-web-app
```

On Windows, clone anywhere and junction it:

```powershell
git clone https://github.com/Juuzoe/web-build-skill.git C:\skills-handbook\build-web-app
New-Item -ItemType Junction -Path "$env:USERPROFILE\.claude\skills\build-web-app" -Target "C:\skills-handbook\build-web-app"
```

Then run `/build-web-app` in any project.

### Codex

```bash
git clone https://github.com/Juuzoe/web-build-skill.git /tmp/bwa
mkdir -p ~/.codex/prompts
cp /tmp/bwa/codex/prompts/build-web-app.md ~/.codex/prompts/
cp /tmp/bwa/gates.sh ./gates.sh && chmod +x ./gates.sh
```

Run `/build-web-app`. For rules that apply on every UI edit rather than inside a guided build, append
`codex/AGENTS.md` to `~/.codex/AGENTS.md`. Most slop arrives through one-off edits, so that half
carries more weight than the guided pass.

## Use

```
/build-web-app              fresh build, phases 0 to 7
/build-web-app spec         the three spec files, no code
/build-web-app feature      add a surface to an existing app
/build-web-app retrofit     existing app, no specs
/build-web-app sprint       one-day app, gates unchanged
/build-web-app check        run the gates, change nothing
```

The skill picks a mode when you do not name one. No `package.json` means a fresh build. An existing
`DESIGN.md` means a feature.

## The build order

```
0 COMMIT      brief, three spec files, six commitments        no code
1 FOUNDATION  stack, scaffold, token layer, defaults deleted  one commit
2 SHELL       routes, layout, nav, error and loading bounds   the frame
3 PRIMITIVES  eight components, eight states each             no features yet
4 SURFACES    features, data layer, URL state                 the app
5 CRAFT       the details that read as a hand                 the difference
6 HARDEN      a11y, perf budget, security, real error paths   the floor
7 VERIFY      gates, run it, judge it                         the exit
```

Two rules hold that order together. No primitive ships without its eight states. And no phase-4
surface introduces a colour, radius, shadow, size, spacing value or duration that is not already a
token from phase 1. If you need one, go back to phase 1 and add it there, once. That second rule is
what stops ninety files from each carrying their own approximate gray.

## What is in it

| File | Covers |
|---|---|
| `SKILL.md` | The spine: phases, modes, guardrails, the ship gate |
| `references/phases.md` | Entry and exit conditions per phase, the three spec templates |
| `references/modes.md` | SPEC, FEATURE, RETROFIT, SPRINT, CHECK |
| `references/app-slop.md` | 224 app tells (A1 to A224) in 20 sections, each with its fix |
| `references/states.md` | Eight component states, ten screen states, how to make them unskippable |
| `references/primitives.md` | The eight components: API, behaviour, states as part of the contract |
| `references/stack.md` | A stated default per layer, and the condition that justifies deviating |
| `references/tokens.md` | Token tiering, modes, and deleting framework defaults rather than overriding |
| `references/architecture.md` | Feature-first structure, the server/client boundary, naming |
| `references/wiring.md` | Scaffold, env, database, auth, billing and CI as working code |
| `references/patterns.md` | Tables, forms, search, filters, dialogs, settings, onboarding |
| `references/data-layer.md` | Fetching, mutation, optimistic update, URL as state, the auth boundary |
| `references/datetime.md` | Three timestamp storage shapes, five date bugs that ship, money as one type |
| `references/copy.md` | UI writing: the anatomy of each string type, the word list, the copy pass |
| `references/motion.md` | App motion, which differs from landing-page motion |
| `references/responsive.md` | What mobile means for an app, and the mechanics that fail on real devices |
| `references/offline.md` | Four offline tiers, real connectivity detection, the outbox |
| `references/shipping.md` | The API envelope, the feature-flag lifecycle, release safety, observability |
| `references/harden.md` | Accessibility, performance budget, security, and the paths that exist in production alone |
| `references/verify.md` | Runnable gates, the exercise list, the judge rubric, the two scores |
| `gates.sh` | 36 binary checks on a built TypeScript app, ripgrep or plain grep |
| `examples/` | A filled `PRODUCT.md`, `DESIGN.md`, `STACK.md`, and an annotated before/after surface |
| `codex/` | The Codex port: one self-contained prompt plus always-on `AGENTS.md` rules |

## The gates

`gates.sh` runs 36 binary checks on a built TypeScript app: 33 on the source, plus the build, the
typecheck and a search of the built bundle for secrets. A lint script and server actions add one
check each. It works with ripgrep or plain grep, so it runs in a bare container.

```bash
./gates.sh src
SKIP_BUILD=1 ./gates.sh src     # skip build and typecheck while iterating
```

It catches raw hex outside the token file, framework palette classes, shadcn defaults left in place,
placeholder identities, fabricated metrics, `<div onClick>`, removed focus outlines, generic error
strings, view state held in `useState` instead of the URL, secrets in the built client bundle, and
server actions with no auth check.

Machines can check that much. The fifteen-minute exercise list in `references/verify.md` finds more
than all the gates combined, because it makes you delete the data, kill the network, and press the
back button.

## The ship gate

```
Slop Index <= 8         from the 224-tell catalog, lower is better
Commitment Score >= 5   of six commitments you can point at in the running app
```

Both, or it does not ship. Low slop with low commitment is the failure this skill exists to prevent:
every gate green, and an app nobody would recognise an hour later. Another polish pass makes it
worse, because polish on an uncommitted design produces a clean template.

## Credits

The wiring for auth, database, billing and CI adapts
[alirezarezvani/claude-skills](https://github.com/alirezarezvani/claude-skills) (`saas-scaffolder`,
`feature-flags-architect`, `api-design-reviewer`, `database-designer`), with the defects corrected
inline and marked. Their `saas-scaffolder` emits `stats-card.tsx`, a hero-features-pricing marketing
group and a `lib/utils.ts` drawer, so `references/wiring.md` §7 says which parts to take and which to
leave behind.

The dual scoring model and the art-direction handoff come from
[stop-design-slop](https://github.com/Juuzoe/stop-design-slop).

## License

MIT. See [LICENSE](LICENSE).
