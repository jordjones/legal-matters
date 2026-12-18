# CLAUDE.md — Claude Code Operational Quick-Reference

Read `AGENTS.md` and `protocol/control_invariants.md` for governing rules. Every slash command in `.claude/commands/*.md` is generated from `skills/` and `workflows/` via `npm run sync:surfaces`.

---

## 1. Slash Commands & Legacy Aliases

### Tier A — Atomic Operational Skills (0–1 Agent / Deterministic CLI)

| Command | Canonical Source | Purpose |
|---|---|---|
| `/onboard` | `skills/onboard/SKILL.md` | Seed gitignored `profile/` (Principal identity, company entities, standing contracts, voice samples, jurisdictions) |
| `/new-matter` | `skills/new-matter/SKILL.md` | Scaffold `matters/<slug>/` from 5 archetypes (`general-legal`, `dispute`, `contract`, `form-or-filing`, `compliance`) |
| `/ingest` | `skills/ingest/SKILL.md` | SHA-256 drop-in scan of `case_files/{ours,theirs}/`, text sidecar extraction, and `evidence-ledger.json` sync |
| `/matter-status` | `skills/matter-status/SKILL.md` | Single-matter posture/deadlines/proof-gaps or `--portfolio-health` cross-matter dashboard |
| `/sleuth` | `skills/sleuth/SKILL.md` | Seat 8 public-OSINT corporate registry, SEC/EDGAR, docket, signatory, and agency research |
| `/audit` (`/audit-concessions`) | `skills/audit/SKILL.md` | Standalone Okafor cold concession/waiver veto + `lib/style-gate.js` + side-by-side draft comparison |
| `/bench` | `skills/bench/SKILL.md` | View 9 Starters vs 4 Tactical Bench personas, dip telemetry, and `--sub <seat>=<bench>` validation |
| `/promote-memory` | `skills/promote-memory/SKILL.md` | PII-denylist check (`profile/denylist.json`) + promote lessons into `references/regimes/` and `memory/` |
| `/reasoning-overlay` | `skills/reasoning-overlay/SKILL.md` | Manual-only structured legal reasoning worksheet (falsifiers, base rates, elemental proofs) |

### Tier B — Bilateral Adversarial Legal Workflows (2–9+ Agents + Opposing Panel)

| Command (Legacy Aliases) | ID | Pipeline Summary |
|---|---|---|
| `/review-and-redline` (`/form-review`) | `WF1` | `WF1_TRIAGE -> WF1_TRAP -> WF1_REDLINE` (Fast contract/form/waiver trap audit + surgical rider/redline) |
| `/counsel-workup` (`/run-protocol`) | `WF2` | `WF2_FACTLOCK -> WF2_DRAFT -> WF2_ADV -> WF2_FINAL` (Standard demand, business letter, agency reply) |
| `/law-and-strategy` (`/strategize`, `/next-steps`) | `WF3` | `WF3_DISC -> WF3_VERIFY -> WF3_PATHS -> WF3_DEBATE -> WF3_MEMO` (Pertinent law build + blind Thornton path debate; supports `--mode compliance`) |
| `/adversarial-moot` (`/defense-sim`) | `WF4` | `WF4_R1 -> WF4_R2 -> WF4_R3 -> WF4_SYNTH` (3-archetype blind opposing attack -> firm rebuttal -> sur-reply -> survival matrix) |
| `/arena-filing` (`/draft-filing`) | `WF5` | `WF5_LOCK -> WF5_ARENA -> WF5_DEBATE -> WF5_SUBTRACT -> WF5_VETO -> WF5_RENDER` (3-seat Blind Arena + `AB/BA` judge + multi-round debate) |
| `/response-and-recalibration` (`/recalibrate`) | `WF6` | `WF6_DIFF -> WF6_CALIBRATE -> WF6_GATE -> WF6_DECIDE` (Counterparty reply/silence autopsy + prediction scoring + cure/release gate) |
| `/submission-and-handoff` (`/submission-package`, `/counsel-handoff`) | `WF7` | `WF7_SCOPE -> WF7_REPLOCK -> WF7_BUILD -> WF7_PARITY -> WF7_GATE -> WF7_BUNDLE` (Multi-doc `RepLock` bundle or 2-packet outside-counsel handoff) |

---

## 2. Active Roster & Tactical Substitution Bench (`--sub <seat>=<bench>`)

- **Core Workhorses (`agents/core/`):**
  1. `vasquez` — Elena Vasquez (`legal_validity`)
  2. `chen` — Marcus Chen (`persuasion`; auto-disabled on neutral forms/KYB packets)
  3. `principal-voice` — Principal Voice (`voice_authenticity`, calibrated from `profile/voice/`)
  4. `okafor` — David Okafor (`concession_veto` — **UN-SUBBABLE ABSOLUTE VETO**)
  5. `torres` — Rachel Torres (`action_sequencing` & Phase `9C` debate moderator)
  6. `reeves` — Sam Reeves (`style_authenticity` + `lib/style-gate.js`)
  7. `thornton` — James Thornton (`adversarial_challenge` red-team lead)
  8. `sleuth` — The Sleuth (`public_osint`, non-drafting)
  9. `librarian` — Maya Lin (`record_integrity` — **UN-SUBBABLE ARCHIVIST & LIBRARIAN**)
- **Tactical Bench (`agents/bench/`):**
  - `claire-donovan` (`B1`, eligible: `chen`, `principal-voice`, `reeves` + `WF5` Arena Challenger)
  - `nadia-al-mansoor` (`B2`, eligible: `vasquez`, `chen` + `WF5` Arena Challenger)
  - `kenji-takahashi` (`B3`, eligible: `sleuth`, `torres` — quantitative damages & penalty math)
  - `arthur-vance` (`B4`, eligible: `thornton`, `vasquez` + `WF5` Arena Challenger)
- **Repo-Local Opposing Panel (`agents/opposing-panel/`):**
  `procedural-gatekeeper`, `merits-skeptic`, `institutional-pragmatist`.

---

## 3. Document Rendering & Quality Gates

All outbound documents must pass `lib/style-gate.js` and `lib/inspect.js` (`PASS` verdict) before delivery to `matters/<slug>/output/`:

```bash
node lib/style-gate.js <draft.md> --type <doc-type>
node lib/generate.js <draft.md> --type <doc-type> --output <CANDIDATE.docx>
node lib/generate-court-pleading.js <pleading.md> <CANDIDATE.docx>
node lib/inspect.js <CANDIDATE.docx> --source <draft.md> --type <doc-type>
node lib/build-exhibit-pdf.js --manifest <manifest.json>
```

**5 DOCX Style Profiles (`lib/docx-theme.js`):**
- `default` (Navy `#1B3A5C` + Book Antiqua): `business-letter`, `legal-notice`, `attorney-demand`, `agency-response`, `regulatory-complaint`
- `memo` (Compact analytical spacing): `legal-memo`, `form-review`, `strategy-brief`, `counsel-handoff`
- `agreement` (Black Times New Roman, justified): `agreement`, `contract`, `release`, `resolution`
- `pleading` (12pt double-spaced black serif + caption box): `court-pleading`, `court-complaint`, `motion`
- `exhibit` (3-layer Bates index & dividers): `exhibit-index`
