# Commercial Contract Clause Risk & Redline Matrix (`us-commercial-contracts`)

- **Purpose**: Bilateral triage and redline rubric for `WF1` (`/review-and-redline`) and `WF2` (`/counsel-workup`), aligned with `profile/principal.md` redlines and Seat 4 David Okafor's absolute veto (`protocol/quality_standards.md` Rule 1).
- **Last Verified**: `2026-12-17`

---

## 1. Eight High-Severity Contractual Trap Surfaces

| Clause Surface | Counterparty Trap Pattern | Severity | Principal Redline Standard |
|---|---|---|---|
| **1. Unilateral / Uncapped Breach Indemnity** | `"Party A shall indemnify, defend, and hold harmless Party B from any and all claims, losses, or liabilities arising out of Party A's breach of this Agreement."` Converts first-party contract breach into uncapped fee-shifting and bypasses the liability cap. | `CRITICAL` (Okafor Veto) | Limit indemnification strictly to **third-party claims** for: (a) IP infringement, (b) bodily injury, death, or tangible property damage, and (c) fraud or willful misconduct. Require prompt written notice, sole defense control by indemnitor, and **prior written consent for any settlement** admitting fault or imposing non-monetary obligations. |
| **2. Asymmetric Liability Cap & Hollow Carve-Outs** | Cap set to trailing `1–3 months` fees while carving out `"all indemnification, confidentiality, and data obligations"` uncapped on one side only. | `HIGH` | Set general cap at `12 months` fees paid or payable (or fixed dollar floor prior to full run-rate). Apply **mutual** consequential/indirect-damages waiver. Restrict uncapped liability to fraud, willful misconduct, and payment of undisputed fees; place confidentiality/data/IP indemnity inside a defined **mutual `2x–3x` Super-Cap**. |
| **3. Silent Background IP & Derivative Sweep** | `"All deliverables, tools, methodologies, improvements, and know-how used or developed during the engagement are works made for hire assigned exclusively to Counterparty"` + broad AI-training or irrevocable global feedback license. | `CRITICAL` (Okafor Veto) | Carve out **Background IP** (pre-existing code, templates, frameworks, generic know-how, and independently developed improvements). Grant only a narrow, non-exclusive license to Background IP strictly as embedded in Deliverables. Prohibit training third-party models on Principal Confidential Information or proprietary data. |
| **4. Deemed Acceptance & Short Waiver Clocks** | `"Deliverables are deemed irrevocably accepted 3 business days after delivery unless rejected; payment of invoice waives all defects."` | `HIGH` | Require minimum `10 to 15 business days` written acceptance testing against objective SOW criteria; specify that rejection notice triggers a defined cure cycle or full refund/termination option; clarify that invoice payment or partial acceptance **never waives latent defects or express warranties**. |
| **5. Evergreen Auto-Renewal & Uncapped Uplift** | Automatic multi-year renewal unless cancelled `90–120 days` prior, paired with unilateral `"then-current list price"` increases. | `MEDIUM` / `HIGH` | Prefer opt-in renewal or require vendor written reminder `60 days` before a `30-day` opt-out deadline; cap annual renewal price increases at the lesser of `3%–5%` or CPI-U. |
| **6. Asymmetric Termination & Stranded Data** | Counterparty may suspend or terminate immediately for any breach or convenience; Principal has no convenience exit, no prepaid refund, and no data-extraction window. | `HIGH` | Require `30-day` written notice and cure period before termination for cause (and `10 business days` written cure before service suspension for non-payment of **undisputed** amounts). Mandate pro-rata refund of prepaid unearned fees upon Principal termination for cause or Counterparty convenience exit, plus `30–60 days` structured data export. |
| **7. Hidden Release / Accord & Satisfaction** | Routine SOW change order, credit memo, or renewal amendment adds: `"Each party releases all prior claims arising under the Agreement through the Effective Date."` | `CRITICAL` (Okafor Veto) | Strike general release and retroactive waiver language completely; limit release (if a negotiated settlement) strictly to the enumerated disputed invoice or milestone upon cleared receipt of settlement funds. |
| **8. Hostile Venue, One-Way Fee Shift & Jury/Injunction Traps** | Exclusive distant venue, one-way `"Customer pays Vendor collection and legal fees"`, and mandatory arbitration with no equitable carve-out. | `MEDIUM` / `HIGH` | Align governing law and venue with `profile/jurisdictions.yaml` (or neutral Delaware/New York forum); make prevailing-party attorney's fees **strictly bilateral** (or each party bears own fees); preserve court access for provisional injunctive relief protecting IP and confidentiality. |

---

## 2. Notice & Cure Verification Checklist (`WF1_TRIAGE` / `WF2_FACTLOCK`)

Before clearing any outbound contract or notice of breach/termination:
1. **Exact Notice Address & Method**: Confirm whether email alone suffices or whether overnight courier / certified mail to a specific General Counsel street address is a mandatory condition precedent.
2. **Deemed-Receipt Rule**: Check when the cure clock begins (upon dispatch, courier delivery confirmation, or next business day).
3. **Disputed-Invoice Safe Harbor**: Ensure the Principal may withhold **good-faith disputed amounts** in writing without triggering late-interest penalties, service suspension, or cross-default while paying undisputed portions timely.
4. **Entity & Signatory Parity**: Confirm exact entity legal name, state of formation, and authorized officer title match `profile/entities/<slug>.md` (`Zero Representation Drift`).
