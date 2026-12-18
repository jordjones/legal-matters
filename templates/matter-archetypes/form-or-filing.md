# Matter State: Form, Questionnaire, Application, or Regulatory Filing (`matters/<matter>/matter_state.md`)

- **Matter ID**: `<matter-slug>`
- **Archetype**: `form-or-filing`
- **Instrument Type**: `regulatory-filing` | `vendor-questionnaire` | `application` | `waiver-or-release` | `statutory-declaration`
- **Status**: `TRIAGE`
- **Filer / Applicant Entity**: `profile/entities/<entity-slug>.md` (or `profile/principal.md`)
- **Receiving Agency, Registry, or Counterparty**: `[PROOF GAP: receiving_authority_or_counterparty]`
- **Governing Statute, Rule, or Form Number**: `[PROOF GAP: form_number_and_statutory_authority]`
- **Parity Anchor**: **Zero Representation Drift** across `profile/entities/*.md`, `profile/standing_docs/`, and `final_production/` (`chen` persuasion seat auto-gated OFF)
- **Last Updated**: `2026-12-17`

---

## 1. Filing Scope & Disclosure Boundaries

- **Mandatory Scope**: `[Exact statutory or contractual purpose of the form/filing]`
- **Attestation / Penalty-of-Perjury Standard**: `[Quote exact certification block; verify authorized officer title in profile/entities/<slug>.md]`
- **Over-Disclosure & Waiver Guardrails (`okafor`)**:
  - Answer strictly what each field requires using verified records; never volunteer unasked narrative admissions or waive statutory exemptions/safe harbors.
  - Flag every unseeded factual field `[PROFILE GAP: <field>]` or `[PROOF GAP: <fact>]`.

---

## 2. Bilateral Field-by-Field Representation & Trap Matrix

| Field / Question ID | Prompt Summary | Verified Source (`profile/` or `SRC-ID`) | Proposed Exact Answer | Okafor Trap / Drift Check |
|---|---|---|---|---|
| `Q-01` | `[Exact question or certification]` | `profile/entities/...` or `SRC-001` | `[Exact factual response or [PROFILE GAP: ...]]` | `CLEAR` / `FLAGGED` |

---

## 3. Bilateral Evidence & Prior-Submission Inventory (`evidence-ledger.json` Sync)

| Source ID | File Path (`case_files/` or `profile/standing_docs/`) | Producing Party | Document Date | SHA-256 Prefix | Verification Purpose | Status |
|---|---|---|---|---|---|---|
| `SRC-001` | `case_files/...` | `regulator` / `principal` / `counterparty` | `YYYY-MM-DD` | `00000000` | `Blank Official Form` / `Prior Accepted Filing` | `verified` |

---

## 4. Filing Deadlines & Effective-Date Clocks

| Deadline Date | Clock Type | Trigger Event | Required Action | Owner | Status |
|---|---|---|---|---|---|
| `YYYY-MM-DD` | `Statutory Filing` / `Renewal` / `Cure` | `[Rule or notice trigger]` | `[Inspect candidate packet & submit manually]` | `Principal` | `OPEN` |

---

## 5. Prepare-and-Hold & Action Log

| Date | Run ID / Event | Workflow / Skill | Artifact Path (`output/` or `final_production/`) | External Action Taken? | Principal Decision / Notes |
|---|---|---|---|---|---|
| `2026-12-17` | `init` | `/new-matter --archetype form-or-filing` | `matters/<matter>/matter_state.md` | `false` | Form/filing workspace initialized |
