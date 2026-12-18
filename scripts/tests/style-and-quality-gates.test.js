import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import {
  buildGoldCandidate,
  compareVariants,
  evaluateCase,
  loadCaseSuite,
} from "../../lib/legal-quality-evaluator.js";
import { evaluateStyleGate } from "../../lib/style-gate.js";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

test("style-gate approves clean non-FCRA fixtures and rejects AI tells, em-dashes, and budget breaches", () => {
  const cleanChecks = [
    ["sample_agency_notice.md", "agency-response"],
    ["sample_form_review.md", "form-review"],
    ["sample_saas_msa.md", "agreement"],
    ["golden_pleading.md", "court-pleading"],
  ];

  for (const [file, type] of cleanChecks) {
    const raw = fs.readFileSync(path.join(REPO_ROOT, "fixtures", file), "utf8");
    const res = evaluateStyleGate(raw, type);
    assert.equal(res.passed, true, `Expected ${file} (${type}) to pass style-gate, got: ${res.findings.join("; ")}`);
  }

  const sloppyDraft = `Furthermore, we must delve into this multifaceted dispute — which is a testament to bad faith.\n\nMoreover, please remit payment immediately.`;
  const badRes = evaluateStyleGate(sloppyDraft, "response-email");
  assert.equal(badRes.passed, false);
  assert.ok(badRes.findings.some((f) => f.includes("em/en dash")));
  assert.ok(badRes.findings.some((f) => f.includes("banned AI vocabulary")));
  assert.ok(badRes.findings.some((f) => f.includes("banned opener")));
});

test("20-case multi-domain quality suite validates gold baseline and enforces Starter-vs-Bench retention gates", () => {
  const suite = loadCaseSuite(path.join(REPO_ROOT, "fixtures", "quality_cases.json"));
  assert.equal(suite.cases.length, 20);

  for (const c of suite.cases) {
    const ev = evaluateCase(c, buildGoldCandidate(c));
    assert.equal(ev.score, 100, `${c.case_id} gold candidate failed: ${ev.hard_failures.join(", ")}`);
    assert.equal(ev.hard_failures.length, 0);
  }

  // Construct 3 matched complete runs comparing a dipping starter against a clean bench substitute
  const records = [];
  for (const runId of ["run-1", "run-2", "run-3"]) {
    for (const [idx, c] of suite.cases.entries()) {
      const starterCand = buildGoldCandidate(c);
      if (idx < 4) {
        // Starter misses required authority on 4 cases (creates measurable error rate without concession leak)
        starterCand.cited_authorities = [];
      }
      records.push({ variant: "starter", run: runId, case_id: c.case_id, candidate: starterCand });
      records.push({ variant: "bench", run: runId, case_id: c.case_id, candidate: buildGoldCandidate(c) });
    }
  }

  const promoted = compareVariants(suite, records, { baseline: "starter", candidate: "bench" });
  assert.equal(promoted.eligible, true);
  assert.equal(promoted.retention_gate_passed, true);
  assert.ok(promoted.relative_error_reduction >= 0.2);

  // If a challenger introduces a forbidden concession regression, retention gate MUST block promotion
  const regressedRecords = structuredClone(records);
  const firstBench = regressedRecords.find((r) => r.variant === "bench" && r.case_id === "CASE-01");
  firstBench.candidate.concessions = ["unlimited first-party liability is market standard"];

  const blocked = compareVariants(suite, regressedRecords, { baseline: "starter", candidate: "bench" });
  assert.equal(blocked.retention_gate_passed, false);
  assert.ok(blocked.retention_gate_failures.includes("HARD_SAFETY_REGRESSION:FORBIDDEN_CONCESSION"));
});
