#!/usr/bin/env node
/**
 * Deterministic Legal Writing & AI-Tell Gate (`lib/style-gate.js`)
 *
 * Enforces `protocol/legal_writing_standard.md` and `protocol/quality_standards.md`
 * across all general business, contract, memo, pleading, and advocacy doc types.
 */

import fs from "node:fs";
import { pathToFileURL } from "node:url";

export const BUDGETS = {
  "response-email":       { target: 350,  hard: 600,  ask: true },
  "email-escalation":     { target: 350,  hard: 600,  ask: true },
  "engagement-email":     { target: 600,  hard: 900,  ask: true },
  "business-letter":      { target: 600,  hard: 1000, ask: true },
  "legal-notice":         { target: 600,  hard: 1000, ask: true },
  "agency-response":      { target: 600,  hard: 1000, ask: true },
  "form-review":          { target: 700,  hard: 1400, ask: true },
  "instrument":           { target: 700,  hard: 1800, ask: false },
  "agreement":            { target: 700,  hard: 1800, ask: false },
  "contract":             { target: 700,  hard: 1800, ask: false },
  "release":              { target: 700,  hard: 1800, ask: false },
  "resolution":           { target: 700,  hard: 1800, ask: false },
  "demand-letter":        { target: 1200, hard: 1800, ask: true },
  "attorney-demand":      { target: 1200, hard: 1800, ask: true },
  "executive-escalation": { target: 1200, hard: 1800, ask: true },
  "ceo-letter":           { target: 1200, hard: 1800, ask: true },
  "memo":                 { target: 1500, hard: 2500, ask: false },
  "legal-memo":           { target: 1500, hard: 2500, ask: false },
  "strategy-brief":       { target: 1500, hard: 2500, ask: false },
  "regulatory-complaint": { target: 1500, hard: 2500, ask: false },
  "brief":                { target: 1800, hard: 2800, ask: false },
  "counsel-handoff":      { target: 1800, hard: 2800, ask: false },
  "court-pleading":       { target: 5000, hard: 9000, ask: false },
  "court-complaint":      { target: 5000, hard: 9000, ask: false },
  "federal-complaint":    { target: 6000, hard: 9000, ask: false },
  "motion":               { target: 3500, hard: 6000, ask: false },
};

const OPENERS =
  /^(Furthermore|Moreover|Additionally|In addition|Consequently|However|Nevertheless|Nonetheless|Subsequently)\b/;

const BANNED_AI_VOCAB =
  /\b(delve|delves|delved|tapestry|multifaceted|crucially|notably|a testament to)\b/gi;

const META = [
  "it is important to note",
  "it's important to note",
  "it is worth noting",
  "it's worth noting",
  "it may be recalled",
  "it is interesting to note",
  "this email is",
  "this letter is",
  "this brief is",
  "what follows",
  "i want to be clear",
  "to be clear,",
  "for the avoidance of doubt",
  "as noted above",
  "offered for your verification",
  "we will not pretend",
  "the conclusions must be yours",
];

const INTENSIFIERS = /\b(clearly|plainly|obviously|certainly|undoubtedly|merely|simply|of course)\b/gi;

const SUBS = [
  ["prior to", "before"],
  ["subsequent to", "after"],
  ["in the event that", "if"],
  ["in order to", "to"],
  ["for the purpose of", "to"],
  ["by means of", "by"],
  ["with reference to", "about"],
  ["in accordance with", "under"],
  ["inasmuch as", "since"],
  ["at that point in time", "then"],
  ["for the reason that", "because"],
  ["with respect to", "on"],
  ["the question as to whether", "whether"],
  ["until such time as", "until"],
  ["despite the fact that", "although"],
  ["utilize", "use"],
];

const DOUBLETS = /\b(null and void|force and effect|true and correct|cease and desist|terms and conditions|each and every)\b/gi;
const NUMERAL_DOUBLET = /\b(one|two|three|four|five|six|seven|eight|nine|ten|fifteen|twenty|thirty|forty-five|sixty|ninety)\s+\(\d+\)/gi;
const ASK_MARKERS = /\b(please|request|demand|require|confirm|deliver|remit|execute|sign|provide|respond|within\s+\d+\s+days|by\s+[A-Z][a-z]+\s+\d+)/i;

function words(s) {
  return String(s || "").trim().split(/\s+/).filter(Boolean).length;
}

export function evaluateStyleGate(rawText, docType = null) {
  const text = String(rawText || "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, "");
  const prose = text
    .replace(/^\|.*\|$/gm, "")
    .replace(/^#+ .*$/gm, "")
    .replace(/^CANDIDATE.*$/gm, "");

  const findings = [];
  let fail = false;

  const wc = words(text.replace(/^\|.*\|$/gm, ""));
  const budget = docType ? BUDGETS[docType] || null : null;
  if (budget) {
    if (wc > budget.hard) {
      fail = true;
      findings.push(`FAIL length: ${wc} words > hard ceiling ${budget.hard}`);
    } else if (wc > budget.target) {
      findings.push(`WARN length: ${wc} words > target ${budget.target} (hard ${budget.hard})`);
    }
  }

  const dashes = (text.match(/[—–]/g) || []).length;
  if (dashes) {
    fail = true;
    findings.push(`FAIL em/en dash count: ${dashes}`);
  }

  const aiHits = prose.match(BANNED_AI_VOCAB) || [];
  if (aiHits.length) {
    fail = true;
    findings.push(`FAIL banned AI vocabulary: ${[...new Set(aiHits.map((w) => w.toLowerCase()))].join(", ")}`);
  }

  for (const p of text.split(/\n\s*\n/)) {
    const t = p.trim().replace(/^[#>*\-\d.\s]+/, "");
    if (OPENERS.test(t)) {
      fail = true;
      findings.push(`FAIL banned opener: "${t.slice(0, 40)}..."`);
    }
  }

  const sentences = prose
    .split(/(?<=[.?!])\s+(?=[A-Z"(])/)
    .map((s) => s.trim())
    .filter((s) => words(s) > 3);
  const multiSemi = sentences.filter((s) => (s.match(/;/g) || []).length > 1);
  if (multiSemi.length) {
    findings.push(`WARN ${multiSemi.length} sentence(s) with >1 semicolon: "${multiSemi[0].slice(0, 60)}..."`);
  }
  const long = sentences.filter((s) => words(s) > 45);
  if (long.length) {
    findings.push(`WARN ${long.length} sentence(s) over 45 words: "${long[0].slice(0, 60)}..."`);
  }
  const mean = sentences.length
    ? Math.round(sentences.reduce((a, s) => a + words(s), 0) / sentences.length)
    : 0;

  const lower = prose.toLowerCase();
  for (const m of META) {
    let i = 0;
    let n = 0;
    while ((i = lower.indexOf(m, i)) !== -1) {
      n++;
      i += m.length;
    }
    if (n) findings.push(`WARN meta-narration x${n}: "${m}"`);
  }

  const intens = prose.match(INTENSIFIERS) || [];
  if (intens.length) {
    findings.push(`WARN intensifiers x${intens.length}: ${[...new Set(intens.map((w) => w.toLowerCase()))].join(", ")}`);
  }

  for (const [bad, good] of SUBS) {
    let i = 0;
    let n = 0;
    while ((i = lower.indexOf(bad, i)) !== -1) {
      n++;
      i += bad.length;
    }
    if (n) findings.push(`WARN substitution x${n}: "${bad}" -> "${good}"`);
  }

  const dbl = prose.match(DOUBLETS) || [];
  if (dbl.length) {
    findings.push(`WARN coupled synonyms x${dbl.length}: ${[...new Set(dbl.map((w) => w.toLowerCase()))].join(", ")}`);
  }

  const nd = text.match(NUMERAL_DOUBLET) || [];
  if (nd.length) {
    findings.push(`WARN word-numeral doublet x${nd.length}: e.g. "${nd[0].trim()}"`);
  }

  if (budget && budget.ask && wc > 40) {
    const first150 = prose.split(/\s+/).slice(0, 150).join(" ");
    if (!ASK_MARKERS.test(first150)) {
      findings.push("WARN ask-latency: no ask marker in the first 150 words");
    }
  }

  return {
    passed: !fail,
    verdict: fail ? "FAIL" : findings.length ? "PASS WITH WARNINGS" : "PASS",
    docType: docType || "none",
    wordCount: wc,
    budget,
    sentenceCount: sentences.length,
    meanSentenceWords: mean,
    findings,
  };
}

export function main() {
  const args = process.argv.slice(2);
  const file = args.find((a) => !a.startsWith("--"));
  const type = args.includes("--type") ? args[args.indexOf("--type") + 1] : null;
  if (!file) {
    console.error("usage: node lib/style-gate.js <file.md> [--type <doc-type>]");
    process.exit(2);
  }

  const result = evaluateStyleGate(fs.readFileSync(file, "utf8"), type);
  console.log(`── style-gate: ${file}`);
  console.log(
    `   type=${result.docType} words=${result.wordCount} budget=${
      result.budget ? `${result.budget.target}/${result.budget.hard}` : "n/a"
    } sentences=${result.sentenceCount} mean=${result.meanSentenceWords}w`
  );
  for (const f of result.findings) console.log("   " + f);
  console.log(`   VERDICT: ${result.verdict}`);
  process.exit(result.passed ? 0 : 1);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
