# `WF2` — Standard Correspondence, Cure Notice & Contract Redline Workup (`counsel-workup`)

- **Workflow ID**: `WF2` (`tier: 2`)
- **Primary Entrypoint**: `/counsel-workup` (Aliases: `/contract-redline`, `/run-protocol`)
- **Modes**: `correspondence` (default), `redline`, `cure-notice`
- **Control Manifest**: `workflows/counsel-workup/manifest.yaml`
- **Invariants Enforced**: `INV-HOLD`, `INV-PRIVACY`, `INV-AUTHORITY`, `INV-SEES`, `INV-RECEIPT`

---

## 1. When to Run `WF2`

Use `WF2` for day-to-day outbound legal and commercial instruments inside an active `matters/<matter>/` workspace where full multi-writer Arena drafting (`WF5`) is overkill, yet every factual pin-cite, cold-read counterargument, and concession veto must be airtight:
- **`--mode correspondence`**: Business letters, dispute responses, commercial negotiation turns, agency information responses, or executive transmittals.
- **`--mode redline`**: Bilateral contract negotiation turns, custom rider drafting, change orders, or MSA counter-proposals (recommended swap: `--sub vasquez=nadia-al-mansoor`).
- **`--mode cure-notice`**: Formal contractual notices of default, demands for adequate assurance (`UCC § 2-609`), milestone rejection notices, or statutory dispute notices (`FCBA`, `Reg E`, `FDCPA`).

---

## 2. Stage Pipeline

```mermaid
flowchart LR
  F["WF2_FACTLOCK (librarian, torres, vasquez)"] --> D["WF2_DRAFT (vasquez, chen, principal-voice)"]
  D --> A["WF2_ADV [Cold Read + Okafor Veto] (thornton, okafor)"]
  A --> FN["WF2_FINAL + style-gate + inspect (vasquez, reeves, principal-voice, okafor)"]
```

### Stage 1: `WF2_FACTLOCK` — Ledger Validation, Centerpiece & Word-Budget Lock
- **Seats**: `librarian`, `torres`, `vasquez`
- **CLI Gate**: `node scripts/legal_evidence_ledger.js validate matters/<matter>/evidence-ledger.json --verify-artifacts`
- **Execution**:
  1. Seat 9 (`librarian`) validates `evidence-ledger.json` and verifies notice delivery mechanics (designated notice address, courier vs email requirement, cure-clock trigger).
  2. Seat 1 (`vasquez`) and Seat 5 (`torres`) lock **one Centerpiece Argument** (`protocol/quality_standards.md`) and lock the target `--type` word budget from `protocol/legal_writing_standard.md` §1 (e.g., `business-letter` `600/1000w`, `agreement` `700/1800w`, `response-email` `350/600w`).
  3. Any missing prerequisite fact is logged `[PROOF GAP: <fact>]` or `[PROFILE GAP: <field>]` before drafting begins.

### Stage 2: `WF2_DRAFT` — Register-Routed Drafting
- **Seats**: `vasquez`, `chen` (gated OFF on pure `agreement` text), `principal-voice`
- **Execution**:
  1. Route register per `protocol/legal_writing_standard.md` §4:
     - **Counsel Register** (`vasquez` / `B2 nadia-al-mansoor` / `B1 claire-donovan`) for contract clauses and formal legal notices (strict defined-term repetition, MSCD single-obligation discipline).
     - **Principal Voice** (`principal-voice` reading `profile/voice/voice_profile.md`) for Principal-signed letters and commercial correspondence.
  2. State the concrete ask, actor, and deadline within the **first 150 words** on correspondence and notices. Attach Okafor's protective context **once** at first mention of any sensitive fact.

### Stage 3: `WF2_ADV` — Cold-Read Counterparty Challenge & Okafor Veto
- **Seats**: `thornton` (`adversarial_challenge`), `okafor` (`concession_veto` — **ABSOLUTE VETO**)
- **Cold-Read Isolation (`INV-SEES`)**: `true` (sees only `working_draft`, `evidence_ledger`, `regime_authorities`, `quality_standards`; zero access to `locked_fact_and_budget_sheet` persuasion rationale)
- **Execution**:
  1. Seat 7 (`thornton`, or `B4 arthur-vance`) reads `working_draft` strictly as opposing counsel, counterparty deal desk, or agency examiner, testing how the recipient can evade, delay, exploit an ambiguity, or turn a phrase against the Principal.
  2. Seat 4 (`okafor`) runs the Clip Test across admissions, scope surrenders, characterization adoptions, indemnity/IP/release traps, and representation parity against `final_production/` and `profile/standing_docs/`.

### Stage 4: `WF2_FINAL` — Four-Purpose Subtraction, Style Gate & DOCX Inspection
- **Seats**: `vasquez`, `reeves`, `principal-voice`, `okafor`
- **CLI Gates**: `lib/style-gate.js`, `lib/generate.js` + `lib/inspect.js` (when `.docx` output is requested)
- **Execution**:
  1. Apply budget-neutral edits addressing every surviving `WF2_ADV` vulnerability and 100% of `okafor` `CRITICAL`/`HIGH` vetoes (max 3 repair passes per `INV-DEBATE`).
  2. Seat 1 (`vasquez`) executes the **Four-Purpose Subtraction Pass** (`protocol/legal_writing_standard.md` §3), cutting every throat-clearing, duplicative, or sub-credibility sentence.
  3. Pass `node lib/style-gate.js matters/<matter>/output/<file>.md --type <doc-type>` and, when rendered through `lib/generate.js`, pass `node lib/inspect.js matters/<matter>/output/<file>.docx`.

---

## 3. Prepare-and-Hold Closeout (`INV-HOLD` & `INV-RECEIPT`)

Write candidate deliverables strictly to `matters/<matter>/output/` (`external_actions_taken: false`), update `matters/<matter>/memory/`, and write the append-only run receipt in `matters/<matter>/runs/<run_id>/receipt.json`.
