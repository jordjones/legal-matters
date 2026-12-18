# U.S. Consumer Finance Regime Map (`us-consumer-finance`)

- **Jurisdiction**: U.S. Federal (pair with state UDAP/credit statutes per `profile/jurisdictions.yaml`)
- **Last Verified**: `2026-12-17` (`staleness_days: 180`)
- **Primary Authorities**: FCRA (`15 U.S.C. § 1681` et seq.; `12 C.F.R. Part 1022`), TILA/FCBA (`15 U.S.C. §§ 1601, 1666–1666j`; `12 C.F.R. Part 1026`), EFTA (`15 U.S.C. § 1693` et seq.; `12 C.F.R. Part 1005`), FDCPA (`15 U.S.C. § 1692` et seq.; `12 C.F.R. Part 1006`), CFPA UDAAP (`12 U.S.C. §§ 5531, 5536`).

---

## 1. Fair Credit Reporting Act (FCRA) & Regulation V

### Critical Standing Split: `§ 1681s-2(a)` vs. `§ 1681s-2(b)`
- **Furnisher Duty of Accuracy (`15 U.S.C. § 1681s-2(a)`) & Direct Disputes (`12 C.F.R. § 1022.43`)**: Prohibits furnishing information known to be inaccurate and requires marking disputed accounts. **Enforceable exclusively by federal/state agencies (`§ 1681s-2(c)–(d)`)**; no private right of action lies under `§ 1681s-2(a)` alone.
- **Furnisher Reinvestigation Duty (`15 U.S.C. § 1681s-2(b)`)**: Private right of action attaches **only after**:
  1. Consumer disputes the tradeline directly with a Consumer Reporting Agency (CRA) under `15 U.S.C. § 1681i(a)(1)`;
  2. CRA transmits an automated or written notice of dispute (ACDV) to the furnisher within 5 business days (`§ 1681i(a)(2)`); and
  3. Furnisher fails to conduct a **reasonable investigation**, review all relevant information forwarded by the CRA, report results within the statutory window, or modify/delete/block inaccurate or unverifiable items (`§ 1681s-2(b)(1)(A)–(E)`).
- **CRA Duties (`15 U.S.C. §§ 1681e(b), 1681i`)**: Reasonable procedures to assure maximum possible accuracy (`§ 1681e(b)`) and reasonable reinvestigation upon consumer dispute (`§ 1681i(a)`).
- **Deadlines, Remedies & Limitations**:
  - **Reinvestigation Window**: `30 days` from CRA receipt of dispute (`45 days` if consumer submits additional relevant information during the 30-day period, `§ 1681i(a)(1)(B)`).
  - **Negligent Noncompliance (`§ 1681o`)**: Actual damages (credit denial, rate increase, documented out-of-pocket loss, cognizable emotional distress where corroborated) plus reasonable attorney's fees and costs.
  - **Willful Noncompliance (`§ 1681n`)**: Actual damages or statutory damages (`$100` to `$1,000` per violation), punitive damages, and attorney's fees/costs (includes reckless disregard of statutory duty).
  - **Statute of Limitations (`§ 1681p`)**: Earlier of `2 years` after discovery of the violation or `5 years` after the violation occurs.

---

## 2. Truth in Lending Act (TILA) / Fair Credit Billing Act (FCBA) & Regulation Z

- **Scope (`15 U.S.C. § 1666`; `12 C.F.R. § 1026.13`)**: Open-end consumer credit billing errors (unauthorized extensions, undelivered/unaccepted goods or services, computational errors, failure to reflect payments/credits, statements missing from borrower's address). Commercial/business-purpose credit cards are generally exempt (`15 U.S.C. § 1603(1)`) unless contractually incorporated.
- **Mandatory Trigger (`§ 1666(a)`; `12 C.F.R. § 1026.13(b)`)**: Written notice received at the creditor's **designated billing-inquiries address** within `60 days` after the creditor transmitted the first periodic statement reflecting the billing error.
- **Creditor Deadlines & Protections**:
  - **Written Acknowledgment**: Within `30 days` of receiving the billing-error notice (`§ 1666(a)(3)(A)`).
  - **Resolution Window**: Within `2 complete billing cycles` (and in no event later than `90 days`, `§ 1666(a)(3)(B)`).
  - **Pending-Dispute Credit Hold (`§ 1666a`; `12 C.F.R. § 1026.13(d)(1)–(2)`)**: Creditor may not attempt to collect the disputed amount or **report (or threaten to report) the disputed amount as delinquent** to any third party while resolution is pending (or during the subsequent 10-day post-explanation notice window if consumer continues to dispute in writing under `§ 1666a(b)`).
- **Remedies & Limitations**:
  - **Creditor Forfeiture (`§ 1666(e)`)**: Failure to comply forfeits right to collect the disputed amount and related finance charges up to `$50`.
  - **Civil Liability (`15 U.S.C. § 1640`)**: Actual damages, statutory damages (twice finance charge, `$500` to `$5,000` floor/cap for open-end plans not secured by real property under `§ 1640(a)(2)(A)(i)`), costs, and attorney's fees. **SOL**: `1 year` from occurrence (`§ 1640(e)`).

---

## 3. Electronic Fund Transfer Act (EFTA) & Regulation E

- **Scope (`15 U.S.C. § 1693a`; `12 C.F.R. § 1005.3`)**: Consumer debit, ACH, P2P, ATM, and electronic transfers involving a consumer asset account (excludes wire transfers governed by UCC Article 4A unless remittance rules apply under Subpart B).
- **Consumer Liability Tiers for Unauthorized EFTs (`15 U.S.C. § 1693g`; `12 C.F.R. § 1005.6`)**:
  - Access device lost/stolen: capped at `$50` if reported within `2 business days` of learning of loss/theft (`$500` cap thereafter).
  - Unauthorized transfer appearing on periodic statement (no lost device, or post-statement transfers): `$0` liability for unauthorized transfers occurring within `60 days` of statement transmittal; unlimited liability **only** for subsequent transfers occurring after the 60-day window that timely notice would have prevented (`12 C.F.R. § 1005.6(b)(3)`). Burden of proof rests strictly on the financial institution (`15 U.S.C. § 1693g(b)`).
- **Error Resolution Clocks (`15 U.S.C. § 1693f`; `12 C.F.R. § 1005.11`)**:
  - Oral or written notice within `60 days` of statement transmittal (institution may require written confirmation within 10 business days to qualify for provisional credit).
  - Investigate within `10 business days` (`20 business days` for new accounts) OR provisionally recredit within 10 business days and complete investigation within `45 days` (`90 days` for POS, foreign, or new-account transfers, `12 C.F.R. § 1005.11(c)`).
  - Report results within `3 business days` of completing investigation; deliver copies of relied-upon documents promptly upon consumer request (`§ 1693f(d)`).
- **Remedies (`15 U.S.C. §§ 1693f(e), 1693m`)**: Actual damages, statutory damages (`$100` to `$1,000`), **treble actual damages** under `§ 1693f(e)` for failure to provisionally recredit or knowingly concluding no error occurred without reasonable investigation, plus attorney's fees/costs. **SOL**: `1 year` (`§ 1693m(g)`).

---

## 4. Fair Debt Collection Practices Act (FDCPA) & Regulation F

- **Coverage Threshold (`15 U.S.C. § 1692a(6)`)**: Applies to **third-party debt collectors** (and creditors using a distinct name indicating third-party involvement, or buyers of defaulted debt depending on principal-purpose prong) collecting **consumer** debts. Original creditors collecting in their own name are generally exempt under federal FDCPA (check state debt-collection statutes in `profile/jurisdictions.yaml`, which frequently cover original creditors).
- **Core Protections**:
  - **Validation & Collection Pause (`§ 1692g(a)–(b)`; `12 C.F.R. § 1006.34`)**: Written dispute within `30 days` of validation notice requires collector to cease collection of the disputed portion until verification is mailed.
  - **Prohibited Conduct**: Harassment (`§ 1692d`), false or misleading representations including misstating amount/legal status or communicating credit data known to be disputed without noting the dispute (`§ 1692e(2), (8)`), unfair/unconscionable collection of unauthorized fees (`§ 1692f(1)`), and communications after written cease request or notice of attorney representation (`§ 1692c(a)(2), (c)`).
- **Remedies (`15 U.S.C. § 1692k`)**: Actual damages, up to `$1,000` individual statutory damages, costs, and attorney's fees; bona fide error affirmative defense (`§ 1692k(c)`). **SOL**: `1 year` (`§ 1692k(d)`).

---

## 5. Federal UDAAP & Supervisory Escalation Matrix

- **CFPA UDAAP (`12 U.S.C. §§ 5531, 5536`) & FTC Act (`15 U.S.C. § 45(a)`)**: Prohibits **Unfair** (substantial unavoidable injury not outweighed by countervailing benefits), **Deceptive** (material misrepresentation/omission misleading reasonable consumer), and **Abusive** (`§ 5531(d)`: materially interfering with consumer understanding or taking unreasonable advantage) practices.
- **Standing Guardrail**: Federal CFPA UDAAP and FTC Act § 5 carry **no private right of action**. Frame UDAAP arguments strictly for regulatory complaints, supervisory examinations, or state UDAP statutes that grant private causes of action.

| Regulator / Forum | Covered Institutions | Official Intake Channel |
|---|---|---|
| **CFPB** | Banks >$10B assets, CRAs, nonbank lenders, collectors, payment firms | `consumerfinance.gov/complaint` |
| **OCC (Customer Assistance Group)** | National banks (`N.A.`) and federal savings associations | `helpwithmybank.gov` |
| **Federal Reserve Consumer Help** | State-chartered Federal Reserve member banks & BHCs | `federalreserveconsumerhelp.gov` |
| **FDIC** | State-chartered nonmember insured banks | `ask.fdic.gov` |
| **NCUA** | Federally insured credit unions | `mycreditunion.gov` |
| **FTC & State Attorneys General** | Nonbank merchants, fintechs, state UDAP enforcement | `reportfraud.ftc.gov` + State AG portal per `profile/jurisdictions.yaml` |
