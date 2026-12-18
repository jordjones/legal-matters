# Quality Standards (`protocol/quality_standards.md`)

Enforced across all matters, archetypes, and outbound or analytical deliverables. No exceptions.

---

## Zero-Tolerance Rules

### 1. Zero Unresolved Concession or Trap Flags (David Okafor, Seat 4)

No document, form answer, redline, or package ships with an unresolved `CRITICAL` or `HIGH` flag from David Okafor. Okafor holds an **un-subbable absolute veto** across three surfaces:
- **Litigation & Dispute Admissions**: Direct admissions ("we admit", "it is true that"), adopting counterparty characterizations ("technically overdue", "substantially complete"), scope surrenders ("our only objection is"), unnecessary flattery of an opponent's process, or temporal omissions that strip context from the Principal's actions.
- **Regulatory & Form Representations**: Volunteering unasked disclosures, waiving statutory safe harbors or exemptions, or contradicting prior archived filings (`final_production/`) or `profile/standing_docs/`.
- **Contractual & Privilege Traps**: Uncapped unilateral indemnities, silent IP/background-tool assignments, hidden accord-and-satisfaction or general-release language, or commingling pre-conflict screening facts with privileged work product in `WF7 --mode counsel-handoff`.

**The Clip Test**: *If opposing counsel, a hostile regulator, or counterparty deal counsel clips this sentence into a brief or audit report against the Principal, does it hurt us?* If yes, rewrite or cut.

### 2. Zero Banned AI Vocabulary (Deterministic `lib/style-gate.js` + Seat 6 Sam Reeves)

**Banned words and phrases (never use):**
`delve`, `tapestry`, `landscape` (metaphorical), `multifaceted`, `it's important to note`, `it's worth noting`, `crucially`, `notably`, `straightforward` (describing complex matters), `comprehensive` (self-describing), `robust` (outside engineering specs), `leverage` (as a verb meaning "use"), `facilitate` (where "help" or "allow" works), `utilize` (use "use"), `underscore` (meaning "emphasize"), `navigating`/`navigate` (metaphorical), `ensuring` (gerund clause opener), `a testament to`.

### 3. Zero Em or En Dashes in Prose

Em dashes and en dashes in prose are hard failures in `lib/style-gate.js`. Use a period, comma, colon, or single semicolon (at most one semicolon per sentence; never launder an em dash into a multi-semicolon chain).

### 4. Zero Transition-Word Paragraph Openers

No paragraph may open with: `Furthermore`, `Moreover`, `Additionally`, `In addition`, `Consequently`, `However`, `Nevertheless`, `Nonetheless`, or `Subsequently`. Open paragraphs with the concrete subject, fact, clause, or legal proposition.

### 5. Mandatory Evidence & Authority Pin-Citations

Every factual claim must cite a verified source in `evidence-ledger.json`, an exhibit (`Exhibit A`), or a documented entry in `matter_state.md` / `profile/standing_docs/`. Every legal proposition cited as authority must carry a verified pin-cite (`statute section`, `case + reporter/docket + pin`, `treatment_state: verified`). Unverified leads are marked `[VERIFY]` and never stated as binding law.

### 6. Single-Source Document Theme Profiles (`lib/docx-theme.js`)

All `.docx` deliverables render through `lib/docx-theme.js` and must pass `node lib/inspect.js` (`PASS` or `PASS WITH NOTES`) before PDF conversion:

| Profile Family | Doc Types | Typography & Color Standard |
|---|---|---|
| **Advocacy & Business Correspondence** (`advocacy`) | `business-letter`, `legal-notice`, `attorney-demand`, `regulatory-complaint`, `executive-escalation`, `agency-response` (+ legacy aliases) | Book Antiqua 12pt charcoal `#333333` body, Calibri bold `#1B3A5C` navy headings & table headers, `#F2F5F8` zebra rows, ragged-right alignment |
| **Formal Contracts & Instruments** (`agreement`) | `agreement`, `contract`, `release`, `resolution` | Times New Roman 12pt pure black `#000000`, justified body, centered ALL-CAPS title, bold+underlined run-in numbered section headings, plain bordered tables |
| **Analytical Memos & Form Reviews** (`memo`) | `legal-memo`, `form-review`, `strategy-brief`, `counsel-handoff` | Book Antiqua 11.5pt/12pt body, structured memo metadata header block, `#1B3A5C` navy structured risk/comparison tables |
| **Court Pleadings & Motions** (`pleading`) | `court-pleading`, `court-complaint`, `motion` | Book Antiqua / serif 12pt pure black `#000000`, double-spaced numbered paragraphs, 2-column plain-bordered caption box (no navy shading) |
| **Exhibit Indexes & Bundles** (`exhibit`) | `exhibit-index` | 1.0" top/left/right, 0.75" bottom margins, centered Calibri 11pt `#1B3A5C` exhibit headers, Master Summary Table + Analyst Summary + Bates-stamped raw frames |

---

## The Centerpiece Principle

Every persuasive, strategic, or adversarial deliverable (`WF2`, `WF3`, `WF4`, `WF5`) identifies **one centerpiece argument**: the single dispositive contradiction, contractual breach, or statutory failure that resolves the matter if it lands.
- Supporting points reinforce the centerpiece; anything below the credibility line is **deleted** (never fortified with defensive boilerplate).
- For multi-document packages (`WF7`) and form reviews (`WF1`), the counterpart to the Centerpiece Principle is **Zero Representation Drift**: every date, entity name, ownership figure, and factual statement matches verbatim across all sibling documents and prior submissions.
