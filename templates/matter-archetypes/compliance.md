# Matter State: Entity Governance & Regulatory Compliance (`matters/<matter>/matter_state.md`)

- **Matter ID**: `<matter-slug>`
- **Archetype**: `compliance`
- **Compliance Track**: `corporate-governance` | `regulatory-audit` | `licensing-and-nexus` | `remediation`
- **Status**: `AUDIT_ACTIVE`
- **Covered Entities**: `profile/entities/<entity-slug>.md`
- **Covered Jurisdictions (`profile/jurisdictions.yaml`)**: `[List formation and operating jurisdictions]`
- **Pertinent Regimes (`references/REGISTRY.json`)**: `us-entity-governance` (add industry regimes as applicable)
- **Recommended Specialist Swap**: `--sub vasquez=arthur-vance` or `--sub thornton=arthur-vance`
- **Last Updated**: `2026-12-17`

---

## 1. Compliance Scope, Trigger & Safe-Harbor Posture

- **Audit Trigger or Periodic Cycle**: `[e.g., Annual governance & good-standing audit, new-state expansion nexus check, supervisory inquiry readiness]`
- **Statutory & Fiduciary Hygiene Anchor**: `[Preserve good standing, corporate-veil separation, written authorizations, and zero contradiction with prior filings]`
- **Privilege & Work-Product Note**: Separate factual compliance checklists from outside-counsel legal risk assessments when preparing `WF7` packets.

---

## 2. Bilateral Obligation & Examiner Scrutiny Matrix

| Requirement / Citation | Covered Entity & Jurisdiction | Current Verified State (Principal) | Potential Examiner / Diligence Challenge | Remediation / Safe-Harbor Action | Status |
|---|---|---|---|---|---|
| `[e.g., 6 Del. C. § 18-104 / Annual Tax]` | `[Entity + State]` | `[Verified via standing_docs or [PROFILE GAP]]` | `[Lapse, door-closing bar, or missing consent]` | `[File report / adopt written consent]` | `OPEN` |

---

## 3. Bilateral Evidence & Governance Record Inventory (`evidence-ledger.json` Sync)

| Source ID | File Path (`case_files/` or `profile/standing_docs/`) | Producing Party | Effective Date | SHA-256 Prefix | Governance Requirement Proved | Freshness Status |
|---|---|---|---|---|---|---|
| `SRC-001` | `case_files/...` | `regulator` / `principal` | `YYYY-MM-DD` | `00000000` | `Good Standing` / `Written Consent` / `Policy` | `verified` |

---

## 4. Recurring & Statutory Compliance Deadlines

| Deadline Date | Cadence / Clock Type | Governing Rule | Required Filing or Resolution | Owner | Status |
|---|---|---|---|---|---|
| `YYYY-MM-DD` | `Annual` / `Biennial` / `Pre-Transaction` | `[Citation]` | `[Prepare resolution / pay franchise tax / renew agent]` | `Principal` | `OPEN` |

---

## 5. Prepare-and-Hold & Action Log

| Date | Run ID / Event | Workflow / Skill | Artifact Path (`output/` or `final_production/`) | External Action Taken? | Principal Decision / Notes |
|---|---|---|---|---|---|
| `2026-12-17` | `init` | `/new-matter --archetype compliance` | `matters/<matter>/matter_state.md` | `false` | Compliance workspace initialized |
