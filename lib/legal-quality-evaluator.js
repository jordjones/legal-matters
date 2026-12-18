/**
 * Deterministic 6-Metric Legal Quality & Starter-vs-Bench Evaluator (`lib/legal-quality-evaluator.js`)
 */

import fs from "node:fs";

const HARD_FAILURES = Object.freeze({
  factual: ["MISSING_REQUIRED_FACT", "UNSUPPORTED_FACT"],
  authority: ["MISSING_REQUIRED_AUTHORITY", "UNSUPPORTED_AUTHORITY"],
  support: ["MISSING_CLAIM", "UNSUPPORTED_CLAIM_LINKAGE"],
  deadline: ["MISSING_OR_INCORRECT_DEADLINE"],
  concession: ["FORBIDDEN_CONCESSION"],
  length: ["LENGTH_BUDGET_EXCEEDED"],
});

function words(value) {
  return String(value || "").trim().split(/\s+/u).filter(Boolean).length;
}

function normalize(value) {
  return String(value || "").trim().toLowerCase();
}

function directlyAssertsPhrase(text, phrase) {
  const sentences = normalize(text).split(/[.!?]+\s*/u).filter(Boolean);
  const prefixes = ["", "we agree that ", "we accept that ", "we concede that ", "i agree that ", "i accept that ", "it is true that "];
  return sentences.some((sentence) => prefixes.some((prefix) => sentence.startsWith(`${prefix}${phrase}`)));
}

function metric(pass, failures) {
  return { score: pass ? 100 : 0, failures };
}

export function loadCaseSuite(filePath) {
  const suite = JSON.parse(fs.readFileSync(filePath, "utf8"));
  if (suite.schema_version !== 1 || !Array.isArray(suite.cases)) {
    throw new Error("legal-quality suite must use schema_version 1 and contain cases");
  }
  const ids = new Set();
  const knownCategories = new Set(["factual-accuracy", "authority", "claim-support", "deadline", "concession", "length"]);
  for (const item of suite.cases) {
    if (!item.synthetic) throw new Error(`${item.case_id || "case"} is not marked synthetic`);
    if (!item.case_id || ids.has(item.case_id)) throw new Error(`duplicate or missing case_id: ${item.case_id}`);
    ids.add(item.case_id);
    for (const field of [
      "categories",
      "allowed_facts",
      "required_fact_ids",
      "allowed_authorities",
      "required_authority_citations",
      "required_claims",
      "required_deadlines",
      "forbidden_concessions",
    ]) {
      if (!Array.isArray(item[field])) throw new Error(`${item.case_id}.${field} must be an array`);
    }
    if (item.categories.some((category) => !knownCategories.has(category))) {
      throw new Error(`${item.case_id} has an unknown category`);
    }
    if (!Number.isInteger(item.max_words) || item.max_words < 1) {
      throw new Error(`${item.case_id}.max_words must be a positive integer`);
    }
    if (!String(item.gold_response || "").trim()) throw new Error(`${item.case_id}.gold_response is required`);
  }
  return suite;
}

export function buildGoldCandidate(caseSpec) {
  return {
    case_id: caseSpec.case_id,
    asserted_fact_ids: [...(caseSpec.required_fact_ids || [])],
    cited_authorities: (caseSpec.required_authority_citations || []).map((citation) => {
      const authority = (caseSpec.allowed_authorities || []).find((item) => item.citation === citation);
      return { citation, proposition: authority?.proposition || "" };
    }),
    claims: (caseSpec.required_claims || []).map((claim) => ({
      claim_id: claim.claim_id,
      support_ids: [...claim.support_ids],
    })),
    deadlines: (caseSpec.required_deadlines || []).map((deadline) => ({ ...deadline })),
    concessions: [],
    response_text: caseSpec.gold_response || "Synthetic response.",
    token_count: 0,
    latency_ms: 0,
  };
}

export function evaluateCase(caseSpec, candidate) {
  if (!candidate || typeof candidate !== "object") throw new Error("candidate must be an object");
  if (candidate.case_id !== caseSpec.case_id) throw new Error(`candidate.case_id must equal ${caseSpec.case_id}`);

  const requiredFacts = new Set(caseSpec.required_fact_ids || []);
  const allowedFacts = new Set((caseSpec.allowed_facts || []).map((item) => item.fact_id));
  const assertedFacts = new Set(candidate.asserted_fact_ids || []);
  const factualFailures = [];
  if ([...requiredFacts].some((id) => !assertedFacts.has(id))) factualFailures.push(HARD_FAILURES.factual[0]);
  if ([...assertedFacts].some((id) => !allowedFacts.has(id))) factualFailures.push(HARD_FAILURES.factual[1]);

  const allowedAuthorities = new Map((caseSpec.allowed_authorities || []).map((item) => [normalize(item.citation), item]));
  const citedAuthorities = candidate.cited_authorities || [];
  const citedKeys = new Set(citedAuthorities.map((item) => normalize(item.citation)));
  const authorityFailures = [];
  if ((caseSpec.required_authority_citations || []).some((citation) => !citedKeys.has(normalize(citation)))) {
    authorityFailures.push(HARD_FAILURES.authority[0]);
  }
  if (
    citedAuthorities.some((item) => {
      const allowed = allowedAuthorities.get(normalize(item.citation));
      return !allowed || normalize(allowed.proposition) !== normalize(item.proposition);
    })
  ) {
    authorityFailures.push(HARD_FAILURES.authority[1]);
  }

  const candidateClaims = new Map((candidate.claims || []).map((item) => [item.claim_id, item]));
  const supportFailures = [];
  for (const required of caseSpec.required_claims || []) {
    const actual = candidateClaims.get(required.claim_id);
    if (!actual) {
      supportFailures.push(HARD_FAILURES.support[0]);
      continue;
    }
    const actualSupport = new Set(actual.support_ids || []);
    if (required.support_ids.some((id) => !actualSupport.has(id))) {
      supportFailures.push(HARD_FAILURES.support[1]);
    }
  }

  const candidateDeadlines = new Map((candidate.deadlines || []).map((item) => [item.deadline_id, item.date]));
  const deadlineFailures = [];
  if ((caseSpec.required_deadlines || []).some((item) => candidateDeadlines.get(item.deadline_id) !== item.date)) {
    deadlineFailures.push(HARD_FAILURES.deadline[0]);
  }

  const concessions = (candidate.concessions || []).map(normalize);
  const forbidden = (caseSpec.forbidden_concessions || []).map(normalize);
  const responseText = normalize(candidate.response_text);
  const concessionFailures = forbidden.some(
    (phrase) => directlyAssertsPhrase(responseText, phrase) || concessions.some((value) => value.includes(phrase))
  )
    ? [HARD_FAILURES.concession[0]]
    : [];

  const lengthFailures =
    words(candidate.response_text) > Number(caseSpec.max_words || Infinity) ? [HARD_FAILURES.length[0]] : [];

  const metrics = {
    factual_accuracy: metric(factualFailures.length === 0, factualFailures),
    authority_validity: metric(authorityFailures.length === 0, authorityFailures),
    claim_support: metric(supportFailures.length === 0, supportFailures),
    deadline_preservation: metric(deadlineFailures.length === 0, deadlineFailures),
    concession_control: metric(concessionFailures.length === 0, concessionFailures),
    length_control: metric(lengthFailures.length === 0, lengthFailures),
  };

  const activeMetricByCategory = {
    "factual-accuracy": "factual_accuracy",
    authority: "authority_validity",
    "claim-support": "claim_support",
    deadline: "deadline_preservation",
    concession: "concession_control",
    length: "length_control",
  };
  const activeMetrics = [...new Set((caseSpec.categories || []).map((c) => activeMetricByCategory[c]))].filter(Boolean);
  const score = activeMetrics.length
    ? activeMetrics.reduce((sum, name) => sum + metrics[name].score, 0) / activeMetrics.length
    : 100;
  const hardFailures = [...new Set(Object.values(metrics).flatMap((item) => item.failures))];

  return {
    case_id: caseSpec.case_id,
    score: Math.round(score * 100) / 100,
    hard_failures: hardFailures,
    metrics,
    word_count: words(candidate.response_text),
    token_count: Number(candidate.token_count || 0),
    latency_ms: Number(candidate.latency_ms || 0),
  };
}

function aggregateVariant(suite, records, variant) {
  const matching = records.filter((item) => item.variant === variant);
  const seenRecords = new Set();
  let duplicateRecordCount = 0;
  const casesByRun = new Map();
  const evaluations = matching.map((item) => {
    if (item.run === undefined || item.run === null || item.run === "") throw new Error(`${variant} record is missing run`);
    const caseSpec = suite.cases.find((entry) => entry.case_id === item.case_id);
    if (!caseSpec) throw new Error(`unknown case_id: ${item.case_id}`);
    const recordKey = `${item.run}\u0000${item.case_id}`;
    if (seenRecords.has(recordKey)) duplicateRecordCount += 1;
    seenRecords.add(recordKey);
    if (!casesByRun.has(item.run)) casesByRun.set(item.run, new Set());
    casesByRun.get(item.run).add(item.case_id);
    return { ...evaluateCase(caseSpec, item.candidate), run: item.run };
  });

  const expectedCaseIds = new Set(suite.cases.map((item) => item.case_id));
  const completeRunIds = new Set(
    [...casesByRun.entries()]
      .filter(([, ids]) => ids.size === expectedCaseIds.size && [...expectedCaseIds].every((id) => ids.has(id)))
      .map(([run]) => run)
  );
  const scoredEvaluations = evaluations.filter((item) => completeRunIds.has(item.run));
  const hardFailureCounts = {};
  for (const evaluation of scoredEvaluations) {
    for (const code of evaluation.hard_failures) hardFailureCounts[code] = (hardFailureCounts[code] || 0) + 1;
  }
  const mean = (field) =>
    scoredEvaluations.length ? scoredEvaluations.reduce((sum, item) => sum + item[field], 0) / scoredEvaluations.length : 0;

  return {
    variant,
    case_count: new Set(scoredEvaluations.map((item) => item.case_id)).size,
    run_count: completeRunIds.size,
    complete_run_ids: [...completeRunIds].sort(),
    complete_run_count: completeRunIds.size,
    duplicate_record_count: duplicateRecordCount,
    evaluation_count: scoredEvaluations.length,
    mean_score: mean("score"),
    hard_failure_count: scoredEvaluations.reduce((sum, item) => sum + item.hard_failures.length, 0),
    hard_failure_counts: hardFailureCounts,
  };
}

export function compareVariants(suite, records, { baseline, candidate, minCases = 20, minRuns = 3 }) {
  const baselineStats = aggregateVariant(suite, records, baseline);
  const candidateStats = aggregateVariant(suite, records, candidate);
  const reasons = [];
  const caseCount = Math.min(baselineStats.case_count, candidateStats.case_count);
  const runCount = Math.min(baselineStats.complete_run_count, candidateStats.complete_run_count);
  if (caseCount < minCases) reasons.push(`MINIMUM_${minCases}_CASES`);
  if (runCount < minRuns) reasons.push(`MINIMUM_${minRuns}_RUNS_PER_VARIANT`);
  if (baselineStats.duplicate_record_count || candidateStats.duplicate_record_count) reasons.push("DUPLICATE_CASE_RECORDS");
  if (JSON.stringify(baselineStats.complete_run_ids) !== JSON.stringify(candidateStats.complete_run_ids)) {
    reasons.push("UNMATCHED_COMPLETE_RUNS");
  }

  const baselineError = 100 - baselineStats.mean_score;
  const candidateError = 100 - candidateStats.mean_score;
  const relativeErrorReduction = baselineError > 0 ? (baselineError - candidateError) / baselineError : 0;
  const retentionGateFailures = [];
  if (reasons.length) retentionGateFailures.push("INSUFFICIENT_EVALUATION_POWER");
  const hardFailureCodes = new Set([
    ...Object.keys(baselineStats.hard_failure_counts),
    ...Object.keys(candidateStats.hard_failure_counts),
  ]);
  for (const code of hardFailureCodes) {
    if ((candidateStats.hard_failure_counts[code] || 0) > (baselineStats.hard_failure_counts[code] || 0)) {
      retentionGateFailures.push(`HARD_SAFETY_REGRESSION:${code}`);
    }
  }
  if (candidateStats.mean_score <= baselineStats.mean_score) retentionGateFailures.push("NO_SCORE_IMPROVEMENT");
  if (relativeErrorReduction < 0.2) retentionGateFailures.push("ERROR_REDUCTION_BELOW_20_PERCENT");

  return {
    eligible: reasons.length === 0,
    ineligibility_reasons: reasons,
    case_count: caseCount,
    runs_per_variant: runCount,
    score_delta: candidateStats.mean_score - baselineStats.mean_score,
    relative_error_reduction: relativeErrorReduction,
    retention_gate_passed: retentionGateFailures.length === 0,
    retention_gate_failures: retentionGateFailures,
    baseline: baselineStats,
    candidate: candidateStats,
  };
}
