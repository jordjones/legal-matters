# Run Receipt: `<run_id>`

> Append-only template written deterministically by `lib/run-receipts.js` (`INV-RECEIPT`, `protocol/control_invariants.md` §6) to `matters/<matter>/runs/<run_id>/receipt.md` alongside `receipt.json`.

- **Schema Version**: `2.1`
- **Run ID**: `<run_id>`
- **Timestamp (UTC)**: `<YYYY-MM-DDTHH:MM:SS.sssZ>`
- **Matter**: `<matter>`
- **Workflow**: `<WF1..WF7>` (`<workflow-name>`, mode: `<mode>`)
- **Prepare-and-Hold Enforced (`INV-HOLD`)**: `true` (`external_actions_taken: false`)
- **Cold-Read Isolation Verified (`INV-SEES`)**: `true`
- **Memory Outcome**: `<matter_memory_updated | queued_for_promotion | skipped_with_reason | none>`
- **Receipt SHA-256**: `<64-char-hex-sha256>`

---

## 1. Active Roster & Bench Substitutions (`INV-AUTHORITY`)

| Seat ID | Active Persona | Persona File | Authority Class | Substituted? |
|---|---|---|---|---|
| `vasquez` | `vasquez` | `agents/core/1_elena_vasquez.md` | `legal_validity` | `false` |
| `okafor` | `okafor` | `agents/core/4_david_okafor.md` | `concession_veto` | `false` (un-subbable) |
| `librarian` | `librarian` | `agents/core/9_maya_lin.md` | `record_integrity` | `false` (un-subbable) |

---

## 2. Deterministic Gate Verdicts

| Gate / Validator | Target Artifact | Verdict | Details |
|---|---|---|---|
| `lib/roster-validator.js` | `--sub` flags | `PASS` | Seat authority and un-subbable anchors verified |
| `scripts/legal_evidence_ledger.js` | `evidence-ledger.json` | `PASS` | Zero dangling source or authority references |
| `lib/style-gate.js` | `output/<deliverable>.md` | `PASS` | Zero banned vocabulary, zero em/en dashes, word budget compliant |
| `lib/inspect.js` | `output/<deliverable>.docx` | `PASS` | Typography, theme profile, and page geometry verified |
| Seat 4 (`okafor`) Veto | `output/<deliverable>.md` | `PASS` | `0` unresolved `CRITICAL` or `HIGH` concession/trap flags |

---

## 3. Inputs Read & Candidate Outputs Written

### Inputs Read
- `matters/<matter>/matter_state.md`
- `matters/<matter>/evidence-ledger.json`

### Candidate Outputs Written (`INV-HOLD` — Awaiting Principal Inspection)
- `matters/<matter>/output/<deliverable>.md`

---

## 4. Dual-Memory & Telemetry Summary

- **Per-Matter Memory Updated**: `debate_log.md`, `agent_notes.md`, `fact_ledger_summary.md`
- **Scrubbed Promotion Proposals Queued**: `None` (or `PROMO-XXX` in `memory/proposed-promotions.md`)
- **Escalated Phase C Dissents**: `None`
