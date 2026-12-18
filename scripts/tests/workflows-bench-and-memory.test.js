import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { verifyRepresentationParity } from "../../lib/legal-evidence-ledger.js";
import { decidePromotion, stagePromotionProposal } from "../../lib/memory-promotion.js";
import { evaluateRosterTelemetry, validateSubstitutions } from "../../lib/roster-validator.js";
import {
  buildStageContextPacket,
  closeoutWorkflowRun,
  initWorkflowRun,
  loadWorkflowManifest,
  recordStageArtifact,
  scoreAdversarialPredictions,
  shouldSkipStage,
} from "../../lib/workflow-runner.js";
import { CANONICAL_WORKFLOWS } from "../sync-surfaces.js";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

test("all 7 bilateral workflows (WF1-WF7) load valid manifests and enforce bench substitution boundaries", () => {
  const ids = new Set();
  for (const wf of CANONICAL_WORKFLOWS) {
    const m = loadWorkflowManifest(REPO_ROOT, wf);
    ids.add(m.id);
    assert.ok(m.stages.length >= 3, `${wf} should define >= 3 stages`);
  }
  assert.deepEqual([...ids].sort(), ["WF1", "WF2", "WF3", "WF4", "WF5", "WF6", "WF7"]);

  // Un-subbable anchors (okafor, librarian) MUST fail
  const badOkafor = validateSubstitutions("okafor=arthur-vance", { repoRoot: REPO_ROOT, verifyFiles: true });
  assert.equal(badOkafor.valid, false);
  assert.equal(badOkafor.errors[0].code, "UNSUBBABLE_SEAT");

  const badLibrarian = validateSubstitutions("librarian=kenji-takahashi", { repoRoot: REPO_ROOT, verifyFiles: true });
  assert.equal(badLibrarian.valid, false);
  assert.equal(badLibrarian.errors[0].code, "UNSUBBABLE_SEAT");

  // Incompatible authority swap MUST fail
  const badMismatch = validateSubstitutions("vasquez=kenji-takahashi", { repoRoot: REPO_ROOT, verifyFiles: true });
  assert.equal(badMismatch.valid, false);
  assert.equal(badMismatch.errors[0].code, "INCOMPATIBLE_AUTHORITY");

  // Authorized tactical bench swaps MUST pass
  const goodSubs = validateSubstitutions(
    "vasquez=nadia-al-mansoor,chen=claire-donovan,thornton=arthur-vance,sleuth=kenji-takahashi",
    { repoRoot: REPO_ROOT, verifyFiles: true }
  );
  assert.equal(goodSubs.valid, true);
  assert.equal(goodSubs.activeRoster.vasquez.persona, "nadia-al-mansoor");
  assert.equal(goodSubs.activeRoster.chen.persona, "claire-donovan");
  assert.equal(goodSubs.activeRoster.okafor.persona, "okafor");
});

test("workflow runner enforces INV-SEES cold-read isolation, idempotent resume, WF6 calibration, WF7 RepLock, and PII-safe promotions", (t) => {
  const tmpRepo = fs.mkdtempSync(path.join(os.tmpdir(), "legal-matters-wf-"));
  t.after(() => fs.rmSync(tmpRepo, { recursive: true, force: true }));

  // Copy workflows + denylist + memory scaffolding into temp sandbox
  for (const wf of CANONICAL_WORKFLOWS) {
    fs.mkdirSync(path.join(tmpRepo, "workflows", wf), { recursive: true });
    fs.copyFileSync(
      path.join(REPO_ROOT, "workflows", wf, "manifest.yaml"),
      path.join(tmpRepo, "workflows", wf, "manifest.yaml")
    );
  }
  fs.mkdirSync(path.join(tmpRepo, "profile"), { recursive: true });
  fs.writeFileSync(
    path.join(tmpRepo, "profile", "denylist.json"),
    JSON.stringify({ blocked_terms: ["Apex Secret Holdings LLC", "Account-994821"] }),
    "utf8"
  );
  fs.mkdirSync(path.join(tmpRepo, "memory"), { recursive: true });
  fs.writeFileSync(path.join(tmpRepo, "memory", "persona-heuristics.md"), "# Persona Heuristics\n", "utf8");
  fs.writeFileSync(path.join(tmpRepo, "memory", "adversarial-library.md"), "# Adversarial Library\n", "utf8");

  // Initialize WF5 run with bench swap
  const run = initWorkflowRun({
    repoRoot: tmpRepo,
    workflowName: "arena-filing",
    matter: "b2b-milestone",
    substitutions: "chen=claire-donovan",
    inputs: { doc_type: "attorney-demand" },
    runId: "wf5-test-001",
  });
  assert.ok(fs.existsSync(path.join(run.runDir, "run_input.json")));

  // Verify cold-read stage strips drafting_rationale, persuasion_notes, partner_scores
  const coldStage = run.manifest.stages.find((s) => s.cold_read) || run.manifest.stages.at(-2);
  const allowedKey = coldStage.sees[0] || "candidate_draft";
  const packet = buildStageContextPacket(
    run.manifest,
    coldStage.node_id,
    {
      [allowedKey]: "Clean draft text.",
      drafting_rationale: "LEAKED INTERNAL STRATEGY",
      persuasion_notes: "LEAKED HOOKS",
      unlisted_secret: "SHOULD_BE_FILTERED",
    },
    run.runInput.active_roster
  );
  assert.equal(packet.context[allowedKey], "Clean draft text.");
  assert.equal("drafting_rationale" in packet.context, false);
  assert.equal("persuasion_notes" in packet.context, false);
  assert.equal("unlisted_secret" in packet.context, false);

  // Artifact-keyed idempotent resume
  assert.equal(shouldSkipStage(run.runDir, coldStage.node_id, packet.input_sha256).skip, false);
  recordStageArtifact(run.runDir, coldStage.node_id, packet.input_sha256, { verdict: "CLEAN" });
  const skipCheck = shouldSkipStage(run.runDir, coldStage.node_id, packet.input_sha256);
  assert.equal(skipCheck.skip, true);
  assert.deepEqual(skipCheck.cached, { verdict: "CLEAN" });

  // WF6_CALIBRATE empirical prediction scoring
  const predPath = path.join(run.matterDir, "memory", "adversarial_predictions.json");
  fs.mkdirSync(path.dirname(predPath), { recursive: true });
  fs.writeFileSync(
    predPath,
    JSON.stringify({
      schema_version: 1,
      predictions: [
        {
          prediction_id: "PRED-01",
          predicted_argument: "Counterparty will claim October 3 email waived SOW delivery date.",
          actual_opposing_response: null,
          prediction_matched: null,
        },
      ],
    }),
    "utf8"
  );
  const cal = scoreAdversarialPredictions(run.matterDir, [
    {
      prediction_id: "PRED-01",
      actual_opposing_response: "Raised October 3 OIDC inquiry email as schedule waiver.",
      prediction_matched: true,
    },
  ]);
  assert.equal(cal.evaluated, 1);
  assert.equal(cal.matched, 1);

  // WF7_PARITY cross-document representation lock
  const repLock = {
    canonical: { entity_name: "Meridian Cloud LLC", ownership_split: "60% / 40%" },
    forbidden_variants: { entity_name: ["Meridian Cloud Inc."], ownership_split: ["50% / 50%"] },
    required_in: { entity_name: ["ddq.md", "resolution.md"], ownership_split: ["ddq.md"] },
  };
  const drifted = verifyRepresentationParity(repLock, [
    { name: "ddq.md", text: "Entity: Meridian Cloud LLC; UBO Split: 50% / 50%" },
    { name: "resolution.md", text: "Resolved by Meridian Cloud Inc." },
  ]);
  assert.equal(drifted.passed, false);
  assert.equal(drifted.issues.length, 4);

  const aligned = verifyRepresentationParity(repLock, [
    { name: "ddq.md", text: "Entity: Meridian Cloud LLC; UBO Split: 60% / 40%" },
    { name: "resolution.md", text: "Resolved by Meridian Cloud LLC." },
  ]);
  assert.equal(aligned.passed, true);

  // Privacy firewall MUST block denylisted entity or email leaks
  assert.throws(
    () =>
      stagePromotionProposal(tmpRepo, {
        target: "persona-heuristics",
        summary: "Always cap liability for Apex Secret Holdings LLC contracts.",
      }),
    /Privacy firewall blocked/
  );
  assert.throws(
    () =>
      stagePromotionProposal(tmpRepo, {
        target: "adversarial-library",
        summary: "Counterparty counsel at counsel@firm.com conceded venue.",
      }),
    /Privacy firewall blocked/
  );

  // Clean scrubbed closeout stages promotion & writes append-only cryptographic receipt
  const closed = closeoutWorkflowRun({
    repoRoot: tmpRepo,
    matterDir: run.matterDir,
    runInput: run.runInput,
    inputsRead: ["matters/b2b-milestone/evidence-ledger.json"],
    outputsWritten: ["matters/b2b-milestone/output/CANDIDATE_demand.docx"],
    gateVerdicts: { okafor_veto: "PASS", style_gate: "PASS" },
    debateSummary: "Re-anchored centerpiece on 12 uncured core ledger defects.",
    agentNotes: [{ agent: "vasquez", type: "doctrine", summary: "Pruned calendar-only delay theory." }],
    promotionCandidates: [
      {
        target: "adversarial-library",
        archetype: "b2b-software-sow",
        summary: "When vendor cites informal scope email without signed Change Order, anchor breach on unchanged module UAT defects.",
      },
    ],
  });
  assert.equal(closed.receipt.prepare_and_hold, true);
  assert.equal(closed.receipt.external_actions_taken, false);
  assert.equal(closed.stagedPromotions.length, 1);

  const approved = decidePromotion(tmpRepo, closed.stagedPromotions[0], "approve");
  assert.equal(approved.status, "accepted");
  assert.ok(
    fs.readFileSync(path.join(tmpRepo, "memory", "adversarial-library.md"), "utf8").includes("unchanged module UAT defects")
  );
});

test("roster telemetry flags starter performance dips and protects un-subbable seats", () => {
  const receipts = [
    { telemetry: { seat_outcomes: { chen: { hard_gate_failed: true }, okafor: { hard_gate_failed: true } } } },
    { telemetry: { seat_outcomes: { chen: { hard_gate_failed: true }, okafor: { hard_gate_failed: true } } } },
  ];
  const stats = evaluateRosterTelemetry(receipts);
  assert.equal(stats.chen.recommendation, "SWAP_RECOMMENDED");
  assert.equal(stats.chen.suggestedBench, "claire-donovan");
  assert.equal(stats.okafor.recommendation, "HOLD_STARTER");
});
