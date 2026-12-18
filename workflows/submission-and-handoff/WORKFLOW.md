# `WF7` — Multi-Document Submission Packet, Closing Binder & Outside-Counsel Handoff (`submission-and-handoff`)

- **Workflow ID**: `WF7` (`tier: 3`)
- **Primary Entrypoint**: `/submission-and-handoff` (Aliases: `/submission-package`, `/counsel-handoff`)
- **Modes**: `filing-bundle` (default — agency, portal, arbitral, or court submission package), `closing-bundle` (commercial transaction execution set + consents/riders), `counsel-handoff` (two-stage conflict-safe & privilege-segregated transfer binder for outside counsel)
- **Control Manifest**: `workflows/submission-and-handoff/manifest.yaml`
- **Invariants Enforced**: `INV-HOLD`, `INV-PRIVACY`, `INV-AUTHORITY` (`chen` persuasion seat permanently gated OFF), `INV-SEES`, `INV-RECEIPT`

---

## 1. Zero Representation Drift & Privilege Architecture

Multi-document packages fail when sibling files disagree on a date, entity name, ownership percentage, dollar total, or exhibit letter, or when a prospective outside-counsel inquiry leaks confidential work product before conflicts clear. `WF7` enforces:
1. **Zero Representation Drift (`protocol/quality_standards.md`)**: Every canonical fact locked in `WF7_REPLOCK` must match character-for-character across cover letters, forms, resolutions, schedules, and Analyst Summaries.
2. **Two-Tier Privilege Split in `--mode counsel-handoff` (`okafor` Veto)**:
   - **Packet 1 — Non-Confidential Conflict-Check Sheet**: Strictly party legal names, affiliate/parent entities, opposing counsel, forum, and general subject-matter category so prospective counsel can clear conflicts **before** receiving confidential material.
   - **Packet 2 — Post-Clearance Transfer Dossier**: Objective Bilateral Chronology & Evidence Matrix (including adverse facts without spin!), verified `authorities_brief.md`, quantized exposure summary, Three-Layer Exhibit Binder, and explicit Principal retention scope/questions (transmitted by Principal **only after** written conflict clearance and engagement/confidentiality confirmation).

---

## 2. Stage Pipeline

```mermaid
flowchart LR
  S1["WF7_SCOPE (torres, librarian)"] --> S2["WF7_REPLOCK [Okafor Veto] (librarian, okafor)"]
  S2 --> S3["WF7_BUILD + style-gate (vasquez, librarian, reeves)"]
  S3 --> S4["WF7_PARITY + verifyRepresentationParity (librarian, vasquez)"]
  S4 --> S5["WF7_GATE [Cold Read Veto + Anti-Spin] (okafor, thornton)"]
  S5 --> S6["WF7_BUNDLE + generate-package + inspect (librarian, torres)"]
```

### Stage 1: `WF7_SCOPE` — Package Manifest & Stale-Draft Quarantine
- **Seats**: `torres`, `librarian`
- **Execution**:
  1. Enumerate every required sibling document, signature/consent instrument (`us-entity-governance`), and exhibit (`Exhibit A`..`Exhibit N`) in `manifest.json`.
  2. Quarantine superseded drafts, abandoned theories, and unverified attachments into `matters/<matter>/drafts/HELD_DO_NOT_SEND/` (`protocol/exhibit_protocol.md` §3 Rule 5) so stale files can never enter an outbound packet.

### Stage 2: `WF7_REPLOCK` — Canonical Entity, Date & Figure Lock
- **Seats**: `librarian`, `okafor` (**VETO**)
- **CLI Gate**: `scripts/legal_evidence_ledger.js`
- **Execution**:
  Cross-check every entity name, formation state, registry ID, signatory title, address, key date, and dollar amount against `profile/entities/*.md`, `profile/standing_docs/`, `matters/<matter>/final_production/`, and `evidence-ledger.json`. Any missing datum emits `[PROFILE GAP: <field>]` or `[PROOF GAP: <fact>]` blocking final release until supplied.

### Stage 3: `WF7_BUILD` — Counsel-Register Sibling Assembly & Three-Layer Exhibits
- **Seats**: `vasquez` (or `B2 nadia-al-mansoor` / `B4 arthur-vance`), `librarian`, `reeves` (or `B1 claire-donovan`)
- **CLI Gate**: `lib/style-gate.js` (`counsel-handoff`, `agreement`, `form-review`, or `legal-memo`)
- **Execution**:
  Assemble all sibling Markdown/JSON components in strict Counsel Register (`chen` OFF) and structure exhibits under `protocol/exhibit_protocol.md` (Layer 1 Master Summary Table, Layer 2 Okafor-audited Analyst Summaries, Layer 3 unaltered Bates-stamped raw sources `<MATTER>-EX-<LETTER>-<001>`).

### Stage 4: `WF7_PARITY` — Deterministic Cross-Artifact Parity Verification
- **Seats**: `librarian`, `vasquez`
- **CLI Gate**: `scripts/legal_evidence_ledger.js` (`verifyRepresentationParity()` in `lib/legal-evidence-ledger.js`)
- **Execution**:
  Verify zero representation drift across all sibling documents, zero dangling `Exhibit <X>` citations, exact survival/section numbering closure, and 100% SHA-256 provenance to `case_files/`.

### Stage 5: `WF7_GATE` — Cold-Read Privilege Split, Trap Veto & Anti-Spin Audit
- **Seats**: `okafor` (**UN-SUBBABLE VETO**), `thornton` (`adversarial_challenge`)
- **Cold-Read Isolation (`INV-SEES`)**: `true`
- **Execution**:
  1. Seat 4 (`okafor`) vetoes any Packet 1 conflict-sheet leak of confidential facts/strategy (`counsel-handoff`), any contradiction with prior archived filings (`filing-bundle`), or any unauthorized authority/indemnity exposure (`closing-bundle`).
  2. Seat 7 (`thornton`) runs a cold **Anti-Spin Audit** on `counsel-handoff` and `filing-bundle` packets: outside counsel and agency examiners lose trust immediately if adverse documents or weak links are hidden. Ensure adverse facts in `evidence-ledger.json` are surfaced neutrally and accurately in Packet 2 (`counsel-handoff`) without self-destructive admissions in outbound `filing-bundle` texts.

### Stage 6: `WF7_BUNDLE` — Rendered Package Inspection & Hold Transmittal Checklist
- **Seats**: `librarian`, `torres`
- **CLI Gates**: `lib/generate-package.js`, `lib/build-exhibit-docx.js`, `lib/build-exhibit-pdf.js`, `node lib/inspect.js`
- **Execution**:
  1. Render all `.docx` and `.pdf` package components into `matters/<matter>/output/<package_name>/` and verify every `.docx` passes `node lib/inspect.js`.
  2. Generate a Principal Manual Transmittal & Archive Checklist reminding the Principal:
     - Inspect every `[PROFILE GAP]` / signature block before manual dispatch (`INV-HOLD`);
     - In `counsel-handoff` mode, send **Packet 1 ONLY** until outside counsel confirms conflict clearance in writing;
     - After manual dispatch, archive exact sent copies into append-only `matters/<matter>/final_production/sent_<YYYY-MM-DD>/`.
  3. Close out Dual-Memory and write the cryptographic run receipt (`INV-RECEIPT`, `external_actions_taken: false`).
