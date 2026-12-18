# Legal Writing Standard (`protocol/legal_writing_standard.md`)

Deterministic checker: `node lib/style-gate.js <file.md> --type <doc-type>`. Supplements `protocol/quality_standards.md`; where register rules differ by document class, §4 below governs.

---

## 1. Word Budgets (Target / Hard Ceiling)

| Doc Type (`--type`) | Target Words | Hard Ceiling | Ask-First (`<150w`)? | Anchor |
|---|---:|---:|:---:|---|
| `response-email` / `email-escalation` | 350 | 600 | Yes | Partner transmittal norm |
| `business-letter` / `legal-notice` / `agency-response` | 600 | 1,000 | Yes | Concise commercial notice |
| `form-review` | 700 | 1,400 | Yes | Field-by-field trap & answer brief |
| `agreement` / `contract` / `instrument` | 700 | 1,800 | No | Single-obligation MSCD instrument |
| `attorney-demand` / `demand-letter` / `executive-escalation` | 1,200 | 1,800 | Yes | Focused pre-suit / executive demand |
| `legal-memo` / `strategy-brief` / `regulatory-complaint` | 1,500 | 2,500 | No | Analytical memo / agency narrative |
| `brief` / `counsel-handoff` | 1,800 | 2,800 | No | Partner-grade brief / transfer dossier |
| `court-pleading` / `court-complaint` / `motion` | 5,000 | 9,000 | No | Federal / state pleading ceiling |

Budgets are locked before drafting (`WF2_FACTLOCK`, `WF5_LOCK`). Review and debate rounds are **budget-neutral**: adding `N` words requires naming `N` words to cut. Exceeding the hard ceiling fails `lib/style-gate.js`.

---

## 2. Ten Mechanical Sentence & Structure Rules

1. **One main thought per sentence.** At most **one semicolon** per sentence. Replace banned em dashes with periods or clauses, never semicolon chains.
2. **Sentence length:** Flag sentences over **45 words**; target mean sentence length **under 22 words**.
3. **Asks first:** Every letter, notice, email, or demand states the concrete request, actor, and deadline within the **first 150 words**. Chronology and background follow.
4. **Zero meta-narration:** Never write `"This letter is to inform you"`, `"what follows is"`, `"this brief carries"`, or `"for the avoidance of doubt"`.
5. **Zero performative candor:** Avoid `"to be clear"`, `"we will not pretend"`, or `"it is important to note"`.
6. **Zero gratuitous intensifiers:** Cut `clearly`, `plainly`, `obviously`, `certainly`, `undoubtedly`, `merely`, `simply`, `of course`.
7. **Wydick plain-English substitutions:** `prior to` -> `before`; `subsequent to` -> `after`; `in the event that` -> `if`; `in order to` -> `to`; `pursuant to` / `in accordance with` -> `under`; `with respect to` -> `on`; eliminate coupled synonyms (`null and void`, `force and effect`, `true and correct`).
8. **Zero word-numeral doublets:** Write `30 days`, never `thirty (30) days`.
9. **Quote once, then apply:** Never quote a contract clause or statute and immediately paraphrase the same language.
10. **One statement per obligation:** In contracts and redlines (`agreement` profile / Bench `B2 Nadia Al-Mansoor`), state each obligation once using consistent capitalized defined terms; never vary synonyms for a defined term.

---

## 3. The Four-Purpose Subtraction Pass

Before final veto (`WF2_FINAL`, `WF5_SUBTRACT`), every sentence must pass Elena Vasquez's four-purpose test (enforced aggressively when Bench `B1 Claire Donovan` is active):
1. Establishes a governing legal or contractual standard;
2. States a verified, source-cited material fact;
3. Applies fact to standard (or answers a surviving opposing counterargument once); or
4. States an actionable conclusion, remedy, or deadline.

Any sentence that does none of these four jobs—or repeats a rule already stated earlier in the document—is **cut**.

---

## 4. Register Routing & Rule Scoping

| Document Class | Register Owner | Scoped Adjustments |
|---|---|---|
| **Contracts, redlines, pleadings, legal memos, `WF7` packets & counsel handoffs** | Counsel Register (`vasquez`, `B1 claire-donovan`, `B2 nadia-al-mansoor`) | Strict defined-term repetition is **required** (synonym variation for a defined term is a defect); human narrative beats are OFF. |
| **Principal-signed letters, commercial negotiations, agency narratives** | Principal Voice (`3_principal_voice` reading `profile/voice/`) | Uses the Principal's calibrated cadence and grounded proportionality facts while obeying Rules 1–4, 7–8, and Okafor's veto. |

Okafor's protective context attaches **once** at first mention of a sensitive fact and is cross-referenced thereafter, preventing defensive bloat while preserving 100% concession safety.
