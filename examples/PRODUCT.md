# PRODUCT.md — Dispatch

SUBJECT:      A load board for the two dispatchers at a 40-truck regional flatbed carrier, replacing
              the shared spreadsheet they currently keep open on a second monitor all day.
AUDIENCE:     Two people, 6am to 6pm, on a 1440px desktop with a phone in the other hand. High
              interruption rate: a driver calls, they must find that load in under five seconds.
PRIMARY TASK: Reassign a load to a different driver, from a phone call, without losing their place.
SUCCESS:      A dispatcher stops keeping the spreadsheet open. Measured by asking them in week three.

## Domain vocabulary

These are the words dispatchers already say. They become routes, columns and button labels.

load    = one shipment, pickup to delivery. The atom of the business.
lane    = a recurring origin/destination pair. How rates and drivers are planned.
driver  = a person with hours-of-service limits. Not "user" — drivers do not log in.
tender  = an offer of a load to a carrier, accepted or rejected. A verb and a noun.
deadhead= driving empty to a pickup. The number everyone is trying to reduce.
detention = waiting at a dock past the free window. Billable, and always disputed.

VERBS:  tender, cover, reassign, roll (move to tomorrow), void

## Screens

| Route | The one job of this screen | Primary action | Empty state says |
|---|---|---|---|
| `/board` | See every load that is not delivered, sorted by what breaks first | Reassign | "No active loads. Tendered loads appear here once accepted." + [Add a load] [Paste a manifest] |
| `/loads/:id` | Everything about one load, on one screen, no tabs | Reassign | n/a — a load always exists |
| `/drivers` | Who is available, and their remaining hours | Assign a load | "No drivers yet. Add one, or import from your ELD." |
| `/lanes` | What we run repeatedly and what it pays | Set a target rate | "No lanes yet. Lanes appear after five loads on the same origin/destination pair." |

Note there is no `/dashboard`. The board *is* the dashboard, and a separate overview would
duplicate it (A22).

## Out of scope for v1

Invoicing. Driver-facing app. Rate negotiation. ELD integration beyond CSV import. Multi-carrier.
Reporting beyond the board. Anything a dispatcher does not do during a phone call.

## COMPETENCE MOMENT

**Paste a manifest.** Dispatchers receive load tenders as pasted text from broker emails — a block
of unaligned lines with a load number, a pickup, a delivery and a rate. The app accepts a paste
into an empty board, parses what it recognizes, shows a preview of what it found and what it did
not, and creates the loads. Nobody re-types a manifest.

This is the whole product in one interaction: it takes what they already do by hand and does it.
