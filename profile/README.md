# Principal & Entity Seeding Guide (`profile/`)

`profile/` stores your durable identity, entity governance sheets, operating jurisdictions, calibrated writing voice, standing corporate documents, and privacy denylist. Seeding `profile/` once allows every Atomic Skill (`skills/`) and Bilateral Adversarial Legal Workflow (`workflows/WF1` through `workflows/WF7`) to verify standing representations, flag jurisdictional or contractual traps, and write in your authentic register without re-prompting on each run.

---

## 15-Minute 4-Step Drop-In Setup

### Step 1: Seed Principal Identity (`profile/principal.md`)
Copy `profile/_template/principal.md` to `profile/principal.md`. Record your legal capacity, execution authority, commercial risk posture, escalation thresholds, and non-negotiable contractual boundaries (such as uncapped indemnity bans, background IP protection, and acceptable dispute forums).

### Step 2: Seed Operating Entities & Standing Documents (`profile/entities/<slug>.md` & `profile/standing_docs/`)
1. For each corporation, LLC, partnership, or trust you represent or operate, copy `profile/_template/entities/_template.md` to `profile/entities/<entity-slug>.md`. Fill in exact legal name, formation jurisdiction, registry identifier, registered agent, foreign qualifications, and authorized signatories.
2. Drop authoritative baseline records into `profile/standing_docs/`:
   - Articles of incorporation or certificates of formation;
   - Bylaws, operating agreements, and active board or member resolutions;
   - Recent certificates of good standing and active license summaries;
   - Insurance certificates (commercial general liability, E&O, cyber, D&O);
   - Standard contract riders, NDA templates, and clean prior regulatory filings.

### Step 3: Calibrate Authentic Writing Voice (`profile/voice/samples/` -> `profile/voice/voice_profile.md`)
1. Drop 3 to 5 authentic writing samples authored by the Principal (negotiation emails, commercial notices, executive memos, or board updates) into `profile/voice/samples/`.
2. Copy `profile/_template/voice/voice_profile.md` to `profile/voice/voice_profile.md`.
3. Run `/onboard` (`skills/onboard/SKILL.md`). Seat 3 (`principal-voice`, `agents/core/3_principal_voice.md`) analyzes your samples and writes calibrated sentence cadence, structural habits, and lexical preferences into `profile/voice/voice_profile.md` while enforcing `protocol/quality_standards.md` and `protocol/legal_writing_standard.md`.

### Step 4: Configure Jurisdictions & Privacy Denylist (`profile/jurisdictions.yaml` & `profile/denylist.json`)
1. Copy `profile/_template/jurisdictions.yaml` to `profile/jurisdictions.yaml`. List your residence jurisdiction, entity formation domiciles, foreign qualification states, preferred governing law, and pertinent regulatory regimes (driving `references/regimes/` lookups and `WF3` `/law-and-strategy`).
2. Copy `profile/_template/denylist.json` to `profile/denylist.json`. Add all personal names, legal entity names, DBAs, tax or registry numbers, account identifiers, street addresses, and active matter slugs to `blocked_terms` so `scripts/promote-memory.js` deterministically blocks accidental PII leaks into shared `references/` or `memory/`.

Run `node scripts/doctor.js` after completing Steps 1 through 4 to verify schema integrity and `.gitignore` isolation.

---

## Privacy & `.gitignore` Boundary (`INV-PRIVACY`)

Under `protocol/control_invariants.md` (`INV-PRIVACY`), live Principal and entity data is strictly **local-private**:

- `.gitignore` excludes all of `profile/*` except `profile/README.md` and `profile/_template/**`.
- Live files (`profile/principal.md`, `profile/jurisdictions.yaml`, `profile/denylist.json`, `profile/entities/*.md`, `profile/voice/voice_profile.md`, `profile/voice/samples/*`, and `profile/standing_docs/*`) must never be force-added to git or copied into `agents/`, `protocol/`, `skills/`, `workflows/`, `references/`, or `memory/`.
- Any lesson or legal authority promoted from a live matter to shared `references/` or `memory/` must first pass deterministic denylist scanning against `profile/denylist.json` via `node scripts/promote-memory.js`.

---

## Mandatory `[PROFILE GAP: <field>]` Agent Rule

Agents operating across `skills/` and `workflows/WF1` through `workflows/WF7` obey two hard seeding rules:

1. **Zero Fact Invention (`[PROFILE GAP: <field>]`)**: Whenever a form field, representation, contract preamble, signature block, notice clause, or jurisdictional analysis requires a fact not present in `profile/` or `matters/<matter>/matter_state.md`, the agent must emit `[PROFILE GAP: <field>]` verbatim and list the required input in the triage or review summary. Agents never invent addresses, formation dates, registry numbers, officer titles, insurance limits, or ownership percentages.
2. **Zero Representation Drift**: Seat 4 (`okafor`, `agents/core/4_david_okafor.md`) and Seat 9 (`librarian`, `agents/core/9_maya_lin.md`) cross-check every outbound form answer, contract representation, and `WF7` closing or filing packet against `profile/entities/*.md`, `profile/standing_docs/`, and `matters/<matter>/final_production/`. Any discrepancy halts final clearance until reconciled.
