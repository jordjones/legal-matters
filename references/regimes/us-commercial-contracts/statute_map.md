# U.S. Commercial Contracts Regime Map (`us-commercial-contracts`)

- **Jurisdiction**: U.S. Multistate (UCC Article 2 as enacted by state + Restatement (Second) of Contracts + FAA `9 U.S.C. §§ 1–16`; verify governing-law state code per `profile/jurisdictions.yaml`)
- **Last Verified**: `2026-12-17` (`staleness_days: 180`)
- **Specialist Bench Pairing**: Seat `vasquez` or Bench `B2 nadia-al-mansoor` (`--sub vasquez=nadia-al-mansoor`)

---

## 1. Threshold Governing Regime: UCC Article 2 vs. Common Law

Before evaluating breach, modification, or remedies, classify the transaction:
- **UCC Article 2 (`UCC § 2-102`)**: Governs "transactions in goods" (movable tangible items identified at contract formation, `§ 2-105(1)`).
- **Common Law (Restatement (Second) of Contracts)**: Governs services, SaaS/cloud subscriptions, pure intellectual property licenses, consulting, real property leases, and employment.
- **Hybrid Contracts (Hardware + Software/Services)**: Most jurisdictions apply the **Predominant Purpose Test** (evaluating contract language, billing allocation, and primary business objective); a minority apply the **Gravamen of the Action Test**.

| Doctrinal Issue | UCC Article 2 (Goods) | Common Law (Services / SaaS / IP) |
|---|---|---|
| **Offer & Battle of Forms** | `UCC § 2-207`: Definite acceptance forms contract despite additional/different terms; between merchants, additional terms enter unless materially altering, expressly limited, or timely objected to; knockout rule for conflicting terms. | **Mirror-Image Rule** (`Restatement §§ 58–59`): Purported acceptance adding or altering terms acts as rejection and counteroffer; performance accepts last-shot terms. |
| **Contract Modification** | `UCC § 2-209(1)–(2)`: Needs no new consideration if made in good faith; signed-writing ("No Oral Modification") clauses are strictly enforceable (`§ 2-209(2)`), subject to narrow waiver/retraction (`§ 2-209(4)–(5)`). | **Pre-Existing Duty Rule** (`Restatement §§ 73, 89`): Requires new consideration unless fair/equitable due to unanticipated circumstances; NOM clauses often susceptible to oral waiver by conduct unless barred by statute (e.g., `N.Y. Gen. Oblig. Law § 15-301`). |
| **Performance Standard** | **Perfect Tender Rule** (`UCC § 2-601`): Buyer may reject goods failing in any respect, subject to seller's statutory right to cure before time expires or upon reasonable grounds (`§ 2-508`), installment-contract substantial impairment (`§ 2-612`), and good faith (`§ 1-304`). | **Substantial Performance / Material Breach** (`Restatement §§ 237, 241`): Non-breaching party may suspend/terminate only upon **material breach** (uncured); minor breach yields damages only, unless an **express condition precedent** (`Restatement §§ 224–226`) fails. |
| **Implied Warranties** | Merchantability (`§ 2-314`) and Fitness for Particular Purpose (`§ 2-315`) attach automatically unless **conspicuously** disclaimed (`§ 2-316(2)` mentioning "merchantability"). | No general implied warranty of merchantability; liability turns on express warranties, service-level covenants, and professional/workmanlike performance standards. |
| **Adequate Assurance** | `UCC § 2-609`: Written demand upon reasonable grounds for insecurity; failure to provide adequate assurance within reasonable time **not exceeding `30 days`** is a repudiation. | `Restatement § 251`: Recognizes demand for adequate assurance in most states (verify state adoption; some states restrict common-law scope), measured by reasonable time without fixed 30-day statutory cap. |
| **Remedy Cap Failure** | `UCC § 2-719(2)–(3)`: Where an exclusive repair/replace remedy **fails of its essential purpose**, buyer recovers general UCC remedies; consequential-damages exclusion is evaluated independently for unconscionability (split of state authority on independence). | **Enforceability of Liability Caps**: Broadly enforced between sophisticated B2B parties except for **fraud, willful misconduct, gross negligence**, or statutory public-policy bars. Liquidated damages may not operate as a penalty (`Restatement § 356`). |
| **Statute of Limitations** | `UCC § 2-725`: `4 years` from tender of delivery (regardless of knowledge of breach unless warranty explicitly extends to future performance); parties may reduce by agreement to not less than `1 year`. | State written-contract statutes of limitations vary widely (e.g., `3 years` DE `10 Del. C. § 8106`, `4 years` CA `Cal. Civ. Proc. Code § 337`, `6 years` NY `N.Y. C.P.L.R. § 213(2)`). Check `profile/jurisdictions.yaml`. |

---

## 2. Arbitration, Forum Selection & Notice Baseline

- **Federal Arbitration Act (`9 U.S.C. §§ 1–16`)**: Written arbitration clauses in interstate commerce are valid, irrevocable, and enforceable save upon general contract-defense grounds (`§ 2`).
  - **Delegation Clauses**: Clear and unmistakable incorporation of arbitral rules (e.g., AAA Commercial Rule R-7) delegates gateway arbitrability to the arbitrator.
  - **Provisional Relief Carve-Out**: Always verify an explicit court carve-out for temporary restraining orders or preliminary injunctions protecting Confidential Information and Intellectual Property pending arbitral constitution.
- **Notice & Cure Precision**: Courts strictly enforce **mandatory condition-precedent notice mechanics** (designated recipient, permitted delivery method, specificity of alleged default, and full cure window expiration) before a termination for cause is valid.

---

## 3. MSCD Single-Obligation Drafting Checklist (`agreement` Profile)

Enforced in `WF1`, `WF2`, and `lib/style-gate.js --type agreement` (`protocol/legal_writing_standard.md` Rules 7–10):

1. **Categories of Contract Language**:
   - Duty of a party: `"Vendor shall deliver..."` (test: replace `shall` with *"has a duty to"*). Never use `shall` for conditions, policies, or future facts.
   - Discretion / Permission: `"Customer may terminate..."` (reserve `"sole discretion"` only where cutting off implied-covenant reasonableness scrutiny is intentional).
   - Condition: `"If Vendor fails to cure within 30 days..."` (never `"In the event that..."`).
   - Policy / Objective fact: Present tense (`"This Agreement governs..."`, `"The Term expires on..."`).
2. **One Statement per Obligation**: State each obligation, cap, or survival rule in one canonical section; cross-reference by section number rather than re-stating in slightly altered words.
3. **Defined-Term Fidelity**: Capitalize every defined term consistently; never alternate between `"Services"`, `"deliverables"`, and `"work"` when referring to the same defined concept (`protocol/legal_writing_standard.md` §4).
4. **Zero Word-Numeral Doublets & Coupled Synonyms**: Write `30 days` (never `thirty (30) days`) and `$250,000` (never `Two Hundred Fifty Thousand Dollars ($250,000)`). Cut `null and void`, `terms and conditions`, `true and correct`, `right, title, and interest` where single plain terms suffice.
5. **Survival & Order-of-Precedence Parity**: Verify that survival lists match actual section numbers after redlining and that Principal riders or Statements of Work explicitly override conflicting boilerplate MSA terms where intended.
