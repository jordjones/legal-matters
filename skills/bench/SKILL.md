---
schema_version: "2.1"
kind: atomic_skill
id: SK_BEN
name: bench
description: "Inspect active seat assignments, validate --sub <seat>=<bench> specialist substitutions, and evaluate run-receipt dip telemetry to recommend tactical bench swaps."
requires_matter: false
roster_seats: [torres, librarian]
cli_tools: [lib/roster-validator.js]
aliases: []
---

# `/bench` — Specialist Bench Substitution & Dip Telemetry (`SK_BEN`)

Manages the Four-Layer Roster Topology (`agents/README.md`) and validates `--sub <seat>=<bench>` substitutions under `INV-AUTHORITY` (`protocol/control_invariants.md` §3) via `lib/roster-validator.js`.

---

## Invocation

```text
/bench [--validate "<seat>=<bench>[,<seat2>=<bench2>]"] [--matter <matter-slug>]
```

---

## Specialist Bench Matrix (`lib/roster-validator.js`)

| Bench ID | Code & Persona File | Eligible Core Seats | Authority Classes | Arena Challenger? | Specialty |
|---|---|---|---|---|---|
| `claire-donovan` | `B1` (`agents/bench/B1_claire_donovan.md`) | `chen`, `principal-voice`, `reeves` | `persuasion`, `voice_authenticity`, `style_authenticity` | `true` | Subtractive FJC/Garner Counsel-Register Editor |
| `nadia-al-mansoor` | `B2` (`agents/bench/B2_nadia_al_mansoor.md`) | `vasquez`, `chen` | `legal_validity`, `persuasion` | `true` | Transactional & Commercial MSCD Deal Counsel |
| `kenji-takahashi` | `B3` (`agents/bench/B3_kenji_takahashi.md`) | `sleuth`, `torres` | `public_osint`, `action_sequencing` | `false` | Quantitative Damages Waterfall & Penalty-Cap Analyst |
| `arthur-vance` | `B4` (`agents/bench/B4_arthur_vance.md`) | `thornton`, `vasquez` | `adversarial_challenge`, `legal_validity` | `true` | Former Appellate & Regulatory Enforcement Examiner |

**Hard Invariants (`INV-AUTHORITY`)**:
- Seat 4 (`okafor`, `concession_veto`) and Seat 9 (`librarian`, `record_integrity`) are **never subbable** (`UNSUBBABLE_SEAT`).
- Substituting into `chen` never overrides `chen`'s workflow auto-gate on neutral forms, compliance filings, pleadings, or `WF7` packets.

---

## Step-by-Step Execution Protocol

### Step 1: Validate Proposed `--sub` Flags
When `--validate "<seat>=<bench>"` is passed, run `validateSubstitutions()` from `lib/roster-validator.js` (`verifyFiles: true`), checking seat existence, `subbable` flag, `eligible_seats`, `authority_classes`, persona file presence, and the one-seat-per-specialist rule. Output the resolved 9-seat active roster table.

### Step 2: Matter Dip Telemetry Analysis (`--matter <slug>`)
1. Load all `matters/<slug>/runs/*/receipt.json` archives and pass them to `evaluateRosterTelemetry()` (`lib/roster-validator.js`).
2. Flag `SWAP_RECOMMENDED` whenever a subbable starter records `>= 2` consecutive hard-gate failures (`lib/style-gate.js` or Okafor `CRITICAL` draft catches) or an Arena `AB+BA` win rate `< 0.40` across `>= 3` Arena runs.
3. Combine receipt telemetry with the matter's `Archetype` in `matters/<slug>/matter_state.md` so Seat 5 (`torres`) outputs exact copy-paste `--sub` flags for the next `WF1` through `WF7` run.
