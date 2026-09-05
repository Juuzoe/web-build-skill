# Verify: the gates, the judgement, the two scores

Phase 7. Three kinds of check, in order of how much they can be automated. Run all three — each catches what the others cannot.

1. **Gates** — runnable, binary, no taste involved.
2. **Exercise** — run the app and use it, because a build passing is not an app working.
3. **Judge** — evaluate the render against a rubric written for *this* brief, because a checklist cannot tell you whether the thing is any good.

---

## 1. The runnable gates

**`../gates.sh` runs every check in this section.** It works on ripgrep or plain grep, needs nothing else, exits 1 on any FAIL, and separates FAIL (binary) from WARN (needs a human to look).

```bash
./gates.sh src              # everything
SKIP_BUILD=1 ./gates.sh src # fast pass while iterating
NO_COLOR=1 ./gates.sh src   # for CI logs
```

The individual patterns are listed below so you can run one at a time, adapt them to a different layout, or explain a hit. They take under a minute and they catch the mechanical half of the catalog.

### Build and types

```bash
npm run build                 # must pass with zero warnings you have not read
npx tsc --noEmit              # zero errors
npm run lint                  # zero errors
```

### Token discipline

Should be empty by construction if phase 1 held. A hit means a component will not follow a token change.

```bash
# Raw hex outside the token file
rg -n '#[0-9a-fA-F]{3,8}\b' --glob '!**/tokens.css' --glob '!**/*.svg' src/

# Framework palette classes
rg -n '\b(bg|text|border|ring)-(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-[0-9]{2,3}\b' src/

# Arbitrary off-scale values
rg -n '\[[0-9]+px\]' src/

# System bypasses
rg -n 'z-index:\s*9{3,}|!important' src/

# shadcn default radius left in place  (A109). 0.625rem is the current default; 0.5rem the older one
rg -n -- '--radius:\s*0\.(5|625)rem' src/
```

### Placeholder and honesty

The generic placeholder greps below catch `lorem ipsum` and `john doe`. They catch none of the
strings an actual scaffold ships with, and those are the faster read on a generated app.

```bash
# shadcn/ui dashboard-01 section cards — the block most agents install first  (A14, A101)
rg -n 'Total Revenue|New Customers|Active Accounts|Growth Rate' src/
rg -n '\$1,250\.00|45,678|Trending up this month|Down 20% this period' src/
rg -n 'Strong user retention|Steady performance increase|Acquisition needs attention' src/
rg -n 'Engagement exceed targets' src/   # a grammar error shipped in the block — a hit proves
                                         # nobody read the screen

# its chart and table
rg -n 'Total Visitors|Total for the last 3 months' src/
rg -n 'Eddie Lake|Jamik Tashpulatov' src/
rg -n 'Section Type|Past Performance|Key Personnel|Focus Documents' src/

# the two nav items nobody's domain actually has  (A1)
rg -n 'Lifecycle|Word Assistant' src/

# the name a model reaches for when it has to invent one
rg -ni 'Pulse|Nucleus' src/
```

The first blocks are deletions. The last is a judgement: given one analytics-dashboard brief,
**six of eight independent generators named the product some form of *Pulse*** — a name the model
arrived at is a name your competitors already have, because they ran the same generator. A name
derived from `PRODUCT.md` is not.

Note what this catches that a palette audit does not. An app can pass every token gate above, ship a
bespoke ramp and a custom radius, and still say `Eddie Lake` in the reviewer column. The visual layer
is the layer people fix; the content layer is the layer that proves nobody read the screen.


```bash
rg -ni 'lorem ipsum|john doe|jane doe|example\.com|acme|\bfoo\b.*\bbar\b|TODO|FIXME|XXX' src/
rg -n '99\.9+%|10,000\+|1,234|Trusted by' src/          # fabricated metrics (A102)
rg -n '—' src/ --glob '*.{tsx,jsx,ts,js,md}'            # em dashes in UI copy (A105)
```

### Accessibility statics

```bash
# Interactive divs  (A90)
rg -n '<div[^>]*onClick' src/

# Removed focus  (A88)
rg -n 'outline:\s*none|outline-none' src/               # each hit must have a :focus-visible replacement

# Images without alt
rg -n '<img(?![^>]*\balt=)' src/ -P

# Unlabelled inputs — review each hit by hand
rg -n '<input' src/ | rg -v 'aria-label|id='
```

### State coverage

```bash
# Centered spinners as the only loading state  (A61)
rg -n 'animate-spin' src/

# The generic error string  (A104)
rg -ni 'something went wrong|an error occurred' src/

# The generic empty state  (A63)
rg -ni '>\s*(No data|No results|Nothing here)\s*<' src/

# Numeric columns without tabular figures  (A25) — expect hits, review each
rg -n 'tabular-nums|font-variant-numeric' src/ | wc -l
```

### Security

```bash
# Secrets in the built client bundle  (A119) — the highest-value single gate here
rg -n 'sk_live|sk_test|SECRET|PRIVATE_KEY|_KEY=|Bearer ' .next/static dist/ 2>/dev/null

# Client-exposed env vars — read every hit and confirm each is meant to be public
rg -n 'NEXT_PUBLIC_|VITE_' src/

# Server actions without an auth check  (A118) — review each file this lists.
# NOTE: `rg -L` is --follow (symlinks) and OVERRIDES --files-without-match, so the short form
# prints the files that DO have a check — the exact inverse. There is no short form; spell it out.
rg -l "'use server'" src app | xargs -r rg --files-without-match   -e requireSession -e verifySession -e 'auth\(' -e 'getUser\('

# Unsanitized HTML
rg -n 'dangerouslySetInnerHTML' src/
```

### Performance

```bash
npx -y lighthouse http://localhost:3000 --form-factor=mobile --throttling.cpuSlowdownMultiplier=4 --quiet --chrome-flags="--headless"

# Barrel imports of large libraries  (A122)
rg -n "from '(lucide-react|@mui/material|lodash|date-fns)'" src/
```

### The runtime gate

```bash
# Console must be clean on every route. Errors here are the loudest nobody-ran-this signal.
```

Load each route with devtools open, or via `read_console_messages` in a browser-capable host. Zero errors, zero React key warnings, zero hydration mismatches.

---

## 2. Exercise the app

A build that passes is not an app that works. Run it and do these, in order. This takes fifteen minutes and finds more than every gate above combined.

- [ ] **Complete the primary task** from `PRODUCT.md`, start to finish, as a new user would.
- [ ] **Complete it again with the keyboard only.** No mouse. This is also the accessibility check and the competence-moment check.
- [ ] **Delete all the data on an established account** and walk every route. This exercises *cleared*, not first-run — any route showing first-run copy here is a bug.
- [ ] **Sign up as a brand-new account in a private window** and walk every route creating nothing. This is the only way to reach the real first-run states (A63, A64), and it is the path that decides whether the product is kept.
- [ ] **Seed realistic volume** and walk every list. Pagination, sorting and query time.
- [ ] **Kill the network** mid-session. Every failure has a message and a working retry (A65, A66, A69).
- [ ] **Refresh on every surface** with filters and sort applied. Land in the same view (A93).
- [ ] **Press back five times** after five actions. Arrive where you started (A94).
- [ ] **Submit a form with bad input**, then fix it. The input survived, errors are specific and linked (A46, A47, A48).
- [ ] **Double-click the submit button.** One record created (A45).
- [ ] **Resize to 375px** and walk the primary flow.
- [ ] **Second browser.** Safari especially.
- [ ] **Toggle the theme** on every surface if the app has one.
- [ ] **Type a 200-character name** into a record and open every view that shows it.

---

## 3. Judge the render

A checklist cannot evaluate quality; it can only evaluate conformance. This step is where the difference between a correct app and a good one gets caught.

### The 5-second test

Screenshot the primary surface. Before any analysis, write one sentence describing your first impression. **If that sentence contains "generic", "template", "dashboard", "clean" as the only adjective, or the name of a component library, that sentence is the headline of the report.** Do not soften it.

### The category-reflex check, at two altitudes

1. Could someone guess the product category from the palette and type alone? If yes, the visual direction is the category's reflex and not a decision.
2. Could someone guess the *app* from a screenshot with the copy blurred out? If no, nothing in the layout, density or structure is specific to this product.

Failing either is a `DESIGN.md` problem, not a CSS problem. Return to phase 0 rather than adjusting shadows.

### The rubric

Write five to eight criteria for *this* brief, then score the render against them. Not generic criteria — criteria that would be different for a different app. Examples for a dispatch tool:

> - A dispatcher can see which loads are late without reading any text.
> - The primary screen fits a full shift's work without scrolling at 1440px.
> - The busiest action is reachable in one keystroke.
> - Numbers are comparable down every column at a glance.
> - The interface uses the words dispatchers use, not the words the database uses.

A rubric that would apply unchanged to any app is not a rubric; it is this file, and you have already run it.

### The commitments audit

Open `DESIGN.md` and find each of the six in the running app:

| # | Commitment | Present? | Where |
|---|---|---|---|
| 1 | Focal point | | |
| 2 | Tension | | |
| 3 | Signature asset, three roles | | |
| 4 | The uncommon decision | | |
| 5 | Named exception | | |
| 6 | Competence moment | | |

A commitment you cannot point to is not present. This table is the Commitment Score.

---

## 4. Scoring

```
raw              = 3 × instant + 2 × strong + 1 × mild        from app-slop.md hits
Slop Index       = round(100 × raw / (raw + 40))              0 to 100, lower is better
Commitment Score = how many of the six commitments you can point at   0 to 6
```

Report the **per-section breakdown** next to the index. One number hides which half is broken: an app at 34 whose states section carries 20 of it needs a states pass, not a redesign.

| Slop | Commitment | Verdict | Do |
|---|---|---|---|
| high | low | Generated | Work the catalog, then fill `DESIGN.md` |
| high | high | Opinionated but sloppy | Work the catalog only |
| **low** | **low** | **Bland** | **Return to phase 0. More polish makes it worse** |
| low | high | Ship it | |

### Ship gate

All of:

- Slop Index at or below **8**
- Commitment Score **5 or more** of 6, including the competence moment, including the competence moment
- Every runnable gate green, or the failure explicitly accepted in writing
- The exercise list completed, not skimmed
- Zero console errors on every route
- No regression against phase 5 in contrast, focus visibility, bundle size, or mobile layout

### The bland failure, specifically

Low slop and low commitment is the outcome this skill exists to prevent, and it is the one that feels like success while you are in it: every gate green, nothing wrong anywhere, and an app nobody would recognize an hour later. It is not fixable by another polish pass — polish applied to an uncommitted design produces a very clean template. The fix is upstream: fill the six commitments properly and propagate them, which means going back to phase 0.

---

## 5. The report

Short. Six parts:

```markdown
## Build report

**5-second impression:** <the one sentence, unsoftened>

**Slop Index:** <n> — <per-section breakdown>
**Commitment Score:** <n>/6 — <which are present>

### Gates
<pass/fail per gate; every failure named, none quietly omitted>

### What this app commits to
<the six commitments, each with where it lives in the running app>

### Kept deliberately
<what looks like a tell and is not, with the reason — from DESIGN.md ## Kept>

### Open
<what a further pass would change, and what would trigger it>
```

**Report failures as failures.** A gate you could not run is not a gate that passed — say which and why. This is the same honesty rule the app's own error states are held to, and an agent that reports green on an unrun check has the same problem as a UI that shows success on an unconfirmed write.
