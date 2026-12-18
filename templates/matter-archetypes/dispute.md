# Matter State: Bilateral Dispute (`matters/<matter>/matter_state.md`)

- **Matter ID**: `<matter-slug>`
- **Archetype**: `dispute`
- **Posture**: `claimant` | `respondent` | `bilateral-settlement`
- **Status**: `FACT_LOCK`
- **Principal / Entity Reference**: `profile/principal.md` / `profile/entities/<entity-slug>.md`
- **Opposing Party & Counsel**: `[PROOF GAP: opposing_party_and_counsel]`
- **Governing Law, Forum & ADR Clause**: `[PROOF GAP: governing_law_venue_or_arbitration_clause]`
- **Pertinent Regimes (`references/REGISTRY.json`)**: `[e.g., us-commercial-contracts, us-consumer-finance]`
- **Centerpiece Argument**: `[State the single dispositive breach, statutory violation, or procedural defense that resolves the dispute if proved]`
- **Last Updated**: `2026-12-17`

---

## 1. Dispute Overview, Claims & Quantified Exposure

- **Factual Trigger & Chronology Anchor**: `[Concise timeline anchored to verified SRC/FAC IDs in evidence-ledger.json]`
- **Requested Relief / Settlement Floor or Cap**: `[Concrete monetary, curative, or declaratory ask; sub B3 kenji-takahashi for complex damages waterfalls]`
- **Preservation & Litigation Hold Status**: `[Confirm preservation of emails, contracts, logs, and physical notices; zero spoliation risk]`
- **Escalation Ladder (`torres`)**:
  1. Stage 1: Written contractual or statutory notice of default / cure demand (`WF2`);
  2. Stage 2: Pre-suit executive / counsel demand or supervisory complaint (`WF5`);
  3. Stage 3: Adjudicative filing or outside-counsel transfer packet (`WF5` / `WF7 --mode counsel-handoff`).

---

## 2. Bilateral Positions & Element Burden Matrix

| Claim / Defense Element | Principal Position & Burden | Opposing Position & Anticipated Attack | Controlling Authority / Contract Section | Supporting / Adverse Source IDs |
|---|---|---|---|---|
| `[Element 1]` | `[Our proof & legal theory]` | `[Procedural or merits counterargument]` | `[Verified pin-cite or [VERIFY]]` | `SRC-001` vs. `[PROOF GAP: ...]` |

---

## 3. Bilateral Evidence Inventory (`evidence-ledger.json` Sync)

| Source ID | File Path (`case_files/`) | Producing Party | Document Date | SHA-256 Prefix | Proves / Impeaches | Exhibit Candidate |
|---|---|---|---|---|---|---|
| `SRC-001` | `case_files/...` | `principal` / `counterparty` / `third_party` | `YYYY-MM-DD` | `00000000` | `[Element proved or opposing claim impeached]` | `Exhibit A` / `None` |

---

## 4. Deadlines, Notice Windows & Limitations Clocks

| Deadline Date | Clock Classification | Trigger Event & Source | Required Action | Owner | Status |
|---|---|---|---|---|---|
| `YYYY-MM-DD` | `Cure Window` / `Statutory Notice` / `SOL` | `[Trigger event + SRC ID]` | `[Serve cure notice / toll / file]` | `Principal` | `OPEN` |

---

## 5. Prepare-and-Hold & Action Log

| Date | Run ID / Event | Workflow / Skill | Artifact Path (`output/` or `final_production/`) | External Action Taken? | Principal Decision / Notes |
|---|---|---|---|---|---|
| `2026-12-17` | `init` | `/new-matter --archetype dispute` | `matters/<matter>/matter_state.md` | `false` | Dispute workspace initialized |
