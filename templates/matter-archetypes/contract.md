# Matter State: Commercial Contract & Transaction (`matters/<matter>/matter_state.md`)

- **Matter ID**: `<matter-slug>`
- **Archetype**: `contract`
- **Deal Role & Paper Origin**: `customer` | `vendor` | `licensor` | `partner` (`counterparty-paper` | `principal-paper`)
- **Status**: `REDLINE_IN_PROGRESS`
- **Contracting Principal Entity**: `profile/entities/<entity-slug>.md`
- **Counterparty Legal Name & Domicile**: `[PROOF GAP: counterparty_exact_legal_name_and_state]`
- **Governing Law & Dispute Venue**: `[Compare draft clause against profile/jurisdictions.yaml]`
- **Pertinent Regimes (`references/REGISTRY.json`)**: `us-commercial-contracts`, `us-entity-governance`
- **Recommended Specialist Swap**: `--sub vasquez=nadia-al-mansoor` (MSCD single-obligation & defined-term lock)
- **Last Updated**: `2026-12-17`

---

## 1. Commercial Deal Economics & Scope

- **Instrument Set**: `[e.g., Master Services Agreement + Statement of Work #1 + Data Processing Addendum]`
- **Term, Renewal & Pricing Structure**: `[Initial term, fee schedule, payment terms, auto-renewal opt-out window, renewal uplift cap]`
- **Signatory & Threshold Check**: `[Compare total contract value against sole-signature threshold in profile/principal.md and profile/entities/<slug>.md]`

---

## 2. Bilateral Clause & Risk-Allocation Positions

| Clause / Risk Surface | Inbound Draft Baseline | Principal Redline Position (`profile/principal.md`) | Fallback / Walk-Away Boundary | Severity & Okafor Status |
|---|---|---|---|---|
| Indemnification | `[Summarize draft section]` | Third-party IP, bodily injury/property, willful misconduct only; defense control + written settlement consent | Mutual super-cap on data/confidentiality; zero uncapped general-breach indemnity | `CRITICAL` / `OPEN` |
| Limitation of Liability | `[Summarize cap & carve-outs]` | Mutual consequential waiver + 12-month fee cap | Symmetric 2x super-cap for enumerated carve-outs | `HIGH` / `OPEN` |
| Background IP & Data | `[Summarize IP grant]` | Carve out Background IP & tools; license only as embedded; zero model-training grant | Explicit Schedule A Background IP reservation | `CRITICAL` / `OPEN` |
| Acceptance, Notice & Termination | `[Summarize cure & exit]` | 30-day written notice/cure; good-faith invoice dispute hold; pro-rata prepaid refund | 15-business-day cure floor + 30-day data export | `MEDIUM` / `OPEN` |

---

## 3. Bilateral Evidence & Turn Inventory (`evidence-ledger.json` Sync)

| Source ID | File Path (`case_files/`) | Producing Party | Turn / Version Date | SHA-256 Prefix | Role in Transaction | Status |
|---|---|---|---|---|---|---|
| `SRC-001` | `case_files/...` | `counterparty` / `principal` | `YYYY-MM-DD` | `00000000` | `Inbound v1` / `Prior MSA` / `Pricing Sheet` | `verified` |

---

## 4. Transaction Deadlines & Post-Execution Clocks

| Deadline Date | Clock Type | Trigger Event | Required Action | Owner | Status |
|---|---|---|---|---|---|
| `YYYY-MM-DD` | `Signing Target` / `Opt-Out Window` / `Milestone` | `[Deal calendar or § ref]` | `[Deliver redline / board consent / COI]` | `Principal` | `OPEN` |

---

## 5. Prepare-and-Hold & Action Log

| Date | Run ID / Event | Workflow / Skill | Artifact Path (`output/` or `final_production/`) | External Action Taken? | Principal Decision / Notes |
|---|---|---|---|---|---|
| `2026-12-17` | `init` | `/new-matter --archetype contract` | `matters/<matter>/matter_state.md` | `false` | Contract workspace initialized |
