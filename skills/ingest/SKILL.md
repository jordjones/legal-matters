---
schema_version: "2.1"
kind: atomic_skill
id: SK_ING
name: ingest
description: "SHA-256 hash, extract UTF-8 text sidecars, attribute producing parties, and register dropped matter files into evidence-ledger.json or primary authorities into references/regimes/<slug>/."
requires_matter: false
roster_seats: [librarian, okafor]
cli_tools: [scripts/ingest.js, scripts/legal_evidence_ledger.js]
aliases: []
---

# `/ingest` — Cryptographic Record & Law-Library Ingestion (`SK_ING`)

Deterministic intake skill operated by Seat 9 (`librarian`, `agents/core/9_maya_lin.md`) and audited by Seat 4 (`okafor`, `agents/core/4_david_okafor.md`). Supports two targets:
1. **Matter Evidence Intake (`--matter <slug>`)**: Hashes and indexes files in `matters/<slug>/case_files/` into `evidence-ledger.json` (Schema v2).
2. **Pertinent Law Intake (`--regime <slug>`)**: Hashes and indexes primary statutory, regulatory, or form files dropped into `references/regimes/<slug>/` (`references/README.md` Path A).

---

## Invocation

```text
/ingest --matter <matter-slug> [--party principal|counterparty|third_party|regulator|court] [--from-mapping <mapping.json>]
/ingest --regime <regime-slug>
```

---

## Mode A: Matter Evidence Intake (`--matter <slug>`)

### Step 1: Deterministic SHA-256 Hashing & Sidecar Extraction
1. Place raw files under `matters/<slug>/case_files/` (`ours/` maps to `principal`, `theirs/` maps to `counterparty`, `third_party/`, `regulator/`, `court/`), or pass `--party` / `--from-mapping`.
2. Execute:
   ```bash
   node scripts/ingest.js --matter <slug>
   ```
   `scripts/ingest.js` skips zero-byte cloud placeholders, extracts UTF-8 sidecars to `case_files/_extracted/`, writes `case_files/CASE_FILES_INDEX.md`, upserts `sources[]` in `matters/<slug>/evidence-ledger.json`, and appends newly ingested `SRC-*` entries to `matters/<slug>/memory/review_queue.md`.

### Step 2: Pin-Cited Locator, Fact & Bilateral Claim Extraction (`librarian` + `okafor`)
1. Seat 9 (`librarian`) inspects `case_files/_extracted/*` for each new `SRC-*` record and populates `locators[]` (exact page/section/paragraph + verbatim quote + `quote_sha256`), `facts[]` (`asserted_by`, `admitted_by`, `contested_by`, `proof_gap`), `claims[]`, and `evidence_edges[]` in `matters/<slug>/evidence-ledger.json`.
2. Seat 4 (`okafor`) flags any adverse admission, notice-clock trigger, limitation cap, or discrepancy against prior Principal statements in `matters/<slug>/memory/agent_notes.md`.

### Step 3: Ledger Validation & Bilateral Matrix Sync
```bash
node scripts/legal_evidence_ledger.js validate matters/<slug>/evidence-ledger.json --verify-artifacts
node scripts/legal_evidence_ledger.js render-matrix matters/<slug>/evidence-ledger.json --out matters/<slug>/memory/fact_ledger_summary.md
```
Synchronize the Evidence Inventory and Deadlines tables in `matters/<slug>/matter_state.md`.

---

## Mode B: Shared Regime & Statutory Pack Intake (`--regime <regime-slug>`)

1. Confirm zero private matter facts or `profile/denylist.json` terms appear in files dropped into `references/regimes/<regime-slug>/` (`INV-PRIVACY`).
2. Execute:
   ```bash
   node scripts/ingest.js --regime <regime-slug>
   ```
3. Seat 9 (`librarian`) classifies each primary source under Verification Tier 1 (enacted statutes, regulations, published opinions), Tier 2 (official `.gov` agency guidance), or Tier 3 (`[VERIFY]` leads), extracts verified elements and deadlines into `references/regimes/<regime-slug>/statute_map.md` and `verified_records.json`, and updates `last_verified` in `references/REGISTRY.json`.
