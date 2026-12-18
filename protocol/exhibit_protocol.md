# Exhibit & Bundle Protocol (`protocol/exhibit_protocol.md`)

Every exhibit package assembled for a demand, regulatory filing, closing packet, pleading, or outside-counsel transfer binder (`WF2`, `WF5`, `WF7`) uses a deterministic **three-layer structure** so any decision-maker—executive, agency examiner, counterparty counsel, outside partner, or judge—can verify claims in seconds.

---

## 1. Three-Layer Exhibit Architecture

```text
EXHIBIT PACKAGE (matters/<matter>/output/<matter>_exhibits_<YYYY-MM-DD>.docx / .pdf)

  LAYER 1 — MASTER SUMMARY TABLE
    Exhibit | Title | Date | Producing Party | Proves / Significance | Bates Range
    ──────────────────────────────────────────────────────────────────────────────
    A       | ...   | ...  | Principal       | ...                   | EX-A-001..004
    B       | ...   | ...  | Counterparty    | ...                   | EX-B-001..002

  ═══════════════════════════════════════════════════════════════════════════════
  EXHIBIT A: [Exact Document Title]
  ═══════════════════════════════════════════════════════════════════════════════

  LAYER 2 — ANALYST SUMMARY
    - Concise factual summary stating what the document is, who produced it,
      and which element or contradiction in `evidence-ledger.json` it proves.
    - Structured Key-Findings table (dates, clause refs, amounts, discrepancies).
    - Audited by David Okafor (zero characterization adoptions or admissions).

  LAYER 3 — BATES-STAMPED RAW SOURCE
    - Unaltered original PDF/image pages framed cleanly with source provenance
      and sequential Bates stamp: `<MATTER>-EX-<LETTER>-<001>`.
```

---

## 2. Worked Commercial Example (Domain C — B2B Milestone Dispute)

```text
═══════════════════════════════════════════════════════════════════
EXHIBIT C
Executed Statement of Work #2 & Milestone Acceptance Criteria
═══════════════════════════════════════════════════════════════════

ANALYST SUMMARY

  Executed Statement of Work #2 (dated May 14, 2026, signed by both parties)
  governs Milestone 2 delivery and payment release. Section 4.1 defines four
  mandatory automated test gates required for Milestone 2 acceptance, and
  Section 9.2 bars oral modifications or informal waiver without a signed
  written Change Order.

  KEY CONTRACTUAL PROVISIONS

  | Section | Provision           | Verified Text / Threshold                    |
  |---------|---------------------|----------------------------------------------|
  | § 3.2   | Fixed Milestone Fee | Milestone 2 fee payable only upon sign-off   |
  | § 4.1   | Acceptance Gates    | Zero Sev-1 defects across 4 integration runs |
  | § 9.2   | No Oral Waiver      | Modifications valid only via signed CO       |

  KEY FINDING: Counterparty's August 19 invoice relies on an informal Slack
  acknowledgment of UI mockups (Exhibit D), which does not satisfy § 4.1
  integration gates or § 9.2's signed Change Order requirement.

RAW SOURCE DOCUMENTS
  - Source: case_files/ours/SOW_2_Executed_2026-05-14.pdf
  - Bates Range: VENDOR-EX-C-001 through VENDOR-EX-C-006
```

---

## 3. Bilateral & Quality Invariants for Exhibits

1. **Zero Dangling References**: Every `Exhibit <X>` cited in a primary document must exist in the exhibit manifest (`manifest.json`), and every exhibit in the manifest must be cited at least once.
2. **Producing-Party Attribution**: Every exhibit records its `producing_party` (`principal`, `counterparty`, `third_party`, `regulator`, `court`) matching `evidence-ledger.json`.
3. **Raw Sources Are Immutable**: Never crop out adverse clauses, alter text, or annotate directly over raw source images. Contextual notes live strictly in Layer 2 (Analyst Summary).
4. **Manifest-Driven Cover & Headers**: `lib/build-exhibit-docx.js` and `lib/build-exhibit-pdf.js` read all titles, subtitles, party names, and exhibit ranges strictly from `manifest.json`—never hardcoded case names.
5. **Quarantine Stale Versions (`WF7_SCOPE`)**: Superseded drafts or unverified attachments are moved to `HELD_DO_NOT_SEND/` before bundle assembly so stale files never enter an outbound or counsel-handoff binder.
