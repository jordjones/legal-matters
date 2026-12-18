---
schema_version: "2.1"
kind: atomic_skill
id: SK_AUD
name: audit
description: "Run deterministic style/AI-tell checks, Seat 4 Okafor concession/waiver/trap veto audits, ledger pin-cite verification, and draft-to-draft regression diffs on any legal document."
requires_matter: false
roster_seats: [okafor, reeves, vasquez, librarian]
cli_tools: [lib/style-gate.js, scripts/legal_evidence_ledger.js, lib/inspect.js]
aliases: [audit-concessions, audit-ai, compare-drafts]
---

# `/audit` — Concession Veto, Style/AI Gate & Draft Regression Audit (`SK_AUD`)

Unified quality and safety gate enforcing `protocol/quality_standards.md` and `protocol/legal_writing_standard.md` on any draft, inbound contract, form response, or redline turn. Exposes four entry points (`audit`, `audit-concessions`, `audit-ai`, `compare-drafts`).

---

## Invocation

```text
/audit <target.md> [--type <doc-type>] [--matter <matter-slug>]
/audit-concessions <target.md> [--matter <matter-slug>]
/audit-ai <target.md> [--type <doc-type>]
/compare-drafts <baseline.md> <revised.md> [--matter <matter-slug>]
```

---

## Execution Tracks

### Track 1: Concession, Waiver & Trap Veto (`/audit-concessions`, Seat 4 `okafor`)
Seat 4 (`okafor`, `agents/core/4_david_okafor.md` — un-subbable `concession_veto`) runs a cold-read line-by-line scan applying **The Clip Test** (*if opposing counsel, deal counsel, or an examiner clips this sentence against the Principal, does it hurt us?*):
1. **Litigation & Dispute Admissions**: Flags direct concessions, adoption of counterparty framing, scope surrenders (`"our only issue is"`), flattery of opposing processes, or temporal omissions stripping protective context.
2. **Form & Regulatory Over-Disclosure**: Flags volunteered unasked disclosures, waiver of statutory safe harbors/exemptions, or Representation Drift against `profile/entities/*.md`, `profile/standing_docs/`, and `matters/<slug>/final_production/`.
3. **Contractual & Privilege Traps**: Flags uncapped unilateral breach indemnities, silent Background IP sweeps, hidden general releases/accord-and-satisfaction clauses, or privilege commingling.
- **Verdict Rule**: Any unresolved `CRITICAL` or `HIGH` Okafor finding returns `BLOCKED` (no appeal).

### Track 2: Deterministic Writing, Word-Budget & AI-Cadence Gate (`/audit-ai`, `lib/style-gate.js` + Seat 6 `reeves`)
1. Run the deterministic style checker:
   ```bash
   node lib/style-gate.js <target.md> --type <doc-type>
   ```
   Hard-fails on banned AI vocabulary (`delve`, `tapestry`, `multifaceted`, `crucially`, `notably`, `a testament to`), meta-narration, em dashes or en dashes in prose, transition-word paragraph openers (`Furthermore`, `Moreover`, `Additionally`, `However`, etc.), word-numeral doublets (`thirty (30)`), coupled legal doublets, or word counts exceeding the `--type` hard ceiling (`protocol/legal_writing_standard.md` §1).
2. Seat 6 (`reeves`, `agents/core/6_sam_reeves.md`) audits sentence-rhythm monotony and four-purpose bloat (`vasquez`), respecting Counsel Register defined-term lock on contracts, pleadings, and `WF7` packets (`protocol/legal_writing_standard.md` §4).
3. If a rendered `.docx` deliverable accompanies `<target.md>`, execute `node lib/inspect.js <target.docx>` to verify typography and `lib/docx-theme.js` compliance.

### Track 3: Evidence & Pin-Cite Audit (`librarian` + `vasquez`)
When `--matter <slug>` is provided, run `node scripts/legal_evidence_ledger.js validate matters/<slug>/evidence-ledger.json --verify-artifacts` and verify every factual assertion traces to a verified `SRC`/`FAC` ID (or `profile/standing_docs/`) and every binding legal citation carries a verified pin-cite (`treatment_state: verified`), marking unconfirmed leads `[VERIFY]`.

### Track 4: Bilateral Draft-to-Draft Diff (`/compare-drafts <baseline.md> <revised.md>`)
Compares two Principal drafts or an outbound draft against a counterparty redline turn:
- Lists every added, modified, or deleted obligation, cap, carve-out, defined term, survival cross-reference, and factual representation;
- Classifies each delta by risk (`CRITICAL`, `HIGH`, `MEDIUM`, `LOW`) under Okafor's veto rubric and outputs exact counter-redline replacement text.
