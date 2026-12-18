# AGENTS.md — Legal Matters Engine (`legal-matters` v2.1)

Cross-runtime operational contract for Claude Code, Codex, Antigravity, Hermes, and Paseo. Read this file before modifying repository assets or executing any matter workflow.

---

## 1. Non-Negotiable Safety & Privacy Posture

1. **Prepare-and-Hold (`INV-HOLD`):** Agents draft, redline, audit, verify, and package `CANDIDATE` deliverables inside `matters/<slug>/output/`. Agents **never** transmit emails, submit web portals, file court/agency documents, contact counterparties or outside counsel, or mutate external systems. The human Principal reviews and transmits every external artifact manually.
2. **Privacy Firewall (`INV-PRIVACY`):**
   - `profile/*` (except `profile/README.md` and `profile/_template/**`) and `matters/*` (except `matters/_template/**`) are strictly gitignored.
   - Raw party names, entity identifiers, account numbers, and matter-specific admissions live **only** inside `profile/` and `matters/<slug>/`.
   - Shared repository memory (`memory/*.md`) and shared law-library packs (`references/regimes/**`) accept **only** PII-scrubbed promotions validated against `profile/denylist.json` via `scripts/promote-memory.js`.
3. **Cold-Read Context Isolation (`INV-SEES`):** Cold-read review stages (`okafor` veto, `reeves` cadence audit, `thornton` red-team, and the 3-seat `opposing-panel`) receive **only** the context keys declared in the stage's `sees` array in `workflows/<wf>/manifest.yaml` (enforced by `lib/workflow-runner.js`). Never leak drafting rationales, persuasion hooks, or partner scores into cold-read prompts.
4. **Seat-Bound Authority (`INV-AUTHORITY`):**
   - **Seat 4 (`okafor`, David Okafor)** holds an **un-subbable absolute veto** over concessions, form waivers, privilege leaks, and adverse admissions across every workflow.
   - **Seat 9 (`librarian`, Maya Lin)** holds an **un-subbable record-integrity anchor** over `evidence-ledger.json`, bilateral proof matrices, authority freshness, and multi-document representation locks (`RepLock`).
   - Bench substitutes (`agents/bench/B1..B4`) swap into eligible seats via `--sub <seat>=<bench>`, validated by `lib/roster-validator.js`.

---

## 2. Canonical Read Order

Before running a skill or bilateral workflow:

1. `protocol/control_invariants.md` — Authority hierarchy, `sees` isolation, `9A/9B/9C` debate protocol, loop caps, and receipt closeout schema.
2. `profile/principal.md` + bound `profile/entities/<entity>.md` + `profile/voice/voice_profile.md` (if seeded; otherwise emit `[PROFILE GAP: <field>]` rather than guessing).
3. If operating inside a matter (`matters/<slug>/`):
   - `matters/<slug>/matter_state.md`
   - `matters/<slug>/evidence-ledger.json`
   - `matters/<slug>/memory/{fact_ledger_summary.md, debate_log.md, counterparty_profile.md, agent_notes.md}`
4. Applicable law-library regime packs in `references/regimes/<slug>/` and `references/REGISTRY.json`.
5. The canonical skill (`skills/<skill>/SKILL.md`) or bilateral workflow (`workflows/<wf>/{manifest.yaml, WORKFLOW.md}`).

---

## 3. Two-Layer Executable Architecture (Zero Surface Drift)

Capabilities are split cleanly into two canonical layers:

- **Tier A — Atomic Operational Skills (`skills/<name>/SKILL.md`, 9 canonical files):**
  `onboard`, `new-matter`, `ingest`, `matter-status`, `sleuth`, `audit`, `bench`, `promote-memory`, and manual-only `reasoning-overlay`.
- **Tier B — Bilateral Adversarial Legal Workflows (`workflows/<name>/{WORKFLOW.md, manifest.yaml}`, 7 canonical workflows):**
  - `WF1` `review-and-redline` — Fast bilateral trap audit & surgical redline for contracts, waivers, NDAs, and forms.
  - `WF2` `counsel-workup` — Standard outbound demand, business letter, agency response, or counter-proposal.
  - `WF3` `law-and-strategy` — Verified pertinent law-library builder + strategic path scoring & blind Thornton debate (`--mode compliance` for preventive entity audits).
  - `WF4` `adversarial-moot` — 3-archetype blind opposing-counsel attack -> firm claim-by-claim rebuttal -> sur-reply & survival matrix.
  - `WF5` `arena-filing` — High-stakes 3-seat Blind Drafting Arena + order-swapped `AB/BA` judging + multi-round debate + 4-purpose subtraction + DOCX/PDF render.
  - `WF6` `response-and-recalibration` — Post-transmission counterparty reply/silence autopsy, empirical scoring of `adversarial_predictions.json`, and Okafor cure/settlement release gate.
  - `WF7` `submission-and-handoff` — Multi-document `RepLock` package builder (KYB, regulatory filings, deal closings) + two-packet Pre/Post-Conflict outside-counsel transfer firewall (`--mode counsel-handoff`).

**Never edit generated shims by hand.** Run `npm run sync:surfaces` to regenerate `skills/<wf>/SKILL.md` and `.claude/commands/*.md`, and `npm run sync:check` to verify parity.

---

## 4. Core CLI Commands

```bash
npm run doctor          # Environment, SQLite, DOCX/PDF, and seeding check
npm run ingest          # SHA-256 drop-in file intake & sidecar extraction
npm run ledger          # Bilateral evidence ledger init/validate/render-matrix/export
npm run memory:promote  # PII-scrubbed promotion queue (stage/list/approve/reject)
npm run sync:surfaces   # Regenerate cross-runtime workflow skills & Claude commands
npm run lint:repo       # Full roster, WF*_* anchor, regime, and zero-leak audit
npm test                # Execute all 5 deterministic node --test suites
```
