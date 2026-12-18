---
schema_version: "2.1"
kind: atomic_skill
id: SK_ONB
name: onboard
description: "Seed and verify local-private Principal identity, operating entities, standing documents, calibrated writing voice, pertinent jurisdictions, and PII denylist under profile/."
requires_matter: false
roster_seats: [librarian, principal-voice, okafor]
cli_tools: [scripts/doctor.js]
aliases: []
---

# `/onboard` — Principal, Entity & Voice Seeding (`SK_ONB`)

Initializes and verifies the gitignored `profile/` directory (`profile/README.md`) so every skill and bilateral workflow (`WF1` through `WF7`) starts grounded in verified Principal capacity, entity charters, jurisdictions, calibrated voice, and deterministic PII protection (`INV-PRIVACY`).

---

## Invocation

```text
/onboard [--verify] [--recalibrate-voice]
```

---

## Step-by-Step Execution Protocol

### Step 1: Toolchain & Privacy Preflight
1. Run `node scripts/doctor.js` to confirm Node.js `>=22.5.0`, `node:sqlite`, DOCX/PDF packages, optional Poppler/LibreOffice binaries, and `profile/_template/` integrity.
2. Confirm `.gitignore` excludes `profile/*` (while tracking only `profile/README.md` and `profile/_template/**`). Never stage or commit live `profile/` files (`INV-PRIVACY`).

### Step 2: Non-Destructive Template Hydration
Copy missing seed files from `profile/_template/` into `profile/` (never overwrite an existing user-populated file):
- `profile/_template/principal.md` -> `profile/principal.md`
- `profile/_template/jurisdictions.yaml` -> `profile/jurisdictions.yaml`
- `profile/_template/denylist.json` -> `profile/denylist.json`
- `profile/_template/voice/voice_profile.md` -> `profile/voice/voice_profile.md`
- Create `profile/entities/`, `profile/standing_docs/`, and `profile/voice/samples/` if absent, and copy `profile/_template/entities/_template.md` to `profile/entities/<entity-slug>.md` for each entity named by the Principal.

### Step 3: Standing Documents & Entity Parity Audit (`librarian` + `okafor`)
1. Seat 9 (`librarian`, `agents/core/9_maya_lin.md`) inventories files dropped in `profile/standing_docs/` (formation charters, operating agreements, bylaws, certificates of good standing, insurance certificates, standard riders) and links their filenames into `profile/entities/<slug>.md`.
2. Seat 4 (`okafor`, `agents/core/4_david_okafor.md`) checks that exact legal names, formation states, signatory titles, and approval thresholds match verbatim between `profile/standing_docs/` and `profile/entities/<slug>.md`.
3. Every unconfirmed field remains explicitly marked `[PROFILE GAP: <field>]` (`protocol/control_invariants.md` §2). Agents never guess registry numbers, dates, addresses, or authority limits.

### Step 4: Authentic Voice Calibration (`principal-voice`)
1. Inspect `profile/voice/samples/`. If 3 or more authentic Principal-authored writing samples are present (or `--recalibrate-voice` is passed), Seat 3 (`principal-voice`, `agents/core/3_principal_voice.md`) analyzes sentence length distribution, opening directness, quantitative phrasing, and tone under friction.
2. Update `profile/voice/voice_profile.md` (`Calibrated: true`, sample count, date, lexical preferences) while hard-locking `protocol/quality_standards.md` and `protocol/legal_writing_standard.md` (zero em/en dashes, zero banned AI vocabulary, zero transition-word paragraph openers, concrete ask within 150 words).

### Step 5: Jurisdictions & Denylist Lock
1. Verify `profile/jurisdictions.yaml` lists the Principal's residence, entity formation domiciles, foreign qualification states, governing-law preferences, and active `references/REGISTRY.json` regimes.
2. Confirm `profile/denylist.json` includes Principal names, legal entity names, DBAs, account/registry fragments, and active matter slugs in `blocked_terms` so `scripts/promote-memory.js` blocks accidental leaks.
3. Re-run `node scripts/doctor.js` and output a concise Seeding Readiness Report listing verified files, calibrated voice status, active regimes, and any open `[PROFILE GAP: <field>]` items.
