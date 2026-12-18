# Legal Matters Agent Roster (`agents/README.md`)

Schema Version: `2.1` | Enforced by: `lib/roster-validator.js`, `lib/workflow-runner.js`, and `scripts/lint-repo.js`

This directory defines the multi-agent legal persona architecture powering all Atomic Skills (`skills/`) and Bilateral Adversarial Legal Workflows (`workflows/WF1`–`WF7`). Every persona is domain-generalized across **Commercial Contracts**, **Regulatory & Entity Compliance**, and **Contested Bilateral Disputes**, and strictly isolated from private Principal data under `protocol/control_invariants.md` (`INV-PRIVACY`).

> **Interactive Browser View ("Archify" Firm Atlas):** Open [`agents/firm-architecture.html`](./firm-architecture.html) in any browser for the full interactive dark-SVG Firm Atlas and clickable persona cards (cross-linked with [`docs/architecture.html`](../docs/architecture.html)). The four standalone vector charts below also render natively on GitHub.

---

## Visual Firm Architecture ("What The Firm Looks Like")

### A. The 5 Separated Chambers of the Firm
Separates the **2 Un-Subbable Guardrail & Record Anchors** (`okafor` and `librarian`) from the **3 Functional Pods of Subbable Workhorses**, the **4-Specialist Tactical Substitution Bullpen** (`--sub <seat>=<bench>`), and the **3-Seat Blind Opposing-Counsel Panel** behind the `INV-SEES` Cold-Read Firewall:

![What The Firm Looks Like — The 5 Separated Chambers](./diagrams/firm_topology_and_wings.svg)

### B. Tactical Substitution Bullpen (`--sub`) & The 3-Seat Blind Drafting Arena (`WF5_ARENA`)

![Tactical Bench Swaps and WF5 3-Seat Blind Arena](./diagrams/firm_substitution_and_arena.svg)

### C. Inside the Deliberation Room — Live 3-Round Adversarial Clash (`R1 -> R2 -> R3`)

![Inside the Deliberation Room — 3-Round Firm Clash](./diagrams/firm_deliberation_clash.svg)

### D. Who Takes the Field — Seat Deployment & Auto-Gating Across `WF1`–`WF7`

![Who Takes the Field Across Workflows WF1-WF7](./diagrams/firm_workflow_lineups.svg)

---

## 1. Four-Layer Roster Topology

```mermaid
flowchart LR
  subgraph Core["1. Core Roster (agents/core/)"]
    V["Seat 1: vasquez (legal_validity)"]
    C["Seat 2: chen (persuasion - gated)"]
    PV["Seat 3: principal-voice (voice_authenticity)"]
    O["Seat 4: okafor (concession_veto - UN-SUBBABLE)"]
    T["Seat 5: torres (action_sequencing)"]
    R["Seat 6: reeves (style_authenticity)"]
    TH["Seat 7: thornton (adversarial_challenge)"]
    S["Seat 8: sleuth (public_osint)"]
    L["Seat 9: librarian (record_integrity - UN-SUBBABLE)"]
  end

  subgraph Bench["2. Specialist Bench (agents/bench/)"]
    B1["B1: claire-donovan (The Scalpel)"]
    B2["B2: nadia-al-mansoor (MSCD Deal Counsel)"]
    B3["B3: kenji-takahashi (Quant & Damages)"]
    B4["B4: arthur-vance (Appellate & Statutory)"]
  end

  subgraph Panel["3. Cold-Read Opposing Panel (agents/opposing-panel/)"]
    P1["procedural-gatekeeper"]
    P2["merits-skeptic"]
    P3["institutional-pragmatist"]
  end

  subgraph Spec["4. Practice Groups (agents/specialists/)"]
    SP["Domain / Jurisdiction Specialists"]
  end

  Bench -->|"--sub seat=bench or WF5_ARENA"| Core
  Panel -->|"INV-SEES Cold Read (WF4 / WF5)"| Core
  SP -->|"Selective Fast-Path Handoff"| Core
```

1. **Core Workhorse Roster (`agents/core/1_*.md`–`9_*.md`)**: Nine permanent functional seats covering legal validity, persuasion, voice, concession veto, strategic sequencing, style forensics, red-teaming, public OSINT, and cryptographic record integrity.
2. **Substitutable Specialist Bench (`agents/bench/B1_*.md`–`B4_*.md`)**: Four high-specialization personas invoked via `--sub <seat>=<bench>` or drafted automatically as competing writers/critics in `WF5_ARENA` (`arena_challenger: true`).
3. **Cold-Read Opposing Panel (`agents/opposing-panel/1_*.md`–`3_*.md`)**: Three isolated adversarial seats deployed during `WF4` (`WF4_R1`, `WF4_R3`) and `WF5_DEBATE`. They receive only the target artifact, locked `evidence-ledger.json`, and permitted authorities (`INV-SEES`), and may cite only verified in-corpus authorities.
4. **Extensible Practice-Group Specialists (`agents/specialists/<domain>/`)**: Optional domain or jurisdiction specialists (tax, securities, employment, IP, privacy) that handle narrow compliance regimes without forcing unnecessary adversarial loops.

---

## 2. Seat Authority Matrix (`INV-AUTHORITY`)

Decision rights bind to the **Seat** (`seat_id`), never to ad hoc persona rhetoric. When a Bench Specialist substitutes into a subbable seat, the specialist inherits that seat's exact `authority_class`, visibility boundary (`sees`), and subordination to Seat 4 (`okafor`) and Seat 9 (`librarian`).

| Seat ID | Starter Persona File | Authority Class | Decision Power & Scope | Subbable? | Eligible `--sub` Bench IDs |
|---|---|---|---|---|---|
| `vasquez` | `core/1_elena_vasquez.md` | `legal_validity` | Final call on whether a statutory, regulatory, or contractual proposition is legally valid; owns 4-Purpose Subtraction | Yes | `nadia-al-mansoor`, `arthur-vance` |
| `chen` | `core/2_marcus_chen.md` | `persuasion` | Audience framing & negotiation psychology; **auto-gated OFF** on neutral forms, compliance filings, `WF7` packets, pleadings, and counsel handoffs | Yes | `claire-donovan`, `nadia-al-mansoor` |
| `principal-voice` | `core/3_principal_voice.md` | `voice_authenticity` | Runtime adapter over `profile/voice/`; routes Principal vs Counsel register once cleared by Okafor | Yes | `claire-donovan` |
| `okafor` | `core/4_david_okafor.md` | `concession_veto` | **ABSOLUTE VETO** on admissions, form waivers, contractual traps, `WF6` release traps, cross-record impeachment, and `WF7` privilege splits | **No** | *None (Permanent safety anchor)* |
| `torres` | `core/5_rachel_torres.md` | `action_sequencing` | Forum/channel sequencing, escalation ladders, Phase `9C` debate moderator, and `WF6_DECIDE` router | Yes | `kenji-takahashi` |
| `reeves` | `core/6_sam_reeves.md` | `style_authenticity` | Linguistic & AI-cadence diagnostics paired with deterministic `lib/style-gate.js` (flag-only; respects contract defined-term lock) | Yes | `claire-donovan` |
| `thornton` | `core/7_james_thornton.md` | `adversarial_challenge` | Parameterized opposing hat (litigation / deal / regulator), `WF6_CALIBRATE` scorer, `WF7` anti-spin audit. Challenge only; no veto | Yes | `arthur-vance` (+ Opposing Panel x3) |
| `sleuth` | `core/8_the_sleuth.md` | `public_osint` | Public-source entity, registry, SEC/EDGAR, docket, and agency OSINT (`CONFIRMED`/`PROBABLE`/`INFERRED`). Non-drafting | Yes | `kenji-takahashi` |
| `librarian` | `core/9_maya_lin.md` | `record_integrity` | SHA-256 `/ingest`, `evidence-ledger.json` Bilateral Evidence Matrix, `WF7_REPLOCK`, 180-day authority freshness, Dual-Memory closeout | **No** | *None (Permanent operational anchor)* |

---

## 3. Bench Substitution (`--sub <seat>=<bench>`) & Arena Challengers

Workflow CLI wrappers and `lib/workflow-runner.js` accept zero or more `--sub <seat>=<bench>` flags and validate every substitution through `lib/roster-validator.js` before Stage 1 executes:

1. **Un-Subbable Guard**: Any attempt to pass `--sub okafor=<bench>` or `--sub librarian=<bench>` aborts pre-flight immediately (`UNSUBBABLE_SEAT`). Concession safety and evidentiary record integrity cannot be traded away.
2. **Eligibility & Authority Check**: `<bench>` must exist in `agents/bench/*.md` (`UNKNOWN_BENCH_AGENT`) and list `<seat>` in its frontmatter `eligible_seats` array while covering the seat's `authority_class` (`INCOMPATIBLE_AUTHORITY`).
3. **One-Seat-Per-Specialist Rule**: Within a single workflow execution, a bench specialist may occupy at most one substituted core seat so Phase `9C` deliberation preserves independent voices across seats.
4. **Auto-Gate Persistence**: Substituting into `chen` (for example, `--sub chen=nadia-al-mansoor` on a contract negotiation or `--sub chen=claire-donovan` on an executive demand) does **not** bypass `chen`'s workflow auto-gate: if the active stage or document mode disables `chen` (such as `WF7` consistency packets or neutral form fields), Seat 2 remains off. To elevate deal-counsel or counsel-register control on those tracks, substitute into `vasquez` or `principal-voice`.
5. **`WF5_ARENA` Challenger Drafting**: Bench specialists marked `arena_challenger: true` (`claire-donovan`, `nadia-al-mansoor`, `arthur-vance`) can be drafted into `WF5_ARENA` even when not holding a `--sub` starter seat, generating a competing candidate draft (subtractive counsel brief, MSCD rider, or statutory-first brief) for blind comparison and grafting before `WF5_DEBATE`.

### Recommended `--sub` Recipes by Matter Archetype

| Matter Scenario | Recommended CLI Flag(s) | Effect |
|---|---|---|
| SaaS MSA / Enterprise Procurement Redline | `--sub vasquez=nadia-al-mansoor` | Shifts legal spine to Adams *MSCD* single-obligation drafting, defined-term lock, and 3-tier fallback ladders |
| Outside-Counsel Brief / Motion / Formal Demand | `--sub principal-voice=claire-donovan --sub reeves=claire-donovan` (or separate single-seat swap `--sub principal-voice=claire-donovan`) | Locks crisp FJC/Garner counsel register and aggressive 25–40% prose subtraction |
| Agency Show-Cause / Statutory Construction Dispute | `--sub thornton=arthur-vance` | Deploys cold textualist statutory & administrative-exhaustion stress testing |
| Complex Milestone Breach / Penalty Abatement Math | `--sub sleuth=kenji-takahashi` (or `--sub torres=kenji-takahashi` in `WF3`/`WF6`) | Builds audited damages waterfalls, interest day-count tables, statutory cap tiers, and EV settlement trees |

---

## 4. Dip Telemetry & Automated Roster Calibration

Every material workflow run emits cryptographic gate and deliberation telemetry to `matters/<matter>/runs/<run_id>/receipt.json` via `lib/run-receipts.js` (`INV-RECEIPT`). `evaluateRosterTelemetry()` in `lib/roster-validator.js` flags `SWAP_RECOMMENDED` (while permanently holding `okafor` and `librarian` at `HOLD_STARTER`) when historical receipts show **`>= 2` consecutive hard-gate failures** (`style-gate.js` or Okafor `CRITICAL` draft catches), **`WF5_ARENA` `AB+BA` win rate `< 0.40` across `>= 3` arena runs**, or domain-specific calibration misses:

| Dip Telemetry Metric | Trigger Threshold in `receipt.json` | Recommended Bench Swap |
|---|---|---|
| **Prose Bloat / Style-Gate Friction** | `style-gate.js` fails word ceiling or mean sentence length (`>22w`) on 2+ passes in `WF2_FINAL` / `WF5_SUBTRACT` | `--sub principal-voice=claire-donovan` or `--sub chen=claire-donovan` |
| **Contract Defined-Term / Clause Drift** | `WF1_TRAP` or `WF5_VETO` flags defined-term synonym drift, circular caps, or ambiguous `shall`/`will` obligations | `--sub vasquez=nadia-al-mansoor` |
| **Unquantified Exposure / Reconciliation Gap** | `evidence-ledger.json` flags unresolved arithmetic variance, multi-tier penalty caps, or disputed interest offsets | `--sub sleuth=kenji-takahashi` |
| **Statutory / Procedural Blind Spot** | `WF6_CALIBRATE` scores a `MISS` or `UNANTICIPATED` statutory/exhaustion defense in `adversarial_predictions.json` | `--sub thornton=arthur-vance` |

---

## 5. Cold-Read Opposing Panel & Domain Overlays

During `WF4` (`WF4_R1`, `WF4_R3`) and `WF5_DEBATE`, James Thornton (or Arthur Vance) is joined by the three seats in `agents/opposing-panel/`:
- `1_procedural_gatekeeper.md` (`procedural-gatekeeper`): Threshold defects, standing, arbitration/forum bars, timeliness, notice formalities, order-of-precedence, and administrative exhaustion.
- `2_merits_skeptic.md` (`merits-skeptic`): Element-by-element burden attacks, bilateral `Counterparty Proof` / `Proof Gap` exploitation, exclusive-remedy caps, and exemption failures.
- `3_institutional_pragmatist.md` (`institutional-pragmatist`): Counterparty portfolio precedent, revenue/audit constraints, procurement deal-desk limits, supervisory incentives, and settlement buyout calculus.

Each panel file defines three explicit **Domain Overlays** (**Dispute Overlay**, **Contract Overlay**, **Regulatory Overlay**) selected automatically from the matter's archetype in `matter_state.md`, and operates under `cold_read_only: true` and `in_corpus_citations_only: true` (`INV-SEES`).

---

## 6. Canonical Workflow Stage Node IDs

Every `workflow_anchors` entry in YAML frontmatter and every `Workflow Anchor: <ID>` heading in persona examples maps strictly to the 31 canonical Mermaid stage IDs across `WF1`–`WF7`:

| Workflow | Canonical Stage Node IDs |
|---|---|
| **`WF1` Fast Form, Notice & Contract Review** | `WF1_TRIAGE`, `WF1_TRAP`, `WF1_REDLINE` |
| **`WF2` Standard Correspondence & Action** | `WF2_FACTLOCK`, `WF2_DRAFT`, `WF2_ADV`, `WF2_FINAL` |
| **`WF3` Full Matter Intake & Strategy** | `WF3_DISC`, `WF3_VERIFY`, `WF3_PATHS`, `WF3_DEBATE`, `WF3_MEMO` |
| **`WF4` Standalone Red-Team Audit** | `WF4_R1`, `WF4_R2`, `WF4_R3`, `WF4_SYNTH` |
| **`WF5` High-Stakes Escalation & Filing Campaign** | `WF5_LOCK`, `WF5_ARENA`, `WF5_DEBATE`, `WF5_SUBTRACT`, `WF5_VETO`, `WF5_RENDER` |
| **`WF6` Counterparty Response Loop** | `WF6_DIFF`, `WF6_CALIBRATE`, `WF6_GATE`, `WF6_DECIDE` |
| **`WF7` Multi-Doc Packet & Counsel Handoff** | `WF7_SCOPE`, `WF7_REPLOCK`, `WF7_BUILD`, `WF7_PARITY`, `WF7_GATE`, `WF7_BUNDLE` |

---

## 7. Extending with Practice-Group Specialists (`agents/specialists/`)

To add narrow statutory, industry, or jurisdictional expertise (for example, state franchise tax, Delaware corporate governance, employment restrictive covenants, open-source software licensing, or securities compliance) without bloating the core 9-seat workflow:
1. Create `agents/specialists/<domain>/<specialist-id>.md` from `agents/specialists/_template.md`.
2. Pair verified statutory/regulatory source packs under `references/regimes/<domain>/` registered in `references/REGISTRY.json`.
3. Follow the selective fast-path handoff rules in `agents/specialists/README.md` so routine compliance packets route cleanly through `librarian`, `vasquez`, `okafor`, and `torres` while skipping unnecessary adversarial debate rounds.
