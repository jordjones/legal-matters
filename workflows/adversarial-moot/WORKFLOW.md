# `WF4` — Cold-Read Adversarial Moot & Defense Simulation (`adversarial-moot`)

- **Workflow ID**: `WF4` (`tier: 2`)
- **Primary Entrypoint**: `/adversarial-moot` (Aliases: `/adversarial-review`, `/defense-sim`)
- **Modes**: `trio` (default — full 3-seat Opposing Panel + Thornton/Vance), `single` (focused Thornton/Vance rapid stress test)
- **Control Manifest**: `workflows/adversarial-moot/manifest.yaml`
- **Invariants Enforced**: `INV-HOLD`, `INV-PRIVACY`, `INV-AUTHORITY`, `INV-SEES`, `INV-DEBATE`, `INV-RECEIPT`

---

## 1. Purpose & Domain Overlay Selection

`WF4` pressure-tests any draft demand, brief, contract rider, regulatory response, or strategic theory against isolated opposing decision-makers **before** the counterparty sees it, and records testable predictions in `matters/<matter>/memory/adversarial_predictions.json` for empirical scoring when the counterparty later responds (`WF6_CALIBRATE`).

Based on the matter's `Archetype` in `matter_state.md`, the three seats in `agents/opposing-panel/` automatically activate their matching domain overlay (`agents/README.md` §5):
- **Dispute Overlay**: Opposing litigation partner (`procedural-gatekeeper` on standing/arbitration/SOL/notice bars; `merits-skeptic` on element proof gaps & damages caps; `institutional-pragmatist` on defense budget & precedent risk).
- **Contract Overlay**: Enterprise counterparty procurement & deal counsel (order-of-precedence traps, carve-out erosion, revenue-recognition & insurance redlines).
- **Regulatory Overlay**: Agency enforcement attorney & supervisory examiner (jurisdictional hooks, administrative exhaustion, examination manual triggers, remediation credibility).

---

## 2. Stage Pipeline

```mermaid
flowchart LR
  R1["WF4_R1 [Cold Read Attack] (thornton + opposing-panel x3)"] --> R2["WF4_R2 [Rebuttal & Veto] (vasquez, okafor, torres)"]
  R2 --> R3["WF4_R3 [Cold Read Sur-Reply] (thornton + opposing-panel x3)"]
  R3 --> SY["WF4_SYNTH [Ranking + Predictions] (torres, vasquez, okafor, librarian)"]
```

### Stage 1: `WF4_R1` — Isolated Opening Attack
- **Seats**: `thornton` (or `B4 arthur-vance`), plus `procedural-gatekeeper`, `merits-skeptic`, `institutional-pragmatist` (in `trio` mode)
- **Cold-Read Isolation (`INV-SEES`)**: `true` (sees strictly `target_draft`, `evidence_ledger`, and `verified_authorities`; zero access to internal strategy memos or drafting rationales)
- **In-Corpus Citation Discipline**: Opposing seats may cite as binding authority **only** sources verified in `evidence-ledger.json` or `references/regimes/`; any external doctrine must be tagged `[UNCONFIRMED — OUTSIDE CORPUS]`.
- **Output**: Independent opening attack briefs identifying threshold procedural bars, factual/element failures, clip-able Principal sentences, and institutional pushback levers.

### Stage 2: `WF4_R2` — Merits Filter, Rebuttal & Okafor Guard
- **Seats**: `vasquez`, `okafor` (**VETO**), `torres`
- **Execution**:
  1. Seat 1 (`vasquez`) separates legally real vulnerabilities from bluffing or out-of-corpus speculation, drafting tight factual/statutory rebuttals anchored to `SRC-*`/`AUTH-*` IDs.
  2. Seat 4 (`okafor`) blocks any proposed defensive edit that over-explains, concedes an unasserted weakness, or adopts opposing framing.

### Stage 3: `WF4_R3` — Cold-Read Sur-Reply & Surviving Hits
- **Seats**: `thornton` + `opposing-panel` x3
- **Cold-Read Isolation (`INV-SEES`)**: `true`
- **Execution**: Evaluates whether `round2_rebuttal_and_concession_blocks` actually cures each `WF4_R1` attack or leaves a surviving fatal/high-risk opening. Drop defeated attacks; sharpen surviving hits.

### Stage 4: `WF4_SYNTH` — Ranked Vulnerability Report & Empirical Prediction Logging
- **Seats**: `torres`, `vasquez`, `okafor`, `librarian`
- **Execution**:
  1. Phase C moderation (`torres`) classifies every finding (`ACCEPT` -> mandatory budget-neutral edit; `MODIFY` -> scoped protective anchor; `REJECT` -> bluff logged for counter-prep; `DISSENT` -> Principal escalation).
  2. Seat 9 (`librarian`) appends structured prediction entries (`prediction_id`, `predicted_opposing_move`, `governing_hook`, `recommended_preemption`, `created_at`) to `matters/<matter>/memory/adversarial_predictions.json` so `WF6_CALIBRATE` can score actual accuracy later.
  3. Write candidate Moot Report to `matters/<matter>/output/` and append run receipt (`INV-RECEIPT`).
