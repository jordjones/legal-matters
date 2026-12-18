---
schema_version: "2.1"
kind: atomic_skill
id: SK_OVL
name: reasoning-overlay
description: "Attach structured analytical discipline overlays (textualist statutory construction, expected-value decision tree, MSCD contract logic, or timeline impeachment grid) onto active seats without altering seat authority."
requires_matter: false
roster_seats: [vasquez, torres, thornton, librarian]
cli_tools: [lib/roster-validator.js, scripts/legal_evidence_ledger.js]
aliases: []
---

# `/reasoning-overlay` — Structured Analytical Discipline Overlays (`SK_OVL`)

Applies a rigorous formal reasoning lens onto an active workflow stage or standalone legal question without altering `CORE_SEATS` decision rights (`INV-AUTHORITY`), `INV-SEES` cold-read boundaries, or Seat 4 (`okafor`)'s absolute veto.

---

## Invocation

```text
/reasoning-overlay <textualist-elements|mscd-clause-logic|expected-value-tree|chronology-impeachment> [--matter <matter-slug>] [--target <file-or-question>]
```

---

## Canonical Overlays

| Overlay ID | Primary Seats | Analytical Structure Produced |
|---|---|---|
| `textualist-elements` | `vasquez` (or `B4 arthur-vance`), `thornton` | Decomposes statutes/regulations into conjunctive (`AND`) and disjunctive (`OR`) element trees, statutory definitions, private-right-of-action standing gates, affirmative-defense safe harbors, andlimitations clocks. |
| `mscd-clause-logic` | `vasquez` (or `B2 nadia-al-mansoor`), `okafor` | Maps every contract clause by MSCD language category (duty, discretion, condition, policy), checks defined-term closure, traces liability-cap vs indemnity carve-out arithmetic, and audits survival/precedence graphs. |
| `expected-value-tree` | `torres` (or `B3 kenji-takahashi`), `thornton` | Builds probability-weighted decision trees across settlement, regulatory escalation, and litigation paths, incorporating fee-shifting asymmetry, statutory caps, time/cost burn, and BATNA/ZOPA reservation bands. |
| `chronology-impeachment` | `librarian`, `okafor`, `thornton` | Aligns bilateral `evidence-ledger.json` events on a strict timestamp axis (`producing_party`, `SRC-ID`, `LOC-ID`), surfacing notice-clock defaults, post-hoc rationalizations, and documentary contradictions. |

---

## Step-by-Step Execution Protocol

1. **Ground Inputs**: When `--matter <slug>` is provided, validate `matters/<slug>/evidence-ledger.json` (`node scripts/legal_evidence_ledger.js validate matters/<slug>/evidence-ledger.json`) and load pertinent `references/regimes/<slug>/statute_map.md` authorities.
2. **Execute Structured Decomposition**: Run the selected overlay discipline using only verified `SRC-*`, `FAC-*`, and `AUTH-*` records. Flag any unverified factual premise `[PROOF GAP: <fact>]`, missing Principal datum `[PROFILE GAP: <field>]`, or uninspected legal citation `[VERIFY]`.
3. **Centerpiece & Veto Filter**: Identify the single highest-leverage dispositive node (`Centerpiece Principle`, `protocol/quality_standards.md`) and run Seat 4 (`okafor`) review so quantitative probability estimates or adverse-branch notes remain segregated inside `matters/<slug>/strategy/` and never leak into outbound correspondence (`INV-PRIVACY` / `INV-SEES`).
