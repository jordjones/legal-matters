# `WF1` — Fast Inbound Form, Contract & Notice Review (`review-and-redline`)

- **Workflow ID**: `WF1` (`tier: 1`)
- **Primary Entrypoint**: `/review-and-redline` (Aliases: `/review`, `/form-review`)
- **Modes**: `contract` (default), `form`, `notice`
- **Control Manifest**: `workflows/review-and-redline/manifest.yaml`
- **Invariants Enforced**: `INV-HOLD`, `INV-PRIVACY`, `INV-AUTHORITY`, `INV-SEES`, `INV-RECEIPT` (`protocol/control_invariants.md`)

---

## 1. When to Run `WF1`

Use `WF1` for rapid, high-precision bilateral triage of an inbound third-party document (with or without an initialized `matters/<slug>/` workspace):
- **`--mode contract`**: Vendor SaaS agreements, NDAs, consulting SOWs, commercial leases, change orders, or settlement riders checked against `profile/principal.md` and `references/regimes/us-commercial-contracts/clause_risk_matrix.md` (pair with `--sub vasquez=nadia-al-mansoor` for MSCD deal-counsel redlines).
- **`--mode form`**: Regulatory applications, bank/onboarding questionnaires, tax/entity declarations, insurance applications, or compliance certifications requiring **Zero Representation Drift** (`chen` persuasion framing stays OFF).
- **`--mode notice`**: Inbound default notices, audit letters, price-increase notices, renewal triggers, or reservation-of-rights letters requiring immediate clock extraction and response triage.

---

## 2. Stage Pipeline

```mermaid
flowchart LR
  S1["WF1_TRIAGE (torres, librarian)"] --> S2["WF1_TRAP [Cold Read + Veto] (okafor, vasquez)"]
  S2 --> S3["WF1_REDLINE + style-gate.js (vasquez, principal-voice)"]
```

### Stage 1: `WF1_TRIAGE` — Intake Diff, Clocks & Gap Scan
- **Seats**: `torres` (`action_sequencing`), `librarian` (`record_integrity`)
- **Sees**: `target_document`, `profile`, `matter_state`, `evidence_ledger`
- **Execution**:
  1. Hash and log the inbound document (`scripts/ingest.js` if `--matter <slug>` is bound).
  2. Cross-reference every entity name, signatory block, date, prior representation, and commercial baseline against `profile/principal.md`, `profile/entities/*.md`, `profile/standing_docs/`, and `matters/<matter>/evidence-ledger.json`.
  3. Flag every missing Principal or factual input as `[PROFILE GAP: <field>]` or `[PROOF GAP: <fact>]` (never guess or fabricate).
  4. Extract all effective dates, cure windows, opt-out clocks, and response deadlines into `triage_diff_table`.

### Stage 2: `WF1_TRAP` — Cold-Read Trap, Waiver & Concession Veto
- **Seats**: `okafor` (`concession_veto` — **ABSOLUTE VETO**), `vasquez` (`legal_validity`)
- **Cold-Read Isolation (`INV-SEES`)**: `true` (receives only `target_document`, `triage_diff_table`, and `protocol/quality_standards.md`)
- **Execution**:
  1. Seat 4 (`okafor`, `agents/core/4_david_okafor.md`) applies the Clip Test across all clauses or form fields:
     - Flags uncapped unilateral breach indemnities, silent Background IP sweeps, hidden general releases or accord-and-satisfaction riders, asymmetric liability carve-outs, volunteered regulatory admissions, or contradictions with `profile/standing_docs/`.
  2. Seat 1 (`vasquez`, or `B2 nadia-al-mansoor` / `B4 arthur-vance`) verifies whether each flagged risk is legally enforceable under governing law (`references/regimes/`), tagging unverified state-specific nuances `[VERIFY]`.
  3. Every finding receives a severity grade (`CRITICAL`, `HIGH`, `MEDIUM`, `LOW`). No deliverable proceeds past `WF1_TRAP` unless every `CRITICAL` and `HIGH` trap has a mandatory strike, replacement rider, or refusal directive in `trap_and_veto_report`.

### Stage 3: `WF1_REDLINE` — Clean Redline or Field-by-Field Response Package
- **Seats**: `vasquez`, `principal-voice` (or `B1 claire-donovan` via `--sub principal-voice=claire-donovan`)
- **Deterministic Gate**: `node lib/style-gate.js <output.md> --type <form-review|agreement|legal-notice>`
- **Execution**:
  1. **`contract` mode**: Produce a Surgical Clause Redline Table (`Section`, `Inbound Text`, `Risk & Okafor Grade`, `Exact MSCD Replacement Text`, `Fallback / Walk-Away Note`) plus a concise transmittal cover note (`<150w` ask-first rule).
  2. **`form` mode**: Produce a Field-by-Field Verified Answer Sheet citing exact `profile/` or `SRC-*` provenance, preserving `[PROFILE GAP: <field>]` markers for manual Principal fill-in, and stripping all voluntary over-disclosure.
  3. **`notice` mode**: Produce a Clock & Leverage Triage Memo plus a short reservation-of-rights or acknowledgment draft (`response-email` or `legal-notice`).
  4. Run `lib/style-gate.js` until verdict is `PASS` (zero banned AI vocabulary, zero em/en dashes, zero word-numeral doublets).

---

## 3. Prepare-and-Hold Closeout (`INV-HOLD` & `INV-RECEIPT`)

1. Write candidate output to `matters/<matter>/output/` (or display inline / save to requested local path when matterless) clearly marked **CANDIDATE — PREPARE AND HOLD**.
2. When running inside `matters/<matter>/`, invoke `closeoutWorkflowRun()` (`lib/workflow-runner.js`) to update `matters/<matter>/memory/{debate_log.md,agent_notes.md,review_queue.md}` and emit an append-only cryptographic receipt at `matters/<matter>/runs/<run_id>/receipt.json`.
