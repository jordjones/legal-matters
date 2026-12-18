---
schema_version: "2.1"
kind: atomic_skill
id: SK_SL
name: sleuth
description: "Conduct passive public-source OSINT on counterparties, corporate entities, officers, SEC/EDGAR filings, court dockets, and regulatory enforcement portals with CONFIRMED/PROBABLE/INFERRED confidence tags."
requires_matter: false
roster_seats: [sleuth, librarian, okafor]
cli_tools: [scripts/legal_evidence_ledger.js]
aliases: []
---

# `/sleuth` — Public Corporate, Registry & Enforcement OSINT (`SK_SL`)

Passive public-records investigation conducted by Seat 8 (`sleuth`, `agents/core/8_the_sleuth.md`), indexed by Seat 9 (`librarian`), and screened for evidentiary boundaries by Seat 4 (`okafor`). Non-drafting seat (`INV-AUTHORITY`).

---

## Invocation

```text
/sleuth "<entity-or-agency-target>" [--matter <matter-slug>] [--focus corporate|dockets|regulatory|notice-address] [--sub sleuth=kenji-takahashi]
```

---

## Step-by-Step Execution Protocol

### Step 1: Hard Passive-OSINT & Boundary Guard (`INV-HOLD`)
1. Query strictly public, lawful, unauthenticated or standard open-access primary records:
   - Secretary of State formation and foreign-qualification registries;
   - SEC EDGAR filings (`10-K`, `10-Q`, `8-K`, material contract exhibits);
   - Public federal and state court dockets, consent decrees, and arbitral enforcement filings;
   - Official regulator databases (CFPB Enforcement/Complaint Database, OCC/FDIC/Federal Reserve enforcement actions, FTC cases, State AG press/enforcement portals, USPTO/copyright registries).
2. **Zero External Contact**: Never contact the target, submit inquiry forms, probe restricted portals, or bypass anti-bot/authentication gates.

### Step 2: Confidence Grading & Entity Verification (`sleuth`)
Classify every factual finding under three strict grades:
- **`CONFIRMED`**: Direct match in an official government registry, SEC filing, or court/agency order (record exact registry ID, URL, filing date, and retrieval date).
- **`PROBABLE`**: Corroborated across two or more reputable public sources without an official charter/docket PDF yet retrieved.
- **`INFERRED`**: Analytical link (such as parent-subsidiary control or standard deal-desk escalation path) requiring `[VERIFY]` before citation in any outbound legal document.

Always check:
1. Exact punctuated legal name, entity form, formation jurisdiction, and active/void standing;
2. Foreign qualification status in the dispute or performance state (checking door-closing statute exposure under `references/regimes/us-entity-governance/statute_map.md`);
3. Registered agent for service of process vs contractual notice recipient;
4. Prior supervisory consent orders or pattern litigation involving the same statutory or contractual practice.
*(Pass `--sub sleuth=kenji-takahashi` when forensic financial statement, fee-schedule, or damages-cap reconciliation is required.)*

### Step 3: Matter Memory & Ledger Persistence (`librarian` + `okafor`)
1. When `--matter <slug>` is specified:
   - Update `matters/<slug>/memory/counterparty_profile.md` with confidence-graded findings;
   - Save retrieved official primary PDFs/records to `matters/<slug>/case_files/regulator/` or `case_files/third_party/` and register them via `node scripts/legal_evidence_ledger.js add-source matters/<slug>/evidence-ledger.json <file> --party <regulator|third_party>`.
2. Seat 4 (`okafor`) marks `INFERRED` items off-limits for direct assertion in outbound drafts unless downgraded to conditional discovery requests or verified via primary source.
