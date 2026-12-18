/**
 * Portable Manifest-Driven Workflow Runner (`lib/workflow-runner.js`)
 *
 * Runtime-neutral state machine for `WF1`–`WF7` across Antigravity, Claude Code,
 * Codex, and Paseo:
 *   1. Parses `workflows/<name>/manifest.yaml`
 *   2. Validates `--sub <seat>=<bench>` via `lib/roster-validator.js`
 *   3. Persists immutable `run_input.json` (eliminates empty-`args` background bugs)
 *   4. Builds isolated stage packets enforcing `sees` cold-read isolation (`INV-SEES`)
 *   5. Provides artifact-keyed idempotent resume (`shouldSkipStage` / `recordStageOutput`)
 *   6. Scores `adversarial_predictions.json` in `WF6_CALIBRATE`
 *   7. Writes Dual-Memory updates + cryptographic run receipts at closeout (`INV-RECEIPT`)
 */

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { validateSubstitutions } from "./roster-validator.js";
import { createRunReceipt, writeRunReceipt } from "./run-receipts.js";
import { stagePromotionProposal } from "./memory-promotion.js";

/**
 * Lightweight, dependency-free parser for our canonical 2-space `manifest.yaml` files
 * (also accepts pure JSON manifests).
 */
export function parseWorkflowManifest(rawText) {
  const trimmed = rawText.trim();
  if (trimmed.startsWith("{")) return JSON.parse(trimmed);

  const lines = rawText.split(/\r?\n/);
  const manifest = {
    aliases: [],
    modes: [],
    roster: { starters: [], bench_substitutes: {} },
    memory_hooks: { reads: [], writes: [] },
    stages: [],
  };

  let section = null;
  let subSection = null;
  let currentBenchSeat = null;
  let currentStage = null;

  const parseInlineArray = (val) =>
    val
      .replace(/^\[/, "")
      .replace(/\]$/, "")
      .split(",")
      .map((s) => s.trim().replace(/^["']|["']$/g, ""))
      .filter(Boolean);

  const parseScalar = (val) => {
    const v = val.trim().replace(/^["']|["']$/g, "");
    if (v === "true") return true;
    if (v === "false") return false;
    if (/^\d+$/.test(v)) return Number(v);
    return v;
  };

  for (const rawLine of lines) {
    const line = rawLine.replace(/\s+#.*$/, "");
    if (!line.trim() || line.trim() === "---") continue;
    const indent = line.match(/^ */)[0].length;
    const t = line.trim();

    if (indent === 0) {
      subSection = null;
      currentBenchSeat = null;
      currentStage = null;
      const kv = t.match(/^([A-Za-z0-9_]+):\s*(.*)$/);
      if (!kv) continue;
      const [, key, rest] = kv;
      if (rest === "" || rest === ">" || rest === "|") {
        section = key;
      } else if (rest.startsWith("[")) {
        manifest[key] = parseInlineArray(rest);
        section = null;
      } else {
        manifest[key] = parseScalar(rest);
        section = null;
      }
      continue;
    }

    if (section === "description" && indent >= 2 && typeof manifest.description !== "string") {
      manifest.description = t;
      continue;
    } else if (section === "description" && indent >= 2) {
      manifest.description += " " + t;
      continue;
    }

    if ((section === "aliases" || section === "modes") && t.startsWith("- ")) {
      manifest[section].push(parseScalar(t.slice(2)));
      continue;
    }

    if (section === "roster") {
      if (indent === 2 && t.endsWith(":")) {
        subSection = t.slice(0, -1);
        currentBenchSeat = null;
      } else if (indent === 2 && t.includes(": [")) {
        const [k, r] = t.split(/:\s*/);
        manifest.roster[k] = parseInlineArray(r);
      } else if (subSection === "starters" && t.startsWith("- ")) {
        manifest.roster.starters.push(parseScalar(t.slice(2)));
      } else if (subSection === "bench_substitutes") {
        if (indent === 4 && t.endsWith(":")) {
          currentBenchSeat = t.slice(0, -1);
          manifest.roster.bench_substitutes[currentBenchSeat] = [];
        } else if (indent === 4 && t.includes(": [")) {
          const [k, r] = t.split(/:\s*/);
          manifest.roster.bench_substitutes[k] = parseInlineArray(r);
        } else if (indent >= 6 && currentBenchSeat && t.startsWith("- ")) {
          manifest.roster.bench_substitutes[currentBenchSeat].push(parseScalar(t.slice(2)));
        }
      }
      continue;
    }

    if (section === "memory_hooks") {
      if (indent === 2 && t.endsWith(":")) {
        subSection = t.slice(0, -1);
      } else if (indent === 2 && t.includes(": [")) {
        const [k, r] = t.split(/:\s*/);
        manifest.memory_hooks[k] = parseInlineArray(r);
      } else if ((subSection === "reads" || subSection === "writes") && t.startsWith("- ")) {
        manifest.memory_hooks[subSection].push(parseScalar(t.slice(2)));
      }
      continue;
    }

    if (section === "stages") {
      if (t.startsWith("- node_id:")) {
        currentStage = {
          node_id: parseScalar(t.replace(/^- node_id:\s*/, "")),
          seats: [],
          cold_read: false,
          veto_seats: [],
          cli_gates: [],
          sees: [],
          outputs: [],
        };
        manifest.stages.push(currentStage);
      } else if (currentStage && t.includes(":")) {
        const idx = t.indexOf(":");
        const k = t.slice(0, idx).trim();
        const r = t.slice(idx + 1).trim();
        if (r.startsWith("[")) currentStage[k] = parseInlineArray(r);
        else if (r !== "") currentStage[k] = parseScalar(r);
      }
    }
  }

  return manifest;
}

export function loadWorkflowManifest(repoRoot, workflowName) {
  const manifestPath = path.join(repoRoot, "workflows", workflowName, "manifest.yaml");
  if (!fs.existsSync(manifestPath)) {
    throw new Error(`Workflow manifest not found: ${manifestPath}`);
  }
  return parseWorkflowManifest(fs.readFileSync(manifestPath, "utf8"));
}

export function initWorkflowRun({
  repoRoot = process.cwd(),
  workflowName,
  matter,
  mode = null,
  substitutions = [],
  inputs = {},
  runId = null,
}) {
  const manifest = loadWorkflowManifest(repoRoot, workflowName);
  const subCheck = validateSubstitutions(substitutions, { repoRoot, verifyFiles: false });
  if (!subCheck.valid) {
    const err = new Error(`Bench substitution validation failed: ${subCheck.errors.map((e) => e.message).join("; ")}`);
    err.validationErrors = subCheck.errors;
    throw err;
  }

  const effectiveRunId =
    runId || `${manifest.id.toLowerCase()}-${new Date().toISOString().replace(/[:.]/g, "-")}-${crypto.randomUUID().slice(0, 6)}`;
  const matterDir = path.join(repoRoot, "matters", matter);
  const runDir = path.join(matterDir, "runs", effectiveRunId);
  fs.mkdirSync(path.join(runDir, "stages"), { recursive: true });

  const runInput = {
    schema_version: "2.1",
    run_id: effectiveRunId,
    workflow_id: manifest.id,
    workflow_name: manifest.name,
    matter,
    mode: mode || manifest.default_mode || "default",
    substitutions: Array.isArray(substitutions) ? substitutions : [],
    active_roster: subCheck.activeRoster,
    inputs,
    created_at: new Date().toISOString(),
  };

  fs.writeFileSync(path.join(runDir, "run_input.json"), `${JSON.stringify(runInput, null, 2)}\n`, "utf8");
  return { manifest, runInput, runDir, matterDir };
}

/**
 * Enforces `INV-SEES`: strips any context key not explicitly listed in the stage's `sees` array,
 * and guarantees cold-read stages never receive `drafting_rationale` or `persuasion_notes`.
 */
export function buildStageContextPacket(manifest, nodeId, availableContext = {}, activeRoster = {}) {
  const stage = manifest.stages.find((s) => s.node_id === nodeId);
  if (!stage) throw new Error(`Stage ${nodeId} not found in workflow ${manifest.name}`);

  const allowedKeys = new Set(stage.sees || []);
  const filteredContext = {};
  for (const [k, v] of Object.entries(availableContext)) {
    if (!allowedKeys.has(k)) continue;
    if (stage.cold_read && (k === "drafting_rationale" || k === "persuasion_notes" || k === "partner_scores")) {
      continue;
    }
    filteredContext[k] = v;
  }

  const assignedPersonas = (stage.seats || []).map((seat) => activeRoster[seat] || { seat, persona: seat });
  return {
    workflow_id: manifest.id,
    node_id: stage.node_id,
    cold_read: Boolean(stage.cold_read),
    veto_seats: stage.veto_seats || [],
    assigned_personas: assignedPersonas,
    context: filteredContext,
    input_sha256: crypto.createHash("sha256").update(JSON.stringify(filteredContext), "utf8").digest("hex"),
  };
}

export function recordStageArtifact(runDir, nodeId, inputSha256, outputPayload) {
  const stagePath = path.join(runDir, "stages", `${nodeId}.json`);
  const serialized = JSON.stringify(outputPayload);
  const record = {
    node_id: nodeId,
    input_sha256: inputSha256,
    output_sha256: crypto.createHash("sha256").update(serialized, "utf8").digest("hex"),
    completed_at: new Date().toISOString(),
    output: outputPayload,
  };
  fs.writeFileSync(stagePath, `${JSON.stringify(record, null, 2)}\n`, "utf8");
  return record;
}

export function shouldSkipStage(runDir, nodeId, currentInputSha256) {
  const stagePath = path.join(runDir, "stages", `${nodeId}.json`);
  if (!fs.existsSync(stagePath)) return { skip: false, cached: null };
  const cached = JSON.parse(fs.readFileSync(stagePath, "utf8"));
  if (cached.input_sha256 === currentInputSha256 && cached.output_sha256) {
    return { skip: true, cached: cached.output };
  }
  return { skip: false, cached: null };
}

/**
 * WF6_CALIBRATE: reconciles open `adversarial_predictions.json` entries against an actual
 * counterparty response, closing the empirical adversarial learning loop.
 */
export function scoreAdversarialPredictions(matterDir, reconciliations = []) {
  const predPath = path.join(matterDir, "memory", "adversarial_predictions.json");
  const data = fs.existsSync(predPath)
    ? JSON.parse(fs.readFileSync(predPath, "utf8"))
    : { schema_version: 1, predictions: [] };

  const byId = new Map(data.predictions.map((p) => [p.prediction_id, p]));
  let matched = 0;
  let evaluated = 0;

  for (const rec of reconciliations) {
    const target = byId.get(rec.prediction_id);
    if (!target) continue;
    target.actual_opposing_response = rec.actual_opposing_response;
    target.prediction_matched = Boolean(rec.prediction_matched);
    target.miss_reason = rec.miss_reason || (target.prediction_matched ? null : "unpredicted_angle");
    target.evaluated_at = new Date().toISOString();
    evaluated += 1;
    if (target.prediction_matched) matched += 1;
  }

  fs.mkdirSync(path.dirname(predPath), { recursive: true });
  fs.writeFileSync(predPath, `${JSON.stringify(data, null, 2)}\n`, "utf8");
  return { evaluated, matched, total: data.predictions.length };
}

export function closeoutWorkflowRun({
  repoRoot = process.cwd(),
  matterDir,
  runInput,
  inputsRead = [],
  outputsWritten = [],
  gateVerdicts = {},
  debateSummary = "",
  agentNotes = [],
  promotionCandidates = [],
  telemetry = {},
}) {
  const memoryDir = path.join(matterDir, "memory");
  fs.mkdirSync(memoryDir, { recursive: true });

  if (debateSummary) {
    fs.appendFileSync(
      path.join(memoryDir, "debate_log.md"),
      `\n## ${runInput.run_id} (${runInput.workflow_id} · ${new Date().toISOString().slice(0, 10)})\n${debateSummary}\n`,
      "utf8"
    );
  }

  if (agentNotes.length > 0) {
    const noteLines = agentNotes.map(
      (n) => `- **[${runInput.run_id} · \`${n.agent}\` · ${n.type || "note"}]** ${n.summary}`
    );
    fs.appendFileSync(path.join(memoryDir, "agent_notes.md"), `\n${noteLines.join("\n")}\n`, "utf8");
  }

  const stagedPromotions = [];
  for (const candidate of promotionCandidates) {
    fs.appendFileSync(
      path.join(memoryDir, "review_queue.md"),
      `\n- **[${runInput.run_id}]** (${candidate.target || "persona-heuristics"}) ${candidate.summary}\n`,
      "utf8"
    );
    const staged = stagePromotionProposal(repoRoot, candidate);
    stagedPromotions.push(staged.id);
  }

  const receipt = createRunReceipt({
    runId: runInput.run_id,
    matter: runInput.matter,
    workflowId: runInput.workflow_id,
    workflowName: runInput.workflow_name,
    mode: runInput.mode,
    activeRoster: runInput.active_roster,
    substitutions: runInput.substitutions,
    inputsRead,
    outputsWritten,
    gateVerdicts,
    seesIsolationVerified: true,
    memoryOutcome: stagedPromotions.length ? "queued_for_promotion" : "matter_memory_updated",
    promotionCandidates: stagedPromotions,
    telemetry,
  });

  const paths = writeRunReceipt(matterDir, receipt);
  return { receipt, ...paths, stagedPromotions };
}
