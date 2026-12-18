/**
 * Append-Only Cryptographic Run Receipts (`lib/run-receipts.js`)
 *
 * Enforces `INV-RECEIPT` & `INV-HOLD` from `protocol/control_invariants.md`.
 * Zero external Obsidian paths; receipts live inside `matters/<matter>/runs/<run_id>/`.
 */

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const MEMORY_OUTCOMES = new Set(["matter_memory_updated", "queued_for_promotion", "skipped_with_reason", "none"]);

export function createRunReceipt({
  runId,
  matter,
  workflowId,
  workflowName,
  mode = "default",
  activeRoster = {},
  substitutions = [],
  inputsRead = [],
  outputsWritten = [],
  gateVerdicts = {},
  seesIsolationVerified = true,
  memoryOutcome = "matter_memory_updated",
  promotionCandidates = [],
  telemetry = {},
}) {
  if (!runId || !workflowId || !workflowName) {
    throw new Error("createRunReceipt requires runId, workflowId, and workflowName");
  }
  if (!MEMORY_OUTCOMES.has(memoryOutcome)) {
    throw new Error(`Invalid memoryOutcome: ${memoryOutcome}`);
  }

  const receipt = {
    schema_version: "2.1",
    run_id: runId,
    timestamp: new Date().toISOString(),
    matter: matter || "matterless",
    workflow_id: workflowId,
    workflow_name: workflowName,
    mode,
    prepare_and_hold: true,
    external_actions_taken: false,
    sees_isolation_verified: Boolean(seesIsolationVerified),
    active_roster: activeRoster,
    substitutions,
    inputs_read: inputsRead,
    outputs_written: outputsWritten,
    gate_verdicts: gateVerdicts,
    memory_outcome: memoryOutcome,
    promotion_candidates: promotionCandidates,
    telemetry,
  };

  const payloadHash = crypto
    .createHash("sha256")
    .update(JSON.stringify(receipt), "utf8")
    .digest("hex");
  return { ...receipt, receipt_sha256: payloadHash };
}

export function validateRunReceipt(receipt) {
  const errors = [];
  if (!receipt || receipt.schema_version !== "2.1") errors.push("schema_version must be 2.1");
  if (!receipt?.run_id) errors.push("missing run_id");
  if (receipt?.external_actions_taken !== false) errors.push("INV-HOLD violation: external_actions_taken must be false");
  if (receipt?.prepare_and_hold !== true) errors.push("INV-HOLD violation: prepare_and_hold must be true");
  if (receipt?.sees_isolation_verified !== true) errors.push("INV-SEES violation: sees_isolation_verified must be true");
  if (!MEMORY_OUTCOMES.has(receipt?.memory_outcome)) errors.push(`invalid memory_outcome: ${receipt?.memory_outcome}`);
  return { valid: errors.length === 0, errors };
}

export function writeRunReceipt(matterDir, receipt) {
  const check = validateRunReceipt(receipt);
  if (!check.valid) throw new Error(`Invalid run receipt: ${check.errors.join("; ")}`);

  const runDir = path.join(matterDir, "runs", receipt.run_id);
  const jsonPath = path.join(runDir, "receipt.json");
  if (fs.existsSync(jsonPath)) {
    throw new Error(`Append-only violation: receipt already exists at ${jsonPath}`);
  }
  fs.mkdirSync(runDir, { recursive: true });
  fs.writeFileSync(jsonPath, `${JSON.stringify(receipt, null, 2)}\n`, "utf8");

  const mdLines = [
    `# Run Receipt — ${receipt.run_id}`,
    "",
    `- **Timestamp:** ${receipt.timestamp}`,
    `- **Matter:** \`${receipt.matter}\``,
    `- **Workflow:** \`${receipt.workflow_id}\` (\`${receipt.workflow_name}\`, mode: \`${receipt.mode}\`)`,
    `- **Prepare-and-Hold:** \`true\` (\`external_actions_taken: false\`)`,
    `- **Cold-Read Isolation Verified:** \`${receipt.sees_isolation_verified}\``,
    `- **Memory Outcome:** \`${receipt.memory_outcome}\``,
    `- **Receipt SHA-256:** \`${receipt.receipt_sha256}\``,
    "",
    "## Substitutions",
    ...(receipt.substitutions.length
      ? receipt.substitutions.map((s) => `- \`${s.seat}\` -> \`${s.bench}\``)
      : ["- None (all starter workhorses active)"]),
    "",
    "## Outputs Written",
    ...(receipt.outputs_written.length ? receipt.outputs_written.map((o) => `- \`${o}\``) : ["- None"]),
    "",
  ];
  const mdPath = path.join(runDir, "receipt.md");
  fs.writeFileSync(mdPath, mdLines.join("\n"), "utf8");
  return { jsonPath, mdPath };
}
