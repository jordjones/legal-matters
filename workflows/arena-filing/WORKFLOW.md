# `WF5` — Multi-Writer Arena Escalation & Filing Campaign (`arena-filing`)

- **Workflow ID**: `WF5` (`tier: 3`)
- **Primary Entrypoint**: `/arena-filing` (Aliases: `/draft-filing`, `/run-protocol`)
- **Modes**: `arena` (default — competing blind drafts + AB/BA evaluation & grafting), `interactive` (Principal checkpoint after `WF5_LOCK` and `WF5_ARENA`), `quick` (single-writer spine with full cold-read debate, subtraction, veto, and render gates)
- **Control Manifest**: `workflows/arena-filing/manifest.yaml`
- **Invariants Enforced**: `INV-HOLD`, `INV-PRIVACY`, `INV-AUTHORITY`, `INV-SEES`, `INV-DEBATE`, `INV-RECEIPT`

---

## 1. When to Run `WF5`

Use `WF5` for high-consequence deliverables where locking into a single first draft could miss the strongest structure: pre-suit attorney or executive demands, formal regulatory/supervisory complaints, motions, court pleadings (`lib/generate-court-pleading.js`), or major transactional riders accompanied by a Three-Layer Exhibit Package (`protocol/exhibit_protocol.md`).

---

## 2. Stage Pipeline

```mermaid
flowchart LR
  L["WF5_LOCK (librarian, vasquez, torres, okafor)"] --> A["WF5_ARENA (Competing Drafts + AB/BA Graft)"]
  A --> D["WF5_DEBATE [Cold Read 2..4 Rounds] (Opposing Panel + Core)"]
  D --> S["WF5_SUBTRACT + style-gate (vasquez, reeves, principal-voice)"]
  S --> V["WF5_VETO [Cold Read Okafor Veto + Ledger Check]"]
  V --> R["WF5_RENDER + generate + inspect (DOCX/PDF + Exhibits)"]
```

### Stage 1: `WF5_LOCK` — Bilateral Evidence Lock, Centerpiece & Word Budget
- **Seats**: `librarian`, `vasquez`, `torres`, `okafor` (**VETO**)
- **CLI Gate**: `node scripts/legal_evidence_ledger.js validate matters/<matter>/evidence-ledger.json --verify-artifacts`
- **Execution**:
  1. Confirm 100% of relied-upon `sources[]`, `locators[]`, `facts[]`, and `authorities[]` (`treatment_state: verified`) exist in `evidence-ledger.json`, and check 180-day freshness in `references/REGISTRY.json`.
  2. Lock **one Centerpiece Argument**, the exact `--type` word budget (`protocol/legal_writing_standard.md` §1), the Exhibit Manifest (`Exhibit A`..`Exhibit N`), and Okafor's mandatory protective boundaries. Abort if a blocking `[PROOF GAP]` or `[PROFILE GAP]` prevents truthful filing.

### Stage 2: `WF5_ARENA` — Competing Candidate Drafts & Order-Swapped Grafting
- **Seats**: Starter drafting team (`vasquez`, `chen` when permitted by doc type, `principal-voice`) vs Arena Challengers (`B1 claire-donovan`, `B4 arthur-vance`, or `B2 nadia-al-mansoor` on contracts)
- **Execution**:
  1. In `arena` and `interactive` modes, spawn 2 to 3 independent candidate drafts from identical `centerpiece_fact_and_budget_lock` inputs (e.g., Candidate A: starter workhorse framing; Candidate B: `claire-donovan` ruthless FJC/Garner subtractive brief; Candidate C: `arthur-vance` textualist statutory spine).
  2. Score candidates blindly in both `AB` and `BA` presentation orders to eliminate position bias, record `arena_participated` and `arena_won` seat outcomes for `lib/roster-validator.js` dip telemetry, select the winning base draft, and graft superior clauses or pin-cite formulations from the runners-up (staying strictly inside the word budget).

### Stage 3: `WF5_DEBATE` — Cold-Read Multi-Round Adversarial Debate (`INV-DEBATE`)
- **Seats**: `thornton` + `procedural-gatekeeper` + `merits-skeptic` + `institutional-pragmatist` vs `vasquez`, `okafor` (**VETO**), `torres`
- **Cold-Read Isolation (`INV-SEES`)**: `true` (opposing seats see only the grafted draft, `evidence_ledger`, and `verified_authorities`; in-corpus citation rule strictly enforced)
- **Loop Cap**: Runs `2..4` rounds (default `3`), following Phase A (Independent Presentations), Phase B (Cross-Examination + budget-neutral word-cut rule), and Phase C (`torres` ruling + `DISSENT` log). Exits early as soon as `0` `CRITICAL` or `HIGH` findings survive the Independent Skeptic filter (`protocol/control_invariants.md` §5). Logs testable predictions to `adversarial_predictions.json`.

### Stage 4: `WF5_SUBTRACT` — Four-Purpose Subtraction & Style Gate
- **Seats**: `vasquez`, `reeves`, `principal-voice` (or `B1 claire-donovan`)
- **CLI Gate**: `node lib/style-gate.js <draft.md> --type <doc-type>`
- **Loop Cap**: Max `3` subtraction/repair passes. Every sentence failing Vasquez's four-purpose test (`protocol/legal_writing_standard.md` §3) is deleted. Must achieve `PASS` on `lib/style-gate.js`.

### Stage 5: `WF5_VETO` — Final Cold-Read Concession Veto & Pin-Cite Audit
- **Seats**: `okafor` (**UN-SUBBABLE ABSOLUTE VETO**), `librarian` (**UN-SUBBABLE RECORD ANCHOR**)
- **Cold-Read Isolation (`INV-SEES`)**: `true`
- **CLI Gates**: `scripts/legal_evidence_ledger.js`, `lib/style-gate.js`
- **Execution**:
  1. Seat 4 (`okafor`) performs a fresh cold-read Clip Test. Zero `CRITICAL` or `HIGH` flags may survive.
  2. Seat 9 (`librarian`) verifies zero dangling `Exhibit <X>` citations (`protocol/exhibit_protocol.md` §3), zero unverified `[VERIFY]` citations masquerading as binding law, and 100% factual parity with `evidence-ledger.json`.

### Stage 6: `WF5_RENDER` — Theme-Profiled DOCX/PDF & Three-Layer Exhibit Build
- **Seats**: `librarian`, `torres`
- **CLI Gates**: `lib/generate.js` (or `lib/generate-court-pleading.js` for `pleading` profile; `lib/build-exhibit-docx.js` / `lib/build-exhibit-pdf.js` for exhibits) + `node lib/inspect.js <output.docx>`
- **Execution**:
  1. Render primary `.docx` using the canonical `lib/docx-theme.js` profile (`advocacy`, `agreement`, `memo`, `pleading`, or `exhibit`) and assemble the Three-Layer Exhibit Package (Master Summary Table + Okafor-audited Analyst Summaries + Bates-stamped raw sources).
  2. Verify `PASS` or `PASS WITH NOTES` on `node lib/inspect.js`.
  3. Hold all deliverables as **CANDIDATE** files inside `matters/<matter>/output/` (`INV-HOLD`, `external_actions_taken: false`) and write Dual-Memory updates + cryptographic receipt (`INV-RECEIPT`).
