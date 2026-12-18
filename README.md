# Legal Matters Engine (`legal-matters`)

A blank, privacy-first, multi-agent legal and business operations engine for founders, operators, and individuals. Seed it once with who you are and what your entities do (`profile/`), build a verified legal library pertinent to where you live and operate (`references/`), drop raw documents from both sides into confidential per-matter workspaces (`matters/<slug>/`), and run right-sized atomic skills or full bilateral adversarial firm workflows (`WF1`–`WF7`).

> **Safety Boundary (`INV-HOLD` — Prepare-and-Hold):** Agents research, redline, debate, audit, and render `CANDIDATE` `.docx`/`.pdf` deliverables locally. The engine **never** transmits emails, submits forms, files pleadings, or contacts external parties automatically, and it is not a substitute for licensed legal counsel.

---

## Visual Architecture

### 1. System & Bilateral Workflow Architecture

Shows how fast **Tier A Atomic Skills** (`skills/`) and multi-agent **Tier B Bilateral Adversarial Workflows** (`WF1`–`WF7`) convene the firm against the Bilateral Evidence Ledger (`evidence-ledger.json` v2) and 5-profile DOCX/PDF toolchain. *(Interactive browser atlas: [`docs/architecture.html`](./docs/architecture.html))*

![Master System Architecture](./docs/diagrams/system_master_architecture.svg)

<details>
<summary><strong>Expand Supporting System &amp; Workflow Pipeline Charts (Atomic Skills, WF1–WF7 &amp; Bilateral Surface Sync)</strong></summary>

<br/>

#### Tier A — 8+1 Atomic Operational Skills (`skills/`)
![Eight Atomic Operational Skills](./docs/diagrams/system_eight_atomic_skills.svg)

#### Tier B — Workflows `WF1` (Fast Redline), `WF2` (Counsel Workup) & `WF3` (Pertinent Law + Strategy)
![Workflows WF1 WF2 WF3](./docs/diagrams/workflows_wf1_wf2_wf3.svg)

#### Tier B — Workflows `WF4` (3-Archetype Blind Moot) & `WF5` (3-Seat Blind Drafting Arena)
![Workflows WF4 Moot and WF5 Arena](./docs/diagrams/workflows_wf4_moot_wf5_arena.svg)

#### Tier B — Workflows `WF6` (Response & Prediction Calibration) & `WF7` (Multi-Doc `RepLock` / 2-Packet Counsel Handoff)
![Workflows WF6 Response and WF7 Submission Handoff](./docs/diagrams/workflows_wf6_response_wf7_handoff.svg)

#### Bilateral Evidence Matrix, 3-Layer Bates Exhibits & Zero-Drift Multi-Runtime Surface Sync
![Bilateral Evidence Matrix and Surface Sync](./docs/diagrams/bilateral_ledger_and_surface_sync.svg)

</details>

---

### 2. What The Firm Looks Like — 5 Separated Chambers, Tactical Bench & Cold-Read Opposing Panel

Separates the **2 Permanent Un-Subbable Anchors** (Seat 4 **David Okafor** concession/privilege veto & Seat 9 **Maya Lin** record/freshness lock) from the **7 Subbable Core Workhorse Partners**, the **4-Specialist Tactical Substitution Bullpen** (`--sub <seat>=<bench>`), and the **3-Seat Blind Opposing-Counsel Panel** behind the `INV-SEES` Cold-Read Firewall. Every Core and Bench persona includes 3 multi-domain worked examples anchored to live workflow stage IDs. *(Full roster guide: [`agents/README.md`](./agents/README.md) · Interactive browser atlas: [`agents/firm-architecture.html`](./agents/firm-architecture.html))*

![What The Firm Looks Like — The 5 Separated Chambers](./agents/diagrams/firm_topology_and_wings.svg)

<details>
<summary><strong>Expand Tactical Bench / Blind Arena, Live 3-Round Firm Clash (<code>R1 &rarr; R2 &rarr; R3</code>) &amp; <code>WF1</code>–<code>WF7</code> Lineups</strong></summary>

<br/>

#### Tactical Substitution Bullpen (`--sub`) & `WF5_ARENA` 3-Seat Blind Competition
![Tactical Bench Swaps and WF5 Blind Arena](./agents/diagrams/firm_substitution_and_arena.svg)

#### Inside the Deliberation Room — Live 3-Round Adversarial Clash (`R1 Attack -> R2 Rebuttal -> R3 Okafor Clip-Test & 9C Ruling`)
![Inside the Deliberation Room](./agents/diagrams/firm_deliberation_clash.svg)

#### Who Takes the Field — Seat Deployment & Auto-Gating Across `WF1`–`WF7`
![Who Takes the Field Across WF1-WF7](./agents/diagrams/firm_workflow_lineups.svg)

</details>

---

### 3. Dual Memory — The Growing Legal Library, Per-Matter Continuity & Persistent Lawyer Memory

Separates gitignored client facts in **Per-Matter Memory** (`matters/<slug>/memory/`) from the version-controlled **Growing Pertinent Legal Library** (`references/regimes/`) and **Persistent Lawyer & Adversarial Memory** (`memory/persona-heuristics.md` & `memory/adversarial-library.md`), bridged exclusively through the deterministic `profile/denylist.json` PII Firewall (`/promote-memory`). *(Guides: [`memory/README.md`](./memory/README.md) & [`references/README.md`](./references/README.md) · Interactive browser atlas: [`memory/memory-architecture.html`](./memory/memory-architecture.html))*

![Dual Memory, Growing Legal Library & Persistent Lawyer Memory](./memory/diagrams/memory_three_pillars_overview.svg)

<details>
<summary><strong>Expand Growing Legal Library Pipeline, Per-Matter Drop-In Continuity &amp; Persistent Lawyer Craft Loop</strong></summary>

<br/>

#### The Growing Pertinent Legal Library (`references/` + 180-Day `REGISTRY.json` Freshness Watch)
![The Growing Legal Library Pipeline](./memory/diagrams/growing_law_library_pipeline.svg)

#### Per-Matter Continuity Memory Across Rounds 1..N (`matters/<slug>/memory/`)
![Per-Matter Drop-In Continuity Lifecycle](./memory/diagrams/per_matter_memory_lifecycle.svg)

#### Persistent Lawyer Memory & `WF6` Empirical Prediction Calibration (`memory/`)
![Persistent Lawyer Memory Loop](./memory/diagrams/persistent_lawyer_memory_loop.svg)

</details>

---

## 10-Minute Quickstart

### 1. Install & Verify Environment

Requires **Node.js >= 22.5.0** (uses built-in `node:sqlite` for the bilateral evidence ledger). Works across Claude Code, Codex, Antigravity, Hermes, and Paseo.

```bash
npm install
npm run doctor
npm test
```

*(Optional system tools for PDF text extraction and visual rendering: `brew install poppler` and `brew install --cask libreoffice` on macOS, or `apt install poppler-utils libreoffice` on Linux.)*

### 2. Seed Your Identity, Company Entities & Voice (`/onboard`)

Everything personal or company-specific lives in `profile/` (strictly **gitignored** outside `profile/README.md` and `profile/_template/`).

1. Read [`profile/README.md`](./profile/README.md) and run `/onboard`.
2. Drop 2–5 real emails or letters you wrote into `profile/voice/samples/` so Seat 3 (`principal-voice`) calibrates to your cadence.
3. Drop standing contracts (Operating Agreement, standard MSA, bylaws, insurance policies) into `profile/standing_docs/` and configure private identifiers in `profile/denylist.json`.

### 3. Pick the Right Tool for Your Legal Job

| Situation | Run This | What Happens |
|---|---|---|
| **"Just check this NDA, SaaS contract, lease, or waiver form before I sign."** | `/review-and-redline` (`WF1`) | Fast triage + David Okafor cold concession/waiver trap audit + surgical redline or rider. |
| **"Open a new matter and drop in emails, PDFs, or contracts from both sides."** | `/new-matter` -> drop files into `matters/<slug>/case_files/{ours,theirs}/` -> `/ingest` | Hashes every file with SHA-256, extracts UTF-8 sidecars, tags producing party (`principal` vs `counterparty`), and queues facts for Maya Lin (Seat 9). |
| **"Build our law library for my state/industry and map our strategic options."** | `/law-and-strategy` (`WF3`) | Verifies primary statutes/cases into `references/regimes/`, enumerates paths, and runs a blind Thornton stress-test + `9A/9B/9C` debate (`--mode compliance` for preventive entity audits). |
| **"Draft a sharp business letter, demand notice, or agency response."** | `/counsel-workup` (`WF2`) | Locks facts against `evidence-ledger.json`, drafts to strict word budgets, runs Thornton + Okafor cold gates, and passes `lib/style-gate.js`. |
| **"Pressure-test our draft or contract against opposing counsel before we send it."** | `/adversarial-moot` (`WF4`) | Spawns 3 blind opposing-counsel archetypes (`procedural-gatekeeper`, `merits-skeptic`, `institutional-pragmatist`), runs firm rebuttals + sur-replies, and logs falsifiable predictions. |
| **"Produce our highest-stakes demand, brief, or pleading through full competition."** | `/arena-filing` (`WF5`) | 3 blind drafting seats compete -> order-swapped `AB+BA` judging & best-argument grafting -> multi-round debate -> 4-purpose subtraction pass -> profile-verified `.docx`/`.pdf`. |
| **"They replied (or missed the cure deadline, or sent a settlement release)."** | `/response-and-recalibration` (`WF6`) | Autopsies their reply against the Bilateral Evidence Matrix, empirically scores `adversarial_predictions.json`, runs Okafor's release/cure gate, and routes Round N+1 or closeout. |
| **"Assemble a multi-document KYB/regulatory packet — or hand off to outside counsel."** | `/submission-and-handoff` (`WF7`) | Enforces cross-document `RepLock` parity (`HELD_DO_NOT_SEND/` quarantine for stale versions), or builds a privilege-firewalled 2-packet outside-counsel transfer (`--mode counsel-handoff`). |

---

## Core CLI & Documentation Map

```bash
npm run doctor          # Environment, SQLite, DOCX/PDF, and seeding readiness check
npm run ingest          # SHA-256 drop-in file intake & sidecar extraction (--matter / --regime)
npm run ledger          # Bilateral evidence ledger init / validate / render-matrix / export
npm run memory:promote  # PII-scrubbed promotion queue (stage / list / approve / reject)
npm run sync:surfaces   # Regenerate cross-runtime workflow skills & Claude slash commands
npm run lint:repo       # Full roster, WF*_* anchor, regime, and zero-leak repository audit
npm test                # Execute all 5 deterministic node --test suites
```

- **Operator & Mermaid Manual:** [`HANDOVER.md`](./HANDOVER.md)
- **Cross-Runtime Agent Contract:** [`AGENTS.md`](./AGENTS.md) & [`CLAUDE.md`](./CLAUDE.md)
- **Governing Protocols:** [`protocol/control_invariants.md`](./protocol/control_invariants.md), [`protocol/quality_standards.md`](./protocol/quality_standards.md), [`protocol/legal_writing_standard.md`](./protocol/legal_writing_standard.md), [`protocol/exhibit_protocol.md`](./protocol/exhibit_protocol.md)
- **Seeding & Pertinent Law Contracts:** [`profile/README.md`](./profile/README.md) & [`references/README.md`](./references/README.md)
