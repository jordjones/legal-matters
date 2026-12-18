#!/usr/bin/env node
/**
 * 6-Metric Legal Quality & Starter-vs-Bench CLI Runner (`scripts/evaluate_legal_quality.js`)
 *
 * Usage:
 *   node scripts/evaluate_legal_quality.js [--suite fixtures/quality_cases.json] --self-check
 *   node scripts/evaluate_legal_quality.js --suite fixtures/quality_cases.json --compare <records.json> --baseline starter --candidate bench
 */

import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { buildGoldCandidate, compareVariants, evaluateCase, loadCaseSuite } from "../lib/legal-quality-evaluator.js";

function getFlag(args, name, fallback = null) {
  const idx = args.indexOf(name);
  return idx !== -1 && args[idx + 1] ? args[idx + 1] : fallback;
}

export function main(argv = process.argv.slice(2)) {
  const suitePath = path.resolve(getFlag(argv, "--suite", "fixtures/quality_cases.json"));
  const suite = loadCaseSuite(suitePath);

  if (argv.includes("--compare")) {
    const recordsPath = path.resolve(getFlag(argv, "--compare"));
    const baseline = getFlag(argv, "--baseline", "starter");
    const candidate = getFlag(argv, "--candidate", "bench");
    const minCases = Number(getFlag(argv, "--min-cases", "20"));
    const minRuns = Number(getFlag(argv, "--min-runs", "3"));
    const records = JSON.parse(fs.readFileSync(recordsPath, "utf8"));
    const report = compareVariants(suite, records, { baseline, candidate, minCases, minRuns });
    console.log(JSON.stringify(report, null, 2));
    if (!report.retention_gate_passed && !argv.includes("--allow-gate-fail")) {
      process.exit(1);
    }
    return;
  }

  // Default / --self-check: verify gold candidates across all synthetic cases
  const results = suite.cases.map((c) => evaluateCase(c, buildGoldCandidate(c)));
  const totalFailures = results.reduce((sum, r) => sum + r.hard_failures.length, 0);
  const meanScore = results.reduce((sum, r) => sum + r.score, 0) / (results.length || 1);
  console.log(
    `Evaluated ${results.length} synthetic legal-quality cases: mean_score=${meanScore.toFixed(2)}, hard_failures=${totalFailures}`
  );
  if (totalFailures > 0 || meanScore < 100) {
    process.exit(1);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
