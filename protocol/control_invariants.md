# Control Invariants (`protocol/control_invariants.md`)

Canonical execution, authority, isolation, deliberation, and memory rules governing all Atomic Skills (`skills/`) and Bilateral Adversarial Legal Workflows (`workflows/WF1`–`WF7`). Referenced by ID across manifests and wrappers so rules live in one place.

---

## 1. Prepare-and-Hold Hard Boundary (`INV-HOLD`)

- **Agents prepare; the Principal acts.** No skill, workflow, or script ever sends an email, submits a form, uploads to a portal, serves a pleading, or contacts any external party, regulator, court, or counsel.
- Every rendered artifact lands in `matters/<matter>/output/` as **CANDIDATE** material awaiting Principal inspection and manual transmission.
- `matters/<matter>/final_production/` is **append-only**: it archives exact copies of what the Principal actually transmitted, organized by date/channel (e.g., `sent_2026-12-17/`). Existing archives are never edited.

---

## 2. Privacy & Seeding Firewall (`INV-PRIVACY`)

- `profile/*` (except `README.md` and `_template/`) and `matters/*` (except `_template/`) are gitignored and **local-private**.
- Raw matter facts, exhibits, entity numbers, personal identifiers, and run receipts never enter `agents/`, `protocol/`, `workflows/`, `skills/`, or shared `memory/` / `references/`.
- Shared promotions into `references/regimes/` and `memory/{persona-heuristics,adversarial-library}.md` must pass deterministic denylist scanning against `profile/denylist.json` via `scripts/promote-memory.js`.
- When a required entity, jurisdiction, or standing fact is missing from `profile/` or `matter_state.md`, agents emit `[PROFILE GAP: <field>]` or `[PROOF GAP: <fact>]` rather than inventing or assuming facts.

---

## 3. Seat Authority Matrix & Bench Substitution (`INV-AUTHORITY`)

Authority binds to the **Seat**, not the persona text. Bench substitutions (`--sub <seat>=<bench>`) are validated by `lib/roster-validator.js`.

| Seat ID | Starter Workhorse | Authority Class | Power & Scope | Subbable? |
|---|---|---|---|---|
| `vasquez` | `1_elena_vasquez` | `legal_validity` | Final call on whether a statutory, regulatory, or contractual vulnerability is legally real | Yes (`nadia-al-mansoor`, `arthur-vance`) |
| `chen` | `2_marcus_chen` | `persuasion` | Persuasion & negotiation architecture; **auto-gated OFF** on neutral forms, compliance filings, `WF7` packets, and counsel handoffs | Yes (`claire-donovan`, `nadia-al-mansoor`) |
| `principal-voice` | `3_principal_voice` | `voice_authenticity` | Reads `profile/voice/`; final word on Principal-voiced phrasing when Okafor clears safety | Yes (`claire-donovan` on formal counsel register) |
| `okafor` | `4_david_okafor` | `concession_veto` | **ABSOLUTE VETO** on litigation admissions, form/regulatory waivers, contractual traps, cross-record impeachment, and `WF7` privilege splits. No appeal on `CRITICAL`/`HIGH` | **No (Never subbed out)** |
| `torres` | `5_rachel_torres` | `action_sequencing` | Forum/channel sequencing, escalation ladders, and Phase `9C` deliberation tiebreaker | Yes (`kenji-takahashi` on quant tracks) |
| `reeves` | `6_sam_reeves` | `style_authenticity` | Linguistic & AI-cadence flag power, paired with deterministic `lib/style-gate.js` | Yes (`claire-donovan`) |
| `thornton` | `7_james_thornton` | `adversarial_challenge` | Cold-read opposing counsel / counterparty / examiner / anti-spin challenge. Challenge only; cannot overrule | Yes (`arthur-vance` + `opposing-panel` x3) |
| `sleuth` | `8_the_sleuth` | `public_osint` | Public-source entity, registry, SEC, docket, and agency OSINT (`CONFIRMED`/`PROBABLE`/`INFERRED`). Non-drafting | Yes (`kenji-takahashi` on quant/forensic tracks) |
| `librarian` | `9_maya_lin` | `record_integrity` | SHA-256 intake, `evidence-ledger.json` Bilateral Evidence Matrix, citation freshness, Dual-Memory closeout | **No (Operational anchor)** |

---

## 4. Cold-Read Isolation (`INV-SEES`)

- Each stage in `workflows/<wf>/manifest.yaml` declares an explicit `sees` list enforced by `lib/workflow-runner.js`.
- **Cold-read stages** (`WF1_TRAP`, `WF2_ADV`, `WF3_DEBATE` blind stress test, `WF4_R1`, `WF5_DEBATE` attack, `WF5_VETO`, `WF6_CALIBRATE`, `WF6_GATE`, `WF7_GATE`) receive **only** the target draft/bundle, the locked Bilateral Evidence Matrix (`evidence-ledger.json`), and permitted authorities. They never receive internal persuasion notes or prior drafting rationales.
- **In-corpus citation discipline**: Opposing panel seats (`agents/opposing-panel/*` and Thornton/Vance in red-team stages) may cite as binding authority only sources verified in the assigned corpus or `references/regimes/`; anything outside is flagged `[UNCONFIRMED — OUTSIDE CORPUS]`.

---

## 5. Three-Phase Deliberation & Loop Caps (`INV-DEBATE`)

Multi-agent debate stages (`WF3_DEBATE`, `WF4_R2`–`WF4_SYNTH`, `WF5_DEBATE`) follow structured three-phase deliberation:
1. **Phase A (Independent Presentations)**: Each participating seat states its position once, referencing exact finding IDs and `evidence-ledger.json` IDs.
2. **Phase B (Direct Cross-Examination)**: Bounded agent-to-agent Q&A on contested risk calls (max 2 exchanges per pair). Every proposed text addition must name an equal word cut (budget-neutral rule).
3. **Phase C (Moderated Ruling & Dissent Log)**: `torres` (respecting `vasquez` on legal validity and `okafor`'s absolute veto) records `ACCEPT`, `MODIFY`, or `REJECT` per finding, plus explicit `DISSENT` entries escalated to the Principal.

**Hard Loop Caps**:
- `WF5_DEBATE` repeats for `2..4` rounds (default `3`), exiting early as soon as `0` `CRITICAL`/`HIGH` findings survive the Independent Skeptic filter.
- `WF5_SUBTRACT` and repair re-gates cap at `3` passes. Unresolved deadlocks escalate to the Principal rather than looping indefinitely.

---

## 6. Dual-Memory & Cryptographic Run-Receipt Closeout (`INV-RECEIPT`)

Every material workflow run (`WF1`–`WF7`) executes deterministic closeout via `lib/workflow-runner.js` and `lib/run-receipts.js`:
1. Writes an append-only receipt to `matters/<matter>/runs/<run_id>/receipt.json` (and `.md`) recording: `run_id`, workflow & stage hashes, active roster & `--sub` bench swaps, `sees` isolation check, deterministic gate verdicts (`style-gate.js`, `legal-evidence-ledger.js`, `inspect.js`), `external_actions_taken: false`, and arena/gate telemetry.
2. Updates **Per-Matter Agent Memory** (`matters/<matter>/memory/{debate_log.md, agent_notes.md, fact_ledger_summary.md}`) and scores `adversarial_predictions.json` during `WF6_CALIBRATE`.
3. Stages generalizable, PII-scrubbed legal authorities or tactical heuristics into `matters/<matter>/memory/review_queue.md` for Principal-approved promotion via `/promote-memory`.
