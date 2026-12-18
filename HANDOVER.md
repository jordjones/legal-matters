# HANDOVER.md — Legal Matters Engine (`legal-matters` v2.1)

Complete operator manual and architectural blueprint for your blank **Legal Matters Engine** repository.

---

## 1. Philosophy: Three Pillars

1. **Seed Once, Compound Forever (`profile/` + `references/` + Dual Memory):**
   - Seed who you are, what entities you run, where you live/operate, and how you write inside gitignored `profile/`.
   - Insist that agents verify primary statutes, regulations, and cases pertinent to your jurisdictions into `references/regimes/`.
   - Agents remember every factual nuance, ruling, and counterparty habit on *each individual matter* (`matters/<slug>/memory/`) while promoting PII-scrubbed lessons into your repo-wide library (`memory/` and `references/regimes/`) via `/promote-memory`.
2. **Right-Sized Legal Execution (8 Atomic Skills + 7 Bilateral Adversarial Workflows):**
   - Quick tasks—checking a form (`WF1`), ingesting dropped files (`/ingest`), checking deadlines (`/matter-status`), or auditing a draft (`/audit`)—run fast without ceremony.
   - Contested disputes, regulatory responses, multi-document diligence packages, and major filings convene structured bilateral tension: tracking **what evidence was presented on both sides** (`evidence-ledger.json` v2), blind opposing-counsel panels (`WF4`), 3-seat blind drafting arenas (`WF5`), post-response prediction scoring (`WF6`), and multi-document representation locks (`WF7`).
3. **Prepare-and-Hold Safety (`INV-HOLD`) & Un-Subbable Concession Veto (`INV-AUTHORITY`):**
   - Agents prepare `CANDIDATE` files and runbooks locally; you review, approve, sign, and send.
   - Seat 4 (**David Okafor**) holds an un-subbable absolute veto over unintended admissions, form waivers, and privilege leaks.

---

## 2. Master System Architecture

```mermaid
flowchart TD
    P["Principal (Human Owner)<br/>Seeds profile/, approves, signs & transmits"]
    P -->|"Tier A: Fast Utilities"| SK["8+1 Atomic Skills (skills/)<br/>onboard · new-matter · ingest · matter-status<br/>sleuth · audit · bench · promote-memory"]
    P -->|"Tier B: Multi-Agent Flows"| WF["7 Bilateral Legal Workflows (workflows/)<br/>WF1 review-and-redline · WF2 counsel-workup<br/>WF3 law-and-strategy · WF4 adversarial-moot<br/>WF5 arena-filing · WF6 response-and-recalibration<br/>WF7 submission-and-handoff"]

    WF --> FIRM["9 Core Workhorses + 4 Tactical Bench (--sub)<br/>+ 3 Repo-Local Opposing Panel Archetypes"]
    SK <--> MEM["Dual Memory & Law Library<br/>1. gitignored profile/ & matters/slug/memory/<br/>2. scrubbed references/regimes/ & memory/"]
    FIRM <--> MEM
    FIRM --> LEDGER["Bilateral Evidence Ledger v2 (SQLite/JSON)<br/>Our Proof vs Counterparty Proof vs Proof Gaps"]
    LEDGER --> TOOLS["5-Profile DOCX/PDF Toolchain + style-gate.js<br/>advocacy · memo · agreement · pleading · exhibit"]
    TOOLS --> OUT["matters/slug/output/CANDIDATE_*<br/>+ Append-Only Run Receipt (receipt.json)"]
    OUT --> P
```

---

## 3. Roster, Tactical Bench & Opposing Panel (`agents/`)

Every Core and Bench persona contains **three function-mapped worked examples** anchored to specific workflow stage IDs (`Workflow Anchor: WF<N>_<STAGE_ID>`) across commercial contracts, entity/regulatory compliance, and contested B2B disputes.

### A. 9 Core Workhorse Starters (`agents/core/`)

| Seat | ID | Persona | Authority Class | Subbable? | Role |
|---|---|---|---|---|---|
| 1 | `vasquez` | Prof. Elena Vasquez | `legal_validity` | Yes (`B2`, `B4`) | Lead Legal Architect: elemental syllogisms, compliance obligation maps, cross-clause contract traps, 4-purpose subtraction |
| 2 | `chen` | Marcus Chen | `persuasion` | Yes (`B1`, `B2`) | Persuasion & Negotiation Partner: leverage framing & ask sequencing (auto-OFF on neutral forms/KYB packets) |
| 3 | `principal-voice` | Principal Voice | `voice_authenticity` | Yes (`B1`) | Data-driven register adapter calibrated from `profile/voice/voice_profile.md` |
| 4 | `okafor` | **David Okafor** | `concession_veto` | **NO (Locked)** | **Absolute Veto**: Deposition Test, Quote-Clipping Test, form-waiver traps, and pre-conflict privilege firewall |
| 5 | `torres` | Rachel Torres | `action_sequencing` | Yes (`B3`) | Managing Partner: forum/sequence strategy & Phase `9C` deliberation moderator |
| 6 | `reeves` | Sam Reeves | `style_authenticity` | Yes (`B1`) | Cadence & Linguistic Forensics paired with deterministic `lib/style-gate.js` |
| 7 | `thornton` | James Thornton | `adversarial_challenge` | Yes (`B4`) | Chief Red-Team Lead: blind strategic stress-testing & below-the-line pruning |
| 8 | `sleuth` | The Sleuth | `public_osint` | Yes (`B3`) | Non-drafting OSINT investigator: corporate registries, SEC/EDGAR, dockets, agency portals |
| 9 | `librarian` | **Maya Lin** | `record_integrity` | **NO (Locked)** | **Archivist & Law Librarian**: SHA-256 `/ingest`, Bilateral Evidence Matrix, 180-day authority freshness, `WF7` `RepLock` |

### B. 4 Tactical Bench Substitutes (`agents/bench/`)

Swap a bench specialist into an eligible seat via `--sub <seat>=<bench>` when `/bench` telemetry flags a dip or when domain posture calls for specialized muscle—or let them compete automatically as **Arena Challenger (Seat 3)** in `WF5`:

- **`B1` `claire-donovan` (Claire Donovan — "The Scalpel"):** Subtractive FJC/Garner counsel-register editor (`--sub chen=claire-donovan`, `principal-voice=claire-donovan`, or `reeves=claire-donovan`).
- **`B2` `nadia-al-mansoor` (Nadia Al-Mansoor):** MSCD transactional & commercial deal counsel (`--sub vasquez=nadia-al-mansoor` or `chen=nadia-al-mansoor`).
- **`B3` `kenji-takahashi` (Kenji Takahashi):** Quantitative damages waterfall, interest accrual, and statutory penalty-cap analyst (`--sub sleuth=kenji-takahashi` or `torres=kenji-takahashi`).
- **`B4` `arthur-vance` (Arthur Vance):** Former appellate & regulatory agency enforcement examiner (`--sub thornton=arthur-vance` or `vasquez=arthur-vance`).

### C. 3 Repo-Local Opposing Panel Archetypes (`agents/opposing-panel/`)

Used in `WF4` (`adversarial-moot`) and `WF5` (`arena-filing`) under strict `INV-SEES` cold-read isolation and in-corpus-only citation rules:
1. `1_procedural_gatekeeper.md` — Standing, venue, arbitration, notice preconditions, limitations, cure defects.
2. `2_merits_skeptic.md` — Elemental burden gaps, contract text counter-readings, causation/mitigation defenses.
3. `3_institutional_pragmatist.md` — Settlement economics, regulatory desk triage, collection/enforcement friction.

---

## 4. The 7 Bilateral Adversarial Workflows (`WF1`–`WF7`)

### `WF1` — `review-and-redline` (Fast Inbound Contract, Form & Waiver Audit)
```mermaid
flowchart LR
    A["WF1_TRIAGE<br/>Maya Lin + Torres<br/>Extract clauses & profile match"] --> B["WF1_TRAP (Cold Read)<br/>Okafor VETO + Vasquez<br/>Waiver & cross-clause trap scan"]
    B --> C["WF1_REDLINE<br/>Vasquez (or B2 Nadia) + Reeves<br/>Surgical redline table + rider"]
```

### `WF2` — `counsel-workup` (Standard Outbound Correspondence & Counter-Proposals)
```mermaid
flowchart LR
    A["WF2_FACTLOCK<br/>Maya Lin + Vasquez<br/>Lock bilateral facts & word budget"] --> B["WF2_DRAFT<br/>Vasquez + Chen + Principal Voice<br/>Ask-first <150w draft"]
    B --> C["WF2_ADV (Cold Read)<br/>Thornton challenge + Okafor VETO"]
    C --> D["WF2_FINAL<br/>4-Purpose Subtraction + style-gate.js<br/>+ DOCX/inspect.js"]
```

### `WF3` — `law-and-strategy` (Pertinent Law Builder, Compliance Audit & Path Debate)
```mermaid
flowchart LR
    A["WF3_DISC<br/>Sleuth + Maya Lin<br/>Primary statute/case discovery"] --> B["WF3_VERIFY<br/>Vasquez + Maya GapCheck<br/>Update references/regimes/"]
    B --> C["WF3_PATHS<br/>Torres + Vasquez (+ B3 Kenji)<br/>Score strategic/compliance paths"]
    C --> D["WF3_DEBATE (Cold Thornton)<br/>Blind top-5 stress test -> 9A/9B/9C"]
    D --> E["WF3_MEMO<br/>Okafor check -> Strategy Brief<br/>+ Dissent Log"]
```

### `WF4` — `adversarial-moot` (3-Archetype Blind Moot Court & Survival Matrix)
```mermaid
flowchart LR
    A["WF4_R1 (3x Blind Parallel)<br/>Gatekeeper · Merits · Pragmatist<br/>In-corpus attacks only"] --> B["WF4_R2<br/>Vasquez + Chen + Maya Lin<br/>Evidence-backed rebuttals"]
    B --> C["WF4_R3<br/>Opposing Sur-Reply +<br/>Okafor Clip-Test VETO"]
    C --> D["WF4_SYNTH<br/>Torres 9C Survival Matrix +<br/>adversarial_predictions.json"]
```

### `WF5` — `arena-filing` (3-Seat Blind Arena, Repeated Debate & High-Stakes Filing)
```mermaid
flowchart LR
    A["WF5_LOCK<br/>Bilateral Evidence Matrix<br/>+ Centerpiece & Word Ceiling"] --> B["WF5_ARENA (3 Blind Drafts)<br/>Spine vs Leverage vs Bench<br/>+ Order-Swapped AB/BA Judge"]
    B --> C["WF5_DEBATE (2-4 Rounds)<br/>Opposing Panel + Thornton<br/>vs Grafted Base Draft"]
    C --> D["WF5_SUBTRACT<br/>Vasquez 4-Purpose Cut<br/>+ style-gate.js"]
    D --> E["WF5_VETO (Cold Read)<br/>Okafor VETO + Reeves"]
    E --> F["WF5_RENDER<br/>Profile DOCX + inspect.js PASS<br/>+ 3-Layer Bates PDF Bundle"]
```

### `WF6` — `response-and-recalibration` (Post-Transmission Autopsy, Calibration & Closeout)
```mermaid
flowchart LR
    A["WF6_DIFF<br/>Maya Lin + Vasquez<br/>Autopsy reply/silence vs Bilateral Matrix"] --> B["WF6_CALIBRATE<br/>Thornton + Torres<br/>Score adversarial_predictions.json"]
    B --> C["WF6_GATE (Cold Read)<br/>Okafor VETO on proposed<br/>release, cure, or waiver traps"]
    C --> D["WF6_DECIDE<br/>Torres 9C Next-Move Brief<br/>(Reply WF2/WF5, Handoff WF7, or Close)"]
```

### `WF7` — `submission-and-handoff` (Multi-Doc `RepLock` Bundles & Two-Packet Counsel Transfer)
```mermaid
flowchart LR
    A["WF7_SCOPE<br/>Torres + Maya Lin<br/>Coverage Matrix & HELD quarantine"] --> B["WF7_REPLOCK<br/>Maya Lin + Vasquez<br/>Lock canonical entity/date/UBO facts"]
    B --> C["WF7_BUILD<br/>Synchronized multi-artifact<br/>drafting (Chen OFF on packets)"]
    C --> D["WF7_PARITY<br/>verifyRepresentationParity()<br/>+ Thornton Anti-Spin Audit"]
    D --> E["WF7_GATE (Cold Read)<br/>Okafor VETO + Pre/Post-Conflict<br/>Privilege Firewall"]
    E --> F["WF7_BUNDLE<br/>DOCX/PDF QA + Portal/Closing<br/>or 2-Packet Counsel Runbook"]
```

---

## 5. Dual Memory & Pertinent Law Library Lifecycle

```mermaid
flowchart LR
    DROP["Drop PDFs / DOCX / Emails<br/>matters/slug/case_files/{ours,theirs}/"] --> ING["/ingest (scripts/ingest.js)<br/>SHA-256 hash + _extracted/ text"]
    ING --> LED["matters/slug/evidence-ledger.json<br/>+ memory/review_queue.md"]
    LED --> MM["Matter-Private Memory (gitignored)<br/>agent_notes · debate_log<br/>counterparty_profile · predictions"]
    MM -->|"/promote-memory<br/>(profile/denylist.json PII firewall)"| SHARED["Repo-Shared Knowledge<br/>references/regimes/*<br/>memory/persona-heuristics.md<br/>memory/adversarial-library.md"]
```

1. **Matter-Private Memory (`matters/<slug>/memory/`, gitignored):** Preserves full continuity across Rounds 1..N of a live matter so agents never forget pruned arguments, prior admissions avoided, or counterparty counsel tactics.
2. **Repo-Shared Knowledge (`references/regimes/` + `memory/`, tracked & PII-free):** Grows cleaner and sharper with every matter after passing `lib/memory-promotion.js` (`profile/denylist.json` + email/SSN regex firewall + Principal approval).

---

## 6. Verification & Maintenance Checklist

Before sharing or updating the engine itself:

```bash
npm run sync:surfaces   # Regenerate workflow skill shims & .claude/commands/*.md
npm run sync:check      # Assert zero cross-runtime surface drift
npm run doctor          # Verify Node >=22.5, SQLite, DOCX/PDF, and seeding templates
npm run lint:repo       # Verify all 16 personas, WF*_* anchors, regimes, and zero PII leaks
npm test                # Run all 5 deterministic node --test suites
```
