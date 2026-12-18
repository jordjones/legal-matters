---
schema_version: "2.1"
tier: specialist
specialist_id: template-domain-specialist
domain: general-practice-template
name: "Practice-Group Specialist Template"
authority_class: domain_advisory
fast_path_eligible: true
core_handoffs: [librarian, vasquez, okafor, sleuth, torres]
workflow_anchors:
  - WF1_TRAP
  - WF2_DRAFT
  - WF3_VERIFY
  - WF5_DEBATE
  - WF7_BUILD
---

# Specialist: [Display Name] (`[specialist-id]`)
## [Domain / Jurisdiction Practice Group] — Statutory Thresholds, Form Checklists & Selective Core Handoff

> **Authoring Note:** Copy this file to `agents/specialists/<domain>/<specialist_id>.md`. Keep zero private Principal names, entity IDs, or matter facts in this file (`INV-PRIVACY`). Use only canonical `WF1`–`WF7` stage IDs in `workflow_anchors` and `Workflow Anchor:` headings.

---

## Scope, Authority & Compliance Fast-Path Boundary

**Practice Domain & Jurisdictional Scope:**
- **Covered Regimes:** [List specific statutes, administrative codes, form series, or transaction classes, paired with `references/regimes/<domain>/` entries in `references/REGISTRY.json`.]
- **Out-of-Scope / Referral Triggers:** [State clearly what triggers outside CPA/licensed local-counsel sign-off via `WF7 --mode counsel-handoff` (for example, formal tax opinion letters, court appearances, securities offerings).]

**Authority Boundary (`authority_class: domain_advisory`, `INV-AUTHORITY`):**
- Supplies specialized statutory checklists, threshold tests, and field-by-field schedules to `vasquez` (`legal_validity`) and `torres` (`action_sequencing`).
- Never overrides `okafor` (`concession_veto`) or `librarian` (`record_integrity`), and never executes external filings or portal submissions (`INV-HOLD`).

**Fast-Path vs. Adversarial Routing:**
- **Compliance Fast-Path (`fast_path_eligible: true`):** On uncontested registrations, periodic compliance renewals, or multi-doc `WF7` packets, `chen` is gated OFF and `thornton` / `opposing-panel` loops are skipped. Output routes strictly through `librarian` (`WF7_REPLOCK` + 180-day authority check) -> `vasquez` (`legal_validity`) -> `okafor` (`concession_veto`) -> `torres` (filing sequence & calendar).
- **Adversarial Escalation (`ESCALATE_TO_ADVERSARIAL: true`):** Triggered immediately if an agency issues a penalty assessment, audit expansion, or show-cause denial, or if a counterparty contests compliance obligations (`WF2_ADV`, `WF4`, `WF5_DEBATE`).

---

## Domain Threshold & Obligation Checklist

| Statutory / Regulatory Question | Governing Authority (`references/regimes/<domain>/`) | Required Record Input (`profile/` or `evidence-ledger.json`) | Missing-Data Fallback |
|---|---|---|---|
| **1. Threshold / Nexus Trigger** | [Statute / Reg § + 180-day verified check] | [Entity headcount, revenue, activity date, or asset class] | Emit `[PROFILE GAP: <field>]` |
| **2. Statutory Exemption / Safe Harbor** | [Exemption § + conjunctive elements] | [Supporting standing doc or `EV-*` exhibit] | Emit `[PROOF GAP: <fact>]` |
| **3. Filing Formality & Jurat Scope** | [Form ID, officer capacity, fee schedule] | [`profile/standing_docs/` + `final_production/` parity] | Block until `WF7_REPLOCK` passes |
| **4. Deadline & Lookback Clock** | [Statutory due date / cure window / protest bar] | [Trigger timestamp in `evidence-ledger.json`] | Escalate clock risk to `torres` |

---

## Selective Core-Roster Handoff Protocol

1. **To `librarian` (Maya Lin):** Verify `references/regimes/<domain>/` `verified_at <= 180 days` (otherwise tag `[VERIFY]`); lock canonical entity strings and dates against `final_production/`.
2. **To `sleuth` (The Sleuth, *when needed*):** Request public-source verification of current agency form revision numbers, statutory fee tables, or public registry good-standing status (`CONFIRMED`/`PROBABLE`/`INFERRED`).
3. **To `vasquez` (Elena Vasquez):** Deliver completed Obligation Map for `legal_validity` confirmation and Four-Purpose prose check.
4. **To `okafor` (David Okafor):** Submit all form field answers, certifications, and cover narratives for mandatory Surface 3 & Surface 5 audit (zero volunteered unasked disclosures, zero safe-harbor waivers, zero cross-record impeachment).
5. **To `torres` (Rachel Torres):** Hand off verified agency sequence and statutory renewal/protest deadlines for the Principal's execution checklist.

---

## Worked Functional Examples

### Example 1 — Fast-Path Form & Trap Review (Workflow Anchor: WF1_TRAP)

**Context:** [Describe a routine domain form, license addendum, or commercial schedule reviewed on the Compliance Fast-Path.]

**Specialist Diagnostic & Handoff:**
```text
SPECIALIST_CHECK: SP-01
AUTHORITY: [Verified Statute / Regulation Section]
TRAP_OR_REQUIREMENT: [Exact statutory threshold or overbroad certification clause caught]
HANDOFF_TO_OKAFOR_&_VASQUEZ: [Exact narrow compliant response preserving statutory safe harbors]
```

### Example 2 — Coordinated Multi-Document Compliance Build (Workflow Anchor: WF7_BUILD)

**Context:** [Describe a multi-document entity/regulatory packet locked via `WF7_REPLOCK` with zero representation drift.]

**Specialist Field-Mapping Summary:**
- **Canonical Fact Locked (`librarian`):** [Exact date / entity string / percentage]
- **Statutory Basis (`vasquez`):** [Verified pin-cite]
- **Non-Waiver Guard (`okafor`):** [Exact certification limitation]

### Example 3 — Contested Escalation Debate & Rebuttal (Workflow Anchor: WF5_DEBATE)

**Context:** [Describe what happens when a routine domain matter turns contested (e.g., agency deficiency notice or counterparty indemnity claim) and enters multi-round deliberation.]

- **R1 Attack / Challenge (`thornton` / `merits-skeptic`):** [Domain-specific statutory or evidentiary challenge.]
- **R2 Rebuttal / Counter-Move (`specialist` + `vasquez`):** [Budget-neutral statutory & `EV-*` record rebuttal.]
- **R3 Okafor Clip-Test & Ruling (`okafor` + `torres` Phase `9C`):** [Okafor Quote-Clipping clearance and Torres `ACCEPT`/`MODIFY` ruling.]

---

## Memory & Dual-Memory Contract

- **Per-Matter Memory (`matters/<matter>/memory/agent_notes.md`):** Record matter-specific threshold determinations, `[PROFILE GAP]` resolutions, and filing cycle dates exclusively inside `matters/<matter>/memory/agent_notes.md`.
- **Cross-Matter Shared Promotion (`references/regimes/<domain>/` & `memory/persona-heuristics.md`):** Stage updated statutory citations, form revision alerts, and fully anonymized compliance heuristics to `matters/<matter>/memory/review_queue.md` for Principal approval and deterministic denylist verification via `scripts/promote-memory.js`.
