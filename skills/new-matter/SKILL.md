---
schema_version: "2.1"
kind: atomic_skill
id: SK_NEW
name: new-matter
description: "Initialize a gitignored matter workspace under matters/<slug>/ from matters/_template/ and a domain-tailored archetype template with a Schema v2 bilateral evidence ledger."
requires_matter: false
roster_seats: [librarian, torres]
cli_tools: [scripts/legal_evidence_ledger.js, scripts/ingest.js]
aliases: []
---

# `/new-matter` — Matter Workspace Initialization (`SK_NEW`)

Creates an isolated, gitignored matter workspace under `matters/<slug>/` (`INV-PRIVACY`), binds an archetype-tailored `matter_state.md`, initializes a Schema v2 Bilateral Evidence Ledger (`evidence-ledger.json`), and prepares Dual-Memory files for `WF1` through `WF7`.

---

## Invocation

```text
/new-matter <matter-slug> [--archetype general-legal|dispute|contract|form-or-filing|compliance] [--entity <entity-slug>]
```

---

## Step-by-Step Execution Protocol

### Step 1: Slug & Archetype Validation
1. Require a clean lowercase `kebab-case` `<matter-slug>` (never `_template`). Abort if `matters/<matter-slug>/` already exists unless the Principal explicitly requests re-hydration of missing subdirectories.
2. Select the archetype (`default: general-legal`):
   - `general-legal` -> `templates/matter-archetypes/general-legal.md`
   - `dispute` -> `templates/matter-archetypes/dispute.md`
   - `contract` -> `templates/matter-archetypes/contract.md`
   - `form-or-filing` -> `templates/matter-archetypes/form-or-filing.md`
   - `compliance` -> `templates/matter-archetypes/compliance.md`

### Step 2: Workspace & Dual-Memory Scaffolding (`librarian`)
1. Copy the canonical directory tree from `matters/_template/` into `matters/<matter-slug>/`:
   - `case_files/` (create `ours/` and `theirs/` subdirectories for clean producing-party attribution during `/ingest`), `exhibits/`, `drafts/`, `filings/`, `strategy/`, `output/`, `runs/`, `final_production/`
   - `references/authorities_brief.md`
   - `memory/{fact_ledger_summary.md,debate_log.md,counterparty_profile.md,agent_notes.md,review_queue.md,adversarial_predictions.json}`
2. Copy the selected `templates/matter-archetypes/<archetype>.md` to `matters/<matter-slug>/matter_state.md`, setting `Matter ID` to `<matter-slug>` and linking `profile/principal.md`, `profile/entities/<entity-slug>.md` (if seeded), and `profile/jurisdictions.yaml`. Emit `[PROFILE GAP: <field>]` or `[PROOF GAP: <fact>]` for any unknown party, forum, or deadline.

### Step 3: Initialize Schema v2 Bilateral Evidence Ledger
Run the deterministic ledger initializer:
```bash
node scripts/legal_evidence_ledger.js init <matter-slug> matters/<matter-slug>/evidence-ledger.json
node scripts/legal_evidence_ledger.js validate matters/<matter-slug>/evidence-ledger.json
```

### Step 4: Privacy Denylist & Initial Drop-In Check (`torres`)
1. If `profile/denylist.json` exists, remind the Principal (or update `profile/denylist.json` when instructed) to include `<matter-slug>` and private counterparty names in `blocked_terms` (`INV-PRIVACY`).
2. If documents are already present in `matters/<matter-slug>/case_files/`, run `node scripts/ingest.js --matter <matter-slug>`.
3. Seat 5 (`torres`, `agents/core/5_rachel_torres.md`) outputs the initialized workspace summary, recommended `--sub` bench swaps for the chosen archetype (`agents/README.md` §3), and the exact next command (`/ingest --matter <matter-slug>` or `WF1`/`WF2`/`WF3`).
