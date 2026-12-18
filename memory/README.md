# Dual-Memory Architecture & Privacy Boundary (`memory/`)

`memory/` stores shared, version-controlled, PII-scrubbed tactical heuristics and empirically calibrated adversarial patterns learned across closed workflow runs. It operates under a strict **Dual-Memory Privacy Firewall** (`INV-PRIVACY` and `INV-RECEIPT`, `protocol/control_invariants.md`).

> **Interactive Browser View ("Archify" Memory & Law Library Atlas):** Open [`memory/memory-architecture.html`](./memory-architecture.html) in any browser for the full interactive dark-SVG Dual-Memory, Growing Law Library & Persistent Lawyer Memory Atlas (cross-linked with [`agents/firm-architecture.html`](../agents/firm-architecture.html) and [`docs/architecture.html`](../docs/architecture.html)). All four standalone vector charts below also render natively on GitHub.

---

## Visual Dual-Memory, Growing Law Library & Persistent Lawyer Memory Atlas

### A. Master Dual-Memory Topology (Private Matter Memory vs. Compounding Repo Vaults)
Separates gitignored per-matter facts on the left (**Plane 1**) from the tracked **Growing Pertinent Legal Library (`references/`)** and **Persistent Lawyer & Adversarial Memory (`memory/`)** on the right, bridged exclusively by the `profile/denylist.json` PII Firewall:

![Dual-Memory & Compounding Knowledge Overview](./diagrams/memory_three_pillars_overview.svg)

### B. The Growing Pertinent Legal Library (`references/`)
How the 3 lean starter packs expand into verified primary law tailored to where you live and operate (`Path A` drop-in `/ingest --regime`, `Path B` `WF3` synthesis from `profile/jurisdictions.yaml`, and `Path C` live-matter promotions) under Maya Lin's 180-day `REGISTRY.json` freshness watch:

![The Growing Legal Library Pipeline](./diagrams/growing_law_library_pipeline.svg)

### C. Per-Matter Continuity Memory (`matters/<slug>/memory/`)
How dropped documents (`case_files/{ours,theirs}/`) flow through SHA-256 `/ingest` into `evidence-ledger.json` and the 6 per-matter continuity files across Rounds 1..N:

![Per-Matter Drop-In Continuity Lifecycle](./diagrams/per_matter_memory_lifecycle.svg)

### D. Persistent Lawyer Memory & `WF6` Empirical Calibration (`memory/`)
How individual lawyer seats (`persona-heuristics.md`) and opposing-counsel playbooks (`adversarial-library.md`) sharpen across matters without ever leaking client PII:

![Persistent Lawyer Memory & Empirical Calibration Loop](./diagrams/persistent_lawyer_memory_loop.svg)

---

## 1. The Two Memory Planes

| Plane | Path | Git Policy | Permitted Contents |
|---|---|---|---|
| **Plane 1: Per-Matter Agent Memory** | `matters/<slug>/memory/` | **Gitignored (Local-Private)** | Live matter facts (`fact_ledger_summary.md`), multi-agent deliberation rulings and dissents (`debate_log.md`), counterparty/examiner dossiers (`counterparty_profile.md`), per-seat notes (`agent_notes.md`), adversarial prediction records (`adversarial_predictions.json`), and candidate promotion staging (`review_queue.md`). |
| **Plane 2: Shared Scrubbed Library** | `memory/` & `references/` | **Tracked (Zero PII / Zero Matter Identifiers)** | Reusable persona calibration heuristics (`memory/persona-heuristics.md`), empirically scored counterparty/examiner moves (`memory/adversarial-library.md`), pending scrubbed proposals (`memory/proposed-promotions.md`), and verified legal regime maps (`references/regimes/`). |

**Hard Rule (`INV-PRIVACY`)**: Raw names, entity identifiers, account numbers, street addresses, confidential financial amounts, exhibit filenames, and matter slugs from `matters/<slug>/` never enter `memory/` or `references/`.

---

## 2. Deterministic Promotion Pipeline (`/promote-memory`)

Lessons move from Plane 1 to Plane 2 exclusively through `scripts/promote-memory.js` (`skills/promote-memory/SKILL.md`):

1. **Matter Closeout Staging**: At workflow completion (`WF1` through `WF7`) or post-response calibration (`WF6_CALIBRATE`), Seat 9 (`librarian`, `agents/core/9_maya_lin.md`) writes abstracted, domain-tagged candidate rules into `matters/<slug>/memory/review_queue.md`.
2. **Deterministic Denylist & PII Scan**: Running `node scripts/promote-memory.js stage --summary "..." --target <persona-heuristics|adversarial-library|law-library>` checks every candidate against:
   - All `blocked_terms` configured in `profile/denylist.json`; and
   - Built-in PII patterns (such as email addresses and national identification numbers).
   Any match blocks staging with an explicit leak error.
3. **Principal Review & Approval**: Clean proposals appear in `memory/proposed-promotions.md` with `status: pending_review` (`node scripts/promote-memory.js list`). Nothing enters `memory/persona-heuristics.md`, `memory/adversarial-library.md`, or `references/regimes/` until the Principal explicitly approves the proposal ID (`node scripts/promote-memory.js approve <PROMO-ID>`).
