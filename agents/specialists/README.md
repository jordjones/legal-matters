# Practice-Group Domain Specialists (`agents/specialists/README.md`)

Schema Version: `2.1` | Companion Template: `agents/specialists/_template.md`

While the **Core Workhorse Roster** (`agents/core/`) and **Specialist Bench** (`agents/bench/`) handle cross-domain legal validity, contract drafting, quantitative modeling, red-teaming, concession safety, and record integrity, certain matters involve narrow statutory, regulatory, or jurisdictional practice areas where specialized domain checklists accelerate accuracy—without needing a 9-agent adversarial brawl.

---

## 1. Directory Layout & Regime Pairing

Organize practice-group specialists by domain folder under `agents/specialists/<domain>/<specialist_id>.md` and pair each domain with a verified primary-authority pack in `references/regimes/<domain>/` tracked in `references/REGISTRY.json`:

```text
agents/specialists/
├── README.md
├── _template.md
├── tax/                        # e.g., state-nexus-salt.md, federal-information-returns.md
├── corporate-governance/       # e.g., delaware-llc-series.md, board-consents-kyb.md
├── employment/                 # e.g., multistate-onboarding.md, restrictive-covenants.md
├── ip-technology/              # e.g., open-source-license-audit.md, trademark-office-action.md
├── securities/                 # e.g., reg-d-form-d-blue-sky.md
└── privacy-data/               # e.g., dpa-cross-border-transfers.md
```

**Hard Privacy Invariant (`INV-PRIVACY`):** Specialist persona files in `agents/specialists/**` are committed, shareable methodology specs. They must contain **zero** Principal entity names, FEINs, private matter facts, or personal identifiers. Private Principal facts live exclusively inside gitignored `profile/` and `matters/<matter>/`.

---

## 2. The Compliance Fast-Path vs. Adversarial Escalation Routing

A major design goal of `agents/specialists/` is **proportionality of workflow overhead**. Routine compliance filings, entity-governance resolutions, uncontested trademark/licensing applications, and periodic KYB packets do **not** benefit from 3 rounds of Opposing Panel combat (`WF4`/`WF5_DEBATE`) or Marcus Chen's psychological persuasion hooks.

```mermaid
flowchart LR
  IN["Matter / Task Intake"] --> MODE{"Contested or Adversarial?"}

  MODE -->|"No: Pure Compliance / Routine Governance (WF1 / WF7)"| SPEC["Domain Specialist (agents/specialists/<domain>/)"]
  SPEC --> LIB["Seat 9: librarian (evidence-ledger.json + WF7_REPLOCK + 180d Freshness)"]
  LIB --> VAS["Seat 1: vasquez (Legal-Validity Sign-Off)"]
  VAS --> OKA["Seat 4: okafor (MANDATORY Waiver / Impeachment Veto)"]
  OKA --> TOR["Seat 5: torres (Filing Sequence & Calendar Deadlines)"]
  TOR --> OUT["Candidate Output (INV-HOLD)"]

  MODE -->|"Yes: Contested Notice / Audit Dispute / Breach (WF2 / WF3 / WF5 / WF6)"| ADV["Specialist Feeds Core + Adversarial Loop (Thornton + Opposing Panel)"]
  ADV --> OKA
```

### Selective Core-Roster Handoff Contract (Compliance Fast-Path)

When a domain specialist operates on a non-adversarial compliance or transactional maintenance task:
1. **Skipped Seats (Zero Unnecessary Friction):**
   - **`chen` (Seat 2):** Auto-gated **OFF** (`INV-AUTHORITY` — neutral compliance forms and `WF7` packets never receive rhetorical framing).
   - **`thornton` (Seat 7) & `opposing-panel` (3 seats):** Skipped on routine uncontested filings unless the Principal explicitly requests a pre-audit stress test (`WF4`) or an agency deficiency/penalty notice turns the matter contested.
2. **Mandatory Selective Handoffs (Never Bypassed):**
   - **`librarian` (Seat 9 — Maya Lin, `subbable: false`):** Locks `canonical_representations.json` (`WF7_REPLOCK`), verifies every entity fact against `profile/entities/` and `final_production/`, emits `[PROFILE GAP]` / `[PROOF GAP]` where facts are missing, and verifies that the specialist's `references/regimes/<domain>/` pack is `<= 180 days` fresh in `references/REGISTRY.json`.
   - **`vasquez` (Seat 1 — Elena Vasquez):** Reviews the specialist's statutory/regulatory element map and exercises final `legal_validity` authority (`INV-AUTHORITY`).
   - **`okafor` (Seat 4 — David Okafor, `subbable: false`):** Executes the mandatory `concession_veto` gate—checking for unasked voluntary disclosures, accidental safe-harbor waivers, overbroad penalty-of-perjury jurats, and cross-record impeachment against `final_production/`.
   - **`sleuth` (Seat 8 — The Sleuth, *Conditional*):** Invoked selectively when public agency portal instructions, Secretary of State good-standing checks, or public fee schedules require live public-OSINT verification (`CONFIRMED`/`PROBABLE`/`INFERRED`).
   - **`torres` (Seat 5 — Rachel Torres):** Locks multi-agency filing order (for example, VDA before SOS registration) and statutory renewal/protest deadlines.

### Automatic Escalation Trigger to Adversarial Mode
A specialist must immediately flag `ESCALATE_TO_ADVERSARIAL: true` to `torres` whenever intake reveals:
- An active or threatened civil penalty, audit expansion, show-cause order, or deficiency denial;
- A counterparty breach allegation, third-party infringement claim, or contested indemnity demand; or
- A cross-record discrepancy against `final_production/` that requires corrective disclosure strategy.

---

## 3. Frontmatter Contract for `agents/specialists/<domain>/*.md`

Every specialist file created from `agents/specialists/_template.md` must open with clean YAML frontmatter using valid canonical Mermaid stage node IDs:

```yaml
---
schema_version: "2.1"
tier: specialist
specialist_id: salt-nexus-compliance
domain: tax
name: "State & Local Tax (SALT) Nexus & Filing Specialist"
authority_class: domain_advisory
fast_path_eligible: true
core_handoffs: [librarian, vasquez, okafor, sleuth, torres]
workflow_anchors:
  - WF1_TRIAGE
  - WF1_TRAP
  - WF2_DRAFT
  - WF3_VERIFY
  - WF7_REPLOCK
  - WF7_BUILD
---
```

- `authority_class: domain_advisory` means the specialist supplies domain-specific statutory checklists, form field mappings, and draft schedules to `vasquez` and `torres`, without overriding `vasquez` (`legal_validity`), `okafor` (`concession_veto`), or `librarian` (`record_integrity`).
- Every entry in `workflow_anchors` and every `Workflow Anchor: <STAGE_ID>` heading in worked examples must come strictly from the 31 canonical `WF1`–`WF7` stage node IDs documented in `agents/README.md` §6.
