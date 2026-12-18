# Entity Governance & Standing Compliance Calendar (`us-entity-governance`)

- **Purpose**: Reusable governance calendar for `WF3 --mode compliance`, `/matter-status --portfolio-health`, and `templates/matter-archetypes/compliance.md`.
- **Last Verified**: `2026-12-17`

---

## 1. Recurring Statutory & Corporate Filing Schedule

> Populate entity-specific dates in `matters/<compliance-matter>/matter_state.md` after reading `profile/entities/*.md` and `profile/jurisdictions.yaml`. Verify exact current state fee schedules and deadlines before filing (`[VERIFY]` state-specific rule changes outside Delaware baseline).

| Cadence | Obligation | Delaware Baseline / Multistate Rule | Verification Artifact (`profile/standing_docs/`) |
|---|---|---|---|
| **Annual (by Mar 1)** | Delaware Corporation Annual Report & Franchise Tax | `8 Del. C. §§ 501–502`: Domestic DE corporations file online and pay franchise tax (Authorized Shares vs Assumed Par Value Capital calculation!) on or before **March 1**. | Filed report receipt & tax confirmation |
| **Annual (by Jun 1)** | Delaware LLC / LP Annual Tax | `6 Del. C. § 18-1107(b)–(c)`: Domestic and registered foreign DE LLCs pay flat annual tax on or before **June 1** (no annual report list of members required in DE). | Payment confirmation & updated good-standing check |
| **Annual / Biennial (State-Specific)** | Foreign Qualification / Statement of Information Filings | Anniversary month or fixed calendar window in each foreign-qualified state listed in `profile/jurisdictions.yaml` (e.g., CA Statement of Information, NY Biennial Statement). | Stamped state receipt per jurisdiction |
| **Annual** | Registered Agent & Registered Office Renewal | Confirm active agent billing, forwarding email/physical address accuracy, and zero returned service-of-process mail (`8 Del. C. § 132`; `6 Del. C. § 18-104`). | Current agent invoice / confirmation |
| **Annual** | Annual Stockholder / Board or LLC Governance Ratification | Corporations: Annual election of directors & ratification of material officer acts (`8 Del. C. §§ 211, 228`). LLCs: Annual omnibus ratification consent where useful for lender/auditor diligence. | Executed Written Consent in minute book |
| **Annual (30–60d pre-expiry)** | Commercial Insurance & Certificate Audit | Audit CGL, E&O/Tech E&O, Cyber, Workers' Comp, and D&O limits against active customer MSA covenants (`profile/entities/<slug>.md` §3). | Updated COI PDFs in `profile/standing_docs/` |
| **Quarterly / Event-Driven** | Intercompany & Cap-Table Ledger True-Up | Reconcile capital contributions, member distributions, intercompany service charges, and IP assignment schedules (`CIAA` / contractor IP assignments). | Updated cap table & executed intercompany schedules |
| **Event-Driven (Pre-Expansion / Pre-Suit)** | New-Jurisdiction Nexus & Door-Closing Audit | Triggered before hiring first W-2 employee, signing commercial lease, holding local inventory, or filing affirmative litigation in a new state (`6 Del. C. § 18-907` / state door-closing statutes). | Foreign qualification certificate or legal nexus memo |

---

## 2. Pre-Transaction & Pre-Filing Governance Audit Checklist (`WF7_REPLOCK`)

Run before signing financing documents, M&A/commercial representations ("duly organized, validly existing, and in good standing"), regulatory applications, or affirmative lawsuits:

1. **Good Standing Currency**: Is the certificate of good standing in `profile/standing_docs/` dated within the counterparty's or agency's freshness window (typically `30` to `90 days`), or flagged `[PROFILE GAP: fresh_good_standing_cert]`?
2. **Authority & Threshold Check**: Does the transaction value or subject matter exceed the sole-officer threshold in `profile/principal.md` / `profile/entities/<slug>.md`, requiring a unanimous Board consent (`8 Del. C. § 141(f)`) or Member/Manager written consent (`6 Del. C. § 18-404(d)`)?
3. **Chain of IP Title**: Has every founder, employee, and independent contractor who touched core assets signed a present-tense IP assignment (`"hereby assigns"`, not merely `"agrees to assign"`)?
4. **Exact Name & DBA Parity**: Do all invoices, insurance certificates, bank accounts, and contract headers use the exact punctuated legal name on the formation charter (or a validly active DBA/fictitious-business-name registration)?
