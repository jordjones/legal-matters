# `WF6` — Counterparty Response, Silence Expiry & Empirical Recalibration (`response-and-recalibration`)

- **Workflow ID**: `WF6` (`tier: 2`)
- **Primary Entrypoint**: `/response-and-recalibration` (Alias: `/recalibrate`)
- **Modes**: `response` (default — inbound letter, redline turn, agency determination, or settlement offer), `silence` (counterparty missed contractual/statutory response or cure deadline), `cure-closeout` (counterparty tendered performance, refund, or signed settlement requiring verification before closing)
- **Control Manifest**: `workflows/response-and-recalibration/manifest.yaml`
- **Invariants Enforced**: `INV-HOLD`, `INV-PRIVACY`, `INV-AUTHORITY`, `INV-SEES`, `INV-RECEIPT`

---

## 1. Stage Pipeline

```mermaid
flowchart LR
  S1["WF6_DIFF + ingest/ledger (librarian, vasquez)"] --> S2["WF6_CALIBRATE [Cold Read Prediction Scoring] (thornton, librarian)"]
  S2 --> S3["WF6_GATE [Cold Read Trap & Accord Veto] (okafor, vasquez)"]
  S3 --> S4["WF6_DECIDE (torres, vasquez, okafor)"]
```

### Stage 1: `WF6_DIFF` — SHA-256 Intake & Bilateral Position Delta
- **Seats**: `librarian`, `vasquez`
- **CLI Gates**: `scripts/ingest.js`, `scripts/legal_evidence_ledger.js`
- **Execution**:
  1. In `response` or `cure-closeout` mode, hash and ingest the new counterparty/agency artifact from `matters/<matter>/case_files/theirs/` (or `regulator/`) into `evidence-ledger.json` (`producing_party: counterparty | regulator`).
  2. Compare the inbound response (or `silence` deadline expiry) element-by-element against what the Principal actually sent in `matters/<matter>/final_production/`:
     - Which facts did the counterparty admit, silently concede by non-denial, contest with new documents, or evade?
     - In `silence` mode, verify courier/delivery proof (`SRC-*`) and confirm full statutory or contractual cure-clock expiration (`FCBA` 30/90d, `FCRA` 30/45d, `Reg E` 10/45d, `UCC § 2-609` 30d, or MSA cure period).

### Stage 2: `WF6_CALIBRATE` — Empirical Adversarial Prediction Scoring
- **Seats**: `thornton` (or `B4 arthur-vance`), `librarian`
- **Cold-Read Isolation (`INV-SEES`)**: `true`
- **Execution**:
  1. Reconcile open entries in `matters/<matter>/memory/adversarial_predictions.json` via `scoreAdversarialPredictions()` (`lib/workflow-runner.js`), recording `actual_opposing_response`, `prediction_matched` (`true`/`false`), and `miss_reason`.
  2. Update `matters/<matter>/memory/counterparty_profile.md` with observed institutional behavior.
  3. If an unanticipated statutory or procedural defense surfaced (`prediction_matched: false`), record a dip signal recommending `--sub thornton=arthur-vance` (or `--sub sleuth=kenji-takahashi` on disputed math) and stage a PII-scrubbed lesson in `matters/<matter>/memory/review_queue.md` for `/promote-memory` -> `memory/adversarial-library.md`.

### Stage 3: `WF6_GATE` — Cold-Read Settlement, Release & Accord-and-Satisfaction Veto
- **Seats**: `okafor` (**UN-SUBBABLE VETO**), `vasquez`
- **Cold-Read Isolation (`INV-SEES`)**: `true`
- **Execution**:
  Seat 4 (`okafor`) inspects every partial payment check/ACH tender, credit memo, cure tender, or proposed settlement draft for hidden traps:
  - Restrictive endorsements / `UCC § 3-311` accord-and-satisfaction traps (`"payment in full"` on partial check/remittance);
  - Overbroad general releases wiping out unrelated contracts, continuing obligations, or statutory fee claims before cleared funds arrive;
  - Non-disparagement or confidentiality clauses that unlawfully gag supervisory/regulatory reporting;
  - Counterparty invitations to adopt self-damaging timeline characterizations.

### Stage 4: `WF6_DECIDE` — Recalibrated Matter State & Next-Move Routing
- **Seats**: `torres` (or `B3 kenji-takahashi` for EV settlement comparison), `vasquez`, `okafor`
- **Execution**:
  1. Update `matters/<matter>/matter_state.md` (Bilateral Positions, Evidence Inventory, Deadlines) and `matters/<matter>/memory/fact_ledger_summary.md`.
  2. Emit a Candidate Recalibration Brief in `matters/<matter>/output/` recommending one concrete Principal decision:
     - **Accept / Close Out** (only after `WF6_GATE` clears all release/accord conditions and funds/cures are verified);
     - **Counter-Respond** via `WF2` (`/counsel-workup`);
     - **Escalate** to formal demand, regulatory portal, or pleading via `WF5` (`/arena-filing`); or
     - **Package for Outside Counsel** via `WF7 --mode counsel-handoff`.
  3. Write append-only run receipt (`INV-RECEIPT`, `external_actions_taken: false`).
