# U.S. Entity Governance & Corporate Hygiene Map (`us-entity-governance`)

- **Jurisdiction**: Delaware baseline (DGCL `8 Del. C.` & DLLCA `6 Del. C.`) plus RULLCA/MBCA multistate foreign-qualification principles (cross-check formation & operating states in `profile/jurisdictions.yaml` and `profile/entities/*.md`)
- **Last Verified**: `2026-12-17` (`staleness_days: 180`)
- **Specialist Bench Pairing**: Seat `vasquez` or Bench `B3 arthur-vance` (`--sub vasquez=arthur-vance`) for regulatory/governance audits; `B2 nadia-al-mansoor` for intercompany instruments.

---

## 1. Good Standing, Registered Agent & Foreign Qualification

- **Domestic Good Standing & Registered Agent (`8 Del. C. §§ 131–136`; `6 Del. C. § 18-104`)**:
  - Every corporation and LLC must continuously maintain a registered office and registered agent in its formation state and timely pay annual franchise taxes / file annual reports.
  - Administrative forfeiture, void status, or cancellation strips good-standing certificates required for financing, M&A closings, and court standing until statutory revival/restoration (`8 Del. C. § 312`; `6 Del. C. § 18-1107(i)`).
- **Foreign Qualification & Door-Closing Statutes (`8 Del. C. §§ 371, 383`; `6 Del. C. §§ 18-902, 18-907`; `MBCA §§ 15.01–15.02`)**:
  - Doing intrastate business (maintaining an office, resident employees, warehouse/inventory, or ongoing local operations beyond interstate commerce safe harbors) requires registering as a **foreign entity** in that state.
  - **Litigation Trap ("Door-Closing Rule")**: An unqualified foreign entity doing business in a state **may not maintain any action, suit, or proceeding** in that state's courts until it registers and pays back fees/penalties (contracts remain valid and the entity may still *defend* suits, `6 Del. C. § 18-907(a)–(b)`). Check before filing suit in `WF3` or `WF5`!

---

## 2. Fiduciary Duties, Safe Harbors & LLC Contractual Ordering

| Governance Dimension | Delaware Corporation (`8 Del. C.` DGCL) | Delaware LLC (`6 Del. C.` DLLCA) |
|---|---|---|
| **Default Management** | Board of Directors (`8 Del. C. § 141(a)`); officers hold authority per bylaws/resolutions (`§ 142`). | Member-managed by default unless Operating Agreement designates Managers (`6 Del. C. § 18-402`). |
| **Fiduciary Duties** | **Duty of Care** (gross-negligence standard under Business Judgment Rule) and **Duty of Loyalty** (good faith, oversight, no self-dealing). | Default traditional fiduciary duties apply to managers/managing members (`6 Del. C. § 18-1104`) **unless** restricted or eliminated in the LLC Agreement. |
| **Exculpation & Elimination** | `8 Del. C. § 102(b)(7)`: Charter may exculpate directors (and specified senior officers on direct claims, subject to statutory carve-outs) for monetary damages for **duty of care** breaches, **never** duty of loyalty, bad faith, or improper personal benefit. | `6 Del. C. § 18-1101(c), (e)`: LLC Agreement may expand, restrict, or **eliminate** fiduciary duties and liabilities, **except** it may never eliminate the **implied contractual covenant of good faith and fair dealing** or liability for bad-faith violation thereof. |
| **Interested / Related-Party Transactions** | `8 Del. C. § 144(a)`: Not voidable solely for conflict if: (1) material facts disclosed and approved in good faith by majority of disinterested directors, (2) disclosed and approved in good faith by disinterested stockholders, or (3) transaction is **entirely fair** to the corporation. | Governed by the LLC Agreement's conflict-resolution / special-committee procedures (`6 Del. C. § 18-107` allows members/managers to transact with the LLC subject to agreement terms). |

---

## 3. Written Consents, Resolutions & Record Hygiene

- **Board & Committee Written Consents (`8 Del. C. § 141(f)`)**: Must be **unanimous** among all members of the Board or committee (in writing or electronic transmission) unless action is taken at a duly noticed meeting with quorum.
- **Stockholder Written Consents (`8 Del. C. § 228`)**: Unless restricted by the Certificate of Incorporation, action may be taken without a meeting by signed consents of holders having at least the minimum votes required at a meeting; **prompt notice** (`§ 228(e)`) must be given to non-consenting stockholders.
- **LLC Member & Manager Written Consents (`6 Del. C. §§ 18-302(d), 18-404(d)`)**: Unless otherwise provided in the Operating Agreement, action may be approved by written/electronic consent of members or managers holding at least the minimum votes necessary to authorize the action.
- **Statutory Books & Records (`8 Del. C. § 220`; `6 Del. C. § 18-305`; `MBCA § 16.01`)**:
  - Maintain current charter/formation filings, executed bylaws/operating agreement + amendments, cap table / membership ledger, last 3 years of tax returns and financial statements, written consents/minutes, and material intercompany contracts in `profile/standing_docs/` (or entity minute book).

---

## 4. Corporate Veil & Intercompany Hygiene Checklist

To defeat alter-ego / veil-piercing challenges and maintain clean audit/diligence readiness:
1. **Strict Financial Separation**: Dedicated bank accounts and accounting ledgers per entity; zero payment of personal or sibling-entity expenses without documented reimbursement or intercompany accounting entries.
2. **Formal Execution Discipline**: Every contract and notice must name the exact entity (`profile/entities/<slug>.md`) and use a representative signature block (`By: [Name], its [Authorized Title]`), never signing in an individual's bare name.
3. **Documented Intercompany Relationships**: Memorialize holding-to-operating IP assignments/licenses, shared-services cost allocations, and intercompany loans (written promissory note, stated interest/maturity) or capital contributions via contemporaneous written consents.
4. **Adequate Capitalization & Insurance**: Maintain active liability/E&O coverage matched to contractual commitments (`profile/entities/<slug>.md` §3).
