---
schema_version: "2.1"
kind: atomic_skill
id: SK_PRO
name: promote-memory
description: "Scrub, denylist-scan, stage, and approve generalizable persona heuristics, adversarial patterns, and verified legal authorities from matter memory into shared memory/ and references/."
requires_matter: false
roster_seats: [librarian, okafor]
cli_tools: [scripts/promote-memory.js]
aliases: []
---

# `/promote-memory` — Scrubbed Dual-Memory & Law-Library Promotion (`SK_PRO`)

Deterministic privacy-firewall bridge (`INV-PRIVACY` & `INV-RECEIPT`) moving reusable, PII-free legal authorities, seat calibration rules, and empirically scored adversarial patterns from gitignored `matters/<slug>/memory/review_queue.md` into shared `memory/` and `references/regimes/` via `scripts/promote-memory.js`.

---

## Invocation

```text
/promote-memory [--matter <matter-slug>]
/promote-memory list
/promote-memory approve <PROMO-ID>
/promote-memory reject <PROMO-ID>
```

---

## Step-by-Step Execution Protocol

### Step 1: Candidate Extraction & De-Identification (`librarian` + `okafor`)
1. If `--matter <slug>` is given, inspect `matters/<slug>/memory/review_queue.md` and recent `matters/<slug>/runs/*/receipt.json` promotion candidates.
2. Rewrite every candidate into a pure domain-level rule or statutory proposition:
   - Strip all personal names, company names, DBAs, account/registry numbers, exact private dollar figures, dates of private events, exhibit labels, and `<matter-slug>` references;
   - Tag with a scrubbed archetype (`dispute`, `contract`, `form-or-filing`, `compliance`, or `general-legal`) and target (`persona-heuristics`, `adversarial-library`, or `law-library`).
3. Seat 4 (`okafor`) verifies that the abstracted summary reveals zero confidential commercial strategy or privileged facts.

### Step 2: Deterministic Denylist & PII Staging Scan
Execute `scripts/promote-memory.js stage`:
```bash
node scripts/promote-memory.js stage \
  --summary "<scrubbed rule or verified statutory proposition>" \
  --detail "<optional citation or calibration detail>" \
  --target <persona-heuristics|adversarial-library|law-library> \
  [--seat <seat-id>] \
  [--regime <regime-slug>] \
  [--archetype <archetype>]
```
`lib/memory-promotion.js` loads `profile/denylist.json` (`blocked_terms`) and built-in PII regex detectors. Any hit aborts staging immediately (`Privacy firewall blocked promotion proposal`). Clean entries write to `memory/proposed-promotions.md` with status `pending_review`.

### Step 3: Principal Inspection & Explicit Approval Gate
1. Run `node scripts/promote-memory.js list` and display pending proposals from `memory/proposed-promotions.md`.
2. **Never auto-approve**: Wait for explicit Principal instruction before running:
   ```bash
   node scripts/promote-memory.js approve <PROMO-ID>
   # or
   node scripts/promote-memory.js reject <PROMO-ID>
   ```
   Approved items append cleanly to `memory/persona-heuristics.md`, `memory/adversarial-library.md`, or `references/regimes/<slug>/statute_map.md` and record an audit entry in `memory/promotion_log.jsonl`.
