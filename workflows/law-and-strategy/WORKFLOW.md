# `WF3` — Pertinent Law Synthesis & Bilateral Campaign Strategy (`law-and-strategy`)

- **Workflow ID**: `WF3` (`tier: 2`)
- **Primary Entrypoint**: `/law-and-strategy` (Aliases: `/strategize`, `/next-steps`)
- **Modes**: `campaign` (default), `next-steps`, `compliance`
- **Control Manifest**: `workflows/law-and-strategy/manifest.yaml`
- **Invariants Enforced**: `INV-HOLD`, `INV-PRIVACY`, `INV-AUTHORITY`, `INV-SEES`, `INV-DEBATE`, `INV-RECEIPT`

---

## 1. Dual Purpose of `WF3`

1. **Matter Strategy & Sequencing (`--matter <slug> --mode campaign|next-steps|compliance`)**: Synthesizes the verified bilateral record (`evidence-ledger.json`), pertinent statutes/cases, counterparty OSINT, and expected-value escalation paths before committing to correspondence (`WF2`) or formal filings (`WF5`).
2. **Jurisdiction-Driven Law-Library Build (`--regime <regime-slug> --mode compliance`)**: Driven by `profile/jurisdictions.yaml` (`references/README.md` Path B), builds or refreshes a PII-free shared regime pack in `references/regimes/<regime-slug>/` and updates `references/REGISTRY.json`.

---

## 2. Stage Pipeline

```mermaid
flowchart LR
  S1["WF3_DISC (sleuth, vasquez, librarian)"] --> S2["WF3_VERIFY (librarian, vasquez)"]
  S2 --> S3["WF3_PATHS (torres, vasquez, chen)"]
  S3 --> S4["WF3_DEBATE [Cold Read + Phase A/B/C] (thornton, okafor, vasquez, torres)"]
  S4 --> S5["WF3_MEMO + style-gate (torres, vasquez, okafor, librarian)"]
```

### Stage 1: `WF3_DISC` — Pertinent Primary-Law & OSINT Discovery
- **Seats**: `sleuth`, `vasquez`, `librarian`
- **Execution**:
  1. Read `profile/jurisdictions.yaml`, `references/REGISTRY.json` (flagging any pack older than `staleness_days: 180`), and `matters/<matter>/matter_state.md`.
  2. Seat 1 (`vasquez`, or `B4 arthur-vance` / `B2 nadia-al-mansoor`) enumerates governing statutory claims, contractual defenses, standing prerequisites (e.g., foreign qualification door-closing rules, administrative triggers), limitations clocks, and fee-shifting statutes.
  3. Seat 8 (`sleuth`, or `B3 kenji-takahashi` on quant tracks) gathers passive public OSINT on counterparty corporate standing, supervisory jurisdiction, and prior enforcement history (`CONFIRMED`/`PROBABLE`/`INFERRED`).

### Stage 2: `WF3_VERIFY` — Tier 1/2 Verification & Bilateral Authority Matrix
- **Seats**: `librarian`, `vasquez`
- **CLI Gate**: `scripts/legal_evidence_ledger.js`
- **Execution**:
  1. Seat 9 (`librarian`) classifies every legal source under `references/README.md` Verification Tiers:
     - Tier 1 (enacted statutes, eCFR/state code regulations, published judicial opinions with pin-cites) and Tier 2 (official `.gov` supervisory manuals/guidance) receive `treatment_state: verified`.
     - Uninspected secondary leads remain strictly tagged `[VERIFY]` and cannot anchor a dispositive claim.
  2. Record both supporting authorities and adverse/distinguishable authorities in `matters/<matter>/references/authorities_brief.md` and `evidence-ledger.json` (`authorities[]`).

### Stage 3: `WF3_PATHS` — Centerpiece Selection & Escalation Ladder Architecture
- **Seats**: `torres`, `vasquez`, `chen` (`chen` gated OFF in `compliance` mode)
- **Execution**:
  1. Select **one Centerpiece Theory** (`protocol/quality_standards.md`) and drop peripheral claims that dilute credibility or invite costly sideshows.
  2. Seat 5 (`torres`, or `B3 kenji-takahashi`) models 2 to 3 concrete strategic paths (e.g., direct commercial cure vs supervisory portal parallel track vs outside-counsel pre-suit demand), comparing timeline, cost, evidentiary gaps, and leverage triggers.

### Stage 4: `WF3_DEBATE` — Cold-Read Stress Test & Three-Phase Deliberation (`INV-DEBATE`)
- **Seats**: `thornton`, `okafor` (**VETO**), `vasquez`, `torres`
- **Cold-Read Isolation (`INV-SEES`)**: `true` (Thornton attacks `escalation_paths_and_centerpiece` using only `verified_bilateral_authority_matrix` and `evidence_ledger`)
- **Execution**:
  1. **Phase A (Independent Presentations)**: `thornton` delivers cold-read procedural, merits, and pragmatic counterattacks; `okafor` identifies irreversible waiver, premature escalation, or counter-claim exposure risks.
  2. **Phase B (Direct Cross-Examination)**: Bounded Q&A (max 2 exchanges per seat pair) testing whether open `[PROOF GAP]` items defeat Path A or require discovery/cure sequencing first.
  3. **Phase C (Moderated Ruling & Dissent Log)**: `torres` (honoring `vasquez` on legal validity and `okafor`'s absolute veto) records `ACCEPT`, `MODIFY`, or `REJECT` per finding and logs any unresolved `DISSENT` for Principal decision.

### Stage 5: `WF3_MEMO` — Strategy Brief or Regime Pack Compilation
- **Seats**: `torres`, `vasquez`, `okafor`, `librarian`
- **CLI Gate**: `node lib/style-gate.js <memo.md> --type strategy-brief` (`1500/2500w` budget)
- **Execution**:
  - For `--matter <slug>`: Write candidate Strategy Brief to `matters/<matter>/strategy/` and `matters/<matter>/output/`, update `matter_state.md` deadlines/action ladder, and emit cryptographic receipt (`INV-RECEIPT`).
  - For `--regime <slug>`: Write verified PII-free `statute_map.md` (`<= 220` lines), `sources_manifest.json`, and `verified_records.json` under `references/regimes/<slug>/` and update `references/REGISTRY.json`.
