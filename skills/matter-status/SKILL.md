---
schema_version: "2.1"
kind: atomic_skill
id: SK_ST
name: matter-status
description: "Report single-matter bilateral readiness, deadlines, proof gaps, and bench dip telemetry, or run --portfolio-health across all local matters, profile seeding, and 180-day law-library staleness."
requires_matter: false
roster_seats: [librarian, torres]
cli_tools: [scripts/doctor.js, scripts/legal_evidence_ledger.js, lib/roster-validator.js, scripts/promote-memory.js]
aliases: []
---

# `/matter-status` — Matter Readiness & Portfolio Health Dashboard (`SK_ST`)

Provides deterministic situational awareness for a single matter (`--matter <slug>`) or across the entire local legal workspace (`--portfolio-health`), combining ledger integrity, deadline countdowns, Prepare-and-Hold output queues, bench dip telemetry, and 180-day `references/REGISTRY.json` staleness checks.

---

## Invocation

```text
/matter-status --matter <matter-slug>
/matter-status --portfolio-health
```

---

## Mode A: Single-Matter Readiness (`--matter <slug>`)

### Step 1: Ledger & Artifact Verification (`librarian`)
1. Run `node scripts/legal_evidence_ledger.js validate matters/<slug>/evidence-ledger.json --verify-artifacts`.
2. Read `matters/<slug>/matter_state.md`, `matters/<slug>/memory/{fact_ledger_summary.md,debate_log.md,agent_notes.md,review_queue.md,adversarial_predictions.json}`, and `matters/<slug>/runs/*/receipt.json`.

### Step 2: Readiness, Hold Queue & Bench Telemetry Audit (`torres`)
Report five structured blocks:
1. **Deadlines & Clocks**: Countdown in days to every `OPEN` statutory, cure, opt-out, or filing deadline in `matter_state.md`.
2. **Bilateral Proof & Profile Gaps**: Count of verified `sources[]`/`facts[]`/`authorities[]` vs unresolved `[PROOF GAP: ...]` and `[PROFILE GAP: ...]` items.
3. **Prepare-and-Hold Queue (`INV-HOLD`)**: Candidate deliverables staged in `matters/<slug>/output/` awaiting Principal review vs transmitted archives recorded in `matters/<slug>/final_production/`.
4. **Roster Dip Telemetry**: Evaluate `matters/<slug>/runs/*/receipt.json` via `evaluateRosterTelemetry()` (`lib/roster-validator.js`) to surface any `SWAP_RECOMMENDED` `--sub <seat>=<bench>` flags.
5. **Recommended Next Command**: Seat 5 (`torres`) names the single highest-leverage next workflow (`WF1` through `WF7`) or skill invocation.

---

## Mode B: Workspace & Law-Library Audit (`--portfolio-health`)

### Step 1: System, Seeding & Privacy Check
Run `node scripts/doctor.js --json` to report toolchain status, `profile/principal.md` seeding completeness, `profile/jurisdictions.yaml` active regimes, and `profile/denylist.json` coverage.

### Step 2: Cross-Matter Deadline & Hold Rollup
Scan all `matters/*` directories (excluding `matters/_template/`) and compile a unified priority table sorted by earliest deadline (`URGENT <= 7 days`, `UPCOMING <= 30 days`), open `CRITICAL`/`HIGH` Okafor blocks, and unarchived candidate files in `matters/*/output/`.

### Step 3: 180-Day Law-Library Staleness Watch & Promotion Queue
1. Parse `references/REGISTRY.json` and check `(today - last_verified) > staleness_days` (default `180` days) across every registered regime. Flag any expired pack `[STALE AUTHORITY — RE-VERIFY]` with exact refresh commands (`/ingest --regime <slug>` or `WF3 --regime <slug>`).
2. Run `node scripts/promote-memory.js list` to report pending scrubbed promotions awaiting Principal approval in `memory/proposed-promotions.md`.
