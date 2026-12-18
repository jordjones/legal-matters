# Pertinent Law & Regime Library (`references/`)

`references/` houses the shared, PII-scrubbed legal regime library, primary-source manifests, and public counterparty profiles. It operates alongside per-matter authority files so agents cite verified, up-to-date primary law tailored to **where you live, what your company does, and your active matters**.

> **Interactive Visual Atlas:** Open [`memory/memory-architecture.html`](../memory/memory-architecture.html) in any browser for the complete Dual-Memory, Growing Law Library & Persistent Lawyer Memory visual atlas.

![The Growing Pertinent Legal Library Pipeline](../memory/diagrams/growing_law_library_pipeline.svg)

---

## 1. Two-Tier Pertinent Law Architecture

| Tier | Location | Privacy Class | Contents & Role |
|---|---|---|---|
| **Tier A: Shared Regime & Counterparty Library** | `references/regimes/<slug>/` & `references/counterparties/` | Shared, version-controlled, PII-free (`INV-PRIVACY`) | Reusable statutory element maps (`statute_map.md`), clause risk matrices, compliance calendars, primary-source checksum manifests (`sources_manifest.json`), and verified authority records (`verified_records.json`), indexed in `references/REGISTRY.json`. |
| **Tier B: Per-Matter Authorities** | `matters/<matter>/references/authorities_brief.md` & `matters/<matter>/evidence-ledger.json` (`authorities[]`) | Local-private, gitignored | Fact-bound judicial opinions, local court rules, agency orders, and adverse-authority analysis tied to a specific live dispute, transaction, or filing. |

Cold-read and opposing-panel seats (`INV-SEES`, `protocol/control_invariants.md` §4) may cite as binding law **only** authorities verified in Tier A (`references/regimes/`) or Tier B (`evidence-ledger.json` with `treatment_state: verified`). Anything outside the verified corpus must be flagged `[UNCONFIRMED — OUTSIDE CORPUS]` or `[VERIFY]`.

---

## 2. Three Paths to Ingest Law Pertinent to You

### Path A: Drop Primary PDFs, Local Codes, or Agency Forms + `/ingest --regime <slug>`
When you have official statutory texts, municipal ordinances, local court rules, agency examination manuals, or mandatory regulatory forms pertinent to your residence or business:
1. Create or select `references/regimes/<slug>/sources/` and drop the primary PDF, HTML, or Markdown files inside.
2. Run `/ingest --regime <slug>` (`node scripts/ingest.js --regime <slug>`).
3. Seat 9 (`librarian`, `agents/core/9_maya_lin.md`) records SHA-256 digests in `sources_manifest.json`, extracts pin-cited statutory elements and deadlines into `statute_map.md` and `verified_records.json`, and updates `references/REGISTRY.json`.

### Path B: Jurisdiction-Driven Regime Synthesis via `WF3` (`/law-and-strategy --regime <slug>`)
When entering a new state, launching a regulated product line, or auditing obligations declared in `profile/jurisdictions.yaml`:
1. Ensure `profile/jurisdictions.yaml` lists your residence, entity formation domiciles, foreign qualification states, and industry overlays.
2. Run `/law-and-strategy --regime <slug>` (`workflows/law-and-strategy/WORKFLOW.md`).
3. Seat 8 (`sleuth`) and Seat 1 (`vasquez`) locate controlling primary statutes, codified regulations, and supervisory portals (`WF3_DISC`); Seat 9 (`librarian`) verifies pin-citations and effective dates against official government sources (`WF3_VERIFY`); and verified authorities compile into `references/regimes/<slug>/` and `references/REGISTRY.json`.

### Path C: Matter-to-Library Scrubbed Promotion via `/promote-memory`
When work on a live matter verifies a reusable statutory test, safe harbor, or controlling precedent in `matters/<matter>/evidence-ledger.json`:
1. Workflow closeout (`INV-RECEIPT`) stages a PII-scrubbed candidate entry in `matters/<matter>/memory/review_queue.md`.
2. Run `/promote-memory` (`node scripts/promote-memory.js stage --summary "..." --target law-library --regime <slug>`). The script scans the candidate against `profile/denylist.json` and PII patterns, writing clean proposals to `memory/proposed-promotions.md`.
3. Upon Principal approval (`node scripts/promote-memory.js approve <PROMO-ID>`), the verified authority lands in `references/regimes/<slug>/statute_map.md` (and may be added to `verified_records.json`).

---

## 3. Primary-Source Verification Rules (Tiers 1, 2, and 3)

Every authority ingested into `references/` or `evidence-ledger.json` is classified by primary-source pedigree:

- **Tier 1 (Controlling Primary Law — Eligible for `treatment_state: verified`)**: Enacted statutes (`U.S.C.`, official state statutory codes), codified regulations (`eCFR`, state administrative codes), published judicial opinions from official reporters or verified court dockets with exact pin-cites, and enacted court or municipal rules.
- **Tier 2 (Official Administrative & Supervisory Guidance — Eligible for `treatment_state: verified` with scope label)**: Formal agency interpretive rules, published supervisory/examination manuals, advisory opinions, consent orders, and official form instructions retrieved from `.gov` or official regulator domains. Always label Tier 2 sources as administrative guidance rather than statutory mandate where non-binding.
- **Tier 3 (Secondary Commentary & Unverified Leads — Must remain `[VERIFY]`)**: Treatises, law-firm client alerts, news summaries, or model-recalled citations whose primary text has not yet been inspected. Tier 3 leads guide research in `WF3_DISC` but are **never** cited as binding law in outbound deliverables (`protocol/quality_standards.md` Rule 5).

---

## 4. The 180-Day `REGISTRY.json` Staleness Watch

Statutes, fee schedules, agency portals, and court rules change. Every regime entry in `references/REGISTRY.json` carries:
- `last_verified`: ISO date (`YYYY-MM-DD`) when Seat 9 (`librarian`) last confirmed primary statutory/regulatory currency; and
- `staleness_days`: Default `180` days.

`node scripts/doctor.js`, `/matter-status --portfolio-health`, `WF3_VERIFY`, and `WF5_LOCK` evaluate `(today - last_verified) > staleness_days`. Any regime past 180 days emits `[STALE AUTHORITY — RE-VERIFY]` and blocks unverified reliance until refreshed via Path A or Path B.
