#!/usr/bin/env node
/**
 * Deterministic Repository Integrity, Anchor Parity & Zero-Leak Linter (`scripts/lint-repo.js`)
 *
 * Enforces Certified Plan v2.1 repository invariants:
 *   1. All 9 Core Starters, 4 Tactical Bench personas, and 3 Opposing Panel archetypes exist with valid frontmatter
 *   2. Seat 4 (`okafor`) and Seat 9 (`librarian`) are un-subbable (`subbable: false`)
 *   3. Every Core & Bench persona (13 files) contains >= 3 `Workflow Anchor: WF<N>_<STAGE>` worked examples,
 *      and every cited stage ID maps to an actual stage `node_id` in `workflows/<wf>/manifest.yaml`
 *   4. All 7 Bilateral Workflows (`WF1`–`WF7`) and 9 Canonical Skills exist and pass `sync-surfaces.js --check`
 *   5. Starter Law Library (`references/regimes/<slug>` <= 250 lines/statute_map) and `profile/_template/` exist
 *   6. Zero hardcoded machine paths, zero Hermes skill-dir variables, zero private owner/matter identifiers,
 *      and zero banned legacy FCRA template strings anywhere in the repository
 */

import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { BENCH_ROSTER, CORE_SEATS, OPPOSING_PANEL } from "../lib/roster-validator.js";
import { parseWorkflowManifest } from "../lib/workflow-runner.js";
import { CANONICAL_SKILLS, CANONICAL_WORKFLOWS, syncSurfaces } from "./sync-surfaces.js";

// Built via segment concatenation so this file never triggers self-matches during full-repo text scans
const FORBIDDEN_SUBSTRINGS = [
  { code: "HERMES_PATH_VAR", token: ["${", "HERMES_SKILL_DIR", "}"].join("") },
  { code: "HARDCODED_USERS_PATH", token: ["/", "Users", "/"].join("") },
  { code: "OWNER_HANDLE", token: ["jordan", "jones"].join("") },
  { code: "OWNER_ALIAS", token: ["Coach", " Jones"].join("") },
  { code: "LEGACY_VOICE_FILE", token: ["3_jordan", "_voice"].join("") },
  { code: "LEGACY_VOICE_ID", token: ["jordans", "-voice"].join("") },
  { code: "PRIVATE_MATTER_1", token: ["citi", "bank"].join("") },
  { code: "PRIVATE_MATTER_2", token: ["kra", "ken"].join("") },
  { code: "PRIVATE_MATTER_3", token: ["bet", "us"].join("") },
  { code: "PRIVATE_MATTER_4", token: ["okx_", "application"].join("") },
  { code: "PRIVATE_MATTER_5", token: ["belize_", "taxes"].join("") },
  { code: "PRIVATE_MATTER_6", token: ["accounting_", "PR"].join("") },
  { code: "PRIVATE_MATTER_7", token: ["form_d_", "filing"].join("") },
  { code: "PRIVATE_MATTER_8", token: ["banking_", "delaware"].join("") },
  { code: "BANNED_FCRA_AMOUNT", token: ["58", ".", "40"].join("") },
  { code: "BANNED_FCRA_SCORE", token: ["79", "-point"].join("") },
  { code: "BANNED_FCRA_BANK", token: ["Example", " Bank"].join("") },
];

const TEXT_SCAN_EXTENSIONS = new Set([
  ".md",
  ".js",
  ".mjs",
  ".cjs",
  ".json",
  ".yaml",
  ".yml",
  ".txt",
  ".html",
  ".svg",
  ".css",
  ".sh",
]);

function parseFrontmatterBlock(raw) {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!m) return null;
  const meta = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z0-9_-]+):\s*(.+)$/);
    if (kv) {
      const val = kv[2].trim().replace(/^["']|["']$/g, "");
      meta[kv[1]] = val === "true" ? true : val === "false" ? false : val;
    }
  }
  return meta;
}

function walkRepoFiles(dir, rootDir = dir, out = []) {
  const entries = fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
  for (const e of entries) {
    if (
      e.name === ".git" ||
      e.name === "node_modules" ||
      e.name === ".DS_Store" ||
      (dir === rootDir && (e.name === "WORKLOG.md" || e.name === "worklog"))
    ) {
      continue;
    }
    const full = path.join(dir, e.name);
    if (e.isDirectory()) {
      walkRepoFiles(full, rootDir, out);
    } else if (e.isFile()) {
      out.push({ abs: full, rel: path.relative(rootDir, full).split(path.sep).join("/") });
    }
  }
  return out;
}

export function lintRepo({ repoRoot = process.cwd(), allowActiveMatters = false } = {}) {
  const errors = [];
  const pushErr = (code, file, detail) => errors.push({ code, file, detail });

  // 1. Collect all workflow stage node_ids
  const validStageIds = new Set();
  const expectedWfIds = new Set(["WF1", "WF2", "WF3", "WF4", "WF5", "WF6", "WF7"]);
  const seenWfIds = new Set();

  for (const wfName of CANONICAL_WORKFLOWS) {
    const manifestRel = `workflows/${wfName}/manifest.yaml`;
    const mdRel = `workflows/${wfName}/WORKFLOW.md`;
    const manifestAbs = path.join(repoRoot, manifestRel);
    const mdAbs = path.join(repoRoot, mdRel);

    if (!fs.existsSync(mdAbs)) pushErr("MISSING_WORKFLOW_MD", mdRel, "WORKFLOW.md is missing");
    if (!fs.existsSync(manifestAbs)) {
      pushErr("MISSING_WORKFLOW_MANIFEST", manifestRel, "manifest.yaml is missing");
      continue;
    }
    const manifest = parseWorkflowManifest(fs.readFileSync(manifestAbs, "utf8"));
    if (!expectedWfIds.has(manifest.id)) {
      pushErr("INVALID_WORKFLOW_ID", manifestRel, `Expected WF1..WF7, got "${manifest.id}"`);
    }
    seenWfIds.add(manifest.id);
    if (!Array.isArray(manifest.stages) || manifest.stages.length === 0) {
      pushErr("EMPTY_WORKFLOW_STAGES", manifestRel, "Workflow must define at least 1 stage");
    }
    for (const st of manifest.stages || []) {
      if (!st.node_id) {
        pushErr("MISSING_STAGE_NODE_ID", manifestRel, "Stage missing node_id");
      } else {
        validStageIds.add(st.node_id);
      }
    }
  }

  for (const id of expectedWfIds) {
    if (!seenWfIds.has(id)) pushErr("MISSING_WF_NUMBER", "workflows/", `Workflow ID ${id} not declared`);
  }

  // 2. Validate Core Seats (9) + Bench Roster (4) + Opposing Panel (3)
  const personaFilesToCheckAnchors = [];

  for (const [seatId, meta] of Object.entries(CORE_SEATS)) {
    const abs = path.join(repoRoot, meta.file);
    if (!fs.existsSync(abs)) {
      pushErr("MISSING_CORE_AGENT", meta.file, `Missing core persona for seat "${seatId}"`);
      continue;
    }
    const raw = fs.readFileSync(abs, "utf8");
    const fm = parseFrontmatterBlock(raw);
    if (!fm) {
      pushErr("MISSING_AGENT_FRONTMATTER", meta.file, "Missing YAML frontmatter");
    } else {
      if (fm.authority_class !== meta.authority_class) {
        pushErr(
          "AUTHORITY_CLASS_MISMATCH",
          meta.file,
          `Expected authority_class "${meta.authority_class}", got "${fm.authority_class}"`
        );
      }
      if ((seatId === "okafor" || seatId === "librarian") && fm.subbable !== false) {
        pushErr("UNSUBBABLE_ANCHOR_VIOLATION", meta.file, `${seatId} must declare subbable: false`);
      }
    }
    personaFilesToCheckAnchors.push({ rel: meta.file, raw });
  }

  for (const [benchId, meta] of Object.entries(BENCH_ROSTER)) {
    const abs = path.join(repoRoot, meta.file);
    if (!fs.existsSync(abs)) {
      pushErr("MISSING_BENCH_AGENT", meta.file, `Missing bench persona "${benchId}"`);
      continue;
    }
    const raw = fs.readFileSync(abs, "utf8");
    const fm = parseFrontmatterBlock(raw);
    if (!fm) {
      pushErr("MISSING_AGENT_FRONTMATTER", meta.file, "Missing YAML frontmatter");
    }
    personaFilesToCheckAnchors.push({ rel: meta.file, raw });
  }

  for (const [panelId, meta] of Object.entries(OPPOSING_PANEL)) {
    const abs = path.join(repoRoot, meta.file);
    if (!fs.existsSync(abs)) {
      pushErr("MISSING_OPPOSING_AGENT", meta.file, `Missing opposing-panel archetype "${panelId}"`);
      continue;
    }
    const raw = fs.readFileSync(abs, "utf8");
    if (!parseFrontmatterBlock(raw)) {
      pushErr("MISSING_AGENT_FRONTMATTER", meta.file, "Missing YAML frontmatter");
    }
  }

  // 3. Verify >= 3 Function-Mapped Worked Examples with valid `Workflow Anchor: WF*_*` tags
  const anchorRx = /Workflow Anchor:\s*`?(WF\d+_[A-Z0-9_]+)`?/g;
  for (const p of personaFilesToCheckAnchors) {
    const anchors = [];
    let m;
    while ((m = anchorRx.exec(p.raw)) !== null) {
      anchors.push(m[1]);
    }
    if (anchors.length < 3) {
      pushErr(
        "INSUFFICIENT_WORKED_EXAMPLES",
        p.rel,
        `Found ${anchors.length} "Workflow Anchor: WF*_*" worked examples (minimum 3 required)`
      );
    }
    for (const stageId of anchors) {
      if (validStageIds.size > 0 && !validStageIds.has(stageId)) {
        pushErr("UNKNOWN_WORKFLOW_ANCHOR", p.rel, `Workflow Anchor "${stageId}" does not match any manifest stage node_id`);
      }
    }
  }

  // 4. Validate 9 canonical skills + cross-runtime surface parity
  for (const sName of CANONICAL_SKILLS) {
    const rel = `skills/${sName}/SKILL.md`;
    const abs = path.join(repoRoot, rel);
    if (!fs.existsSync(abs)) {
      pushErr("MISSING_CANONICAL_SKILL", rel, "Canonical SKILL.md missing");
    }
  }

  const syncRes = syncSurfaces({ repoRoot, checkOnly: true });
  if (!syncRes.ok) {
    for (const d of syncRes.drift) {
      pushErr(`SURFACE_${d.type}`, d.file, "Run `npm run sync:surfaces` to regenerate cross-runtime shims");
    }
  }

  // 5. Validate Seeding & Starter Law Library structure
  const requiredPaths = [
    "profile/README.md",
    "profile/_template/principal.md",
    "profile/_template/denylist.json",
    "references/README.md",
    "references/REGISTRY.json",
    "matters/_template/matter_state.md",
    "memory/README.md",
    "memory/persona-heuristics.md",
    "memory/adversarial-library.md",
  ];
  for (const rel of requiredPaths) {
    if (!fs.existsSync(path.join(repoRoot, rel))) {
      pushErr("MISSING_REQUIRED_FILE", rel, "Required blueprint file missing");
    }
  }

  const starterRegimes = ["us-consumer-finance", "us-commercial-contracts", "us-entity-governance"];
  for (const slug of starterRegimes) {
    const mapRel = `references/regimes/${slug}/statute_map.md`;
    const manRel = `references/regimes/${slug}/sources_manifest.json`;
    if (!fs.existsSync(path.join(repoRoot, mapRel))) {
      pushErr("MISSING_REGIME_MAP", mapRel, "Starter regime statute_map.md missing");
    } else {
      const lineCount = fs.readFileSync(path.join(repoRoot, mapRel), "utf8").split(/\r?\n/).length;
      if (lineCount > 250) {
        pushErr("REGIME_PACK_TOO_LONG", mapRel, `Starter statute_map.md has ${lineCount} lines (cap: 250 lines)`);
      }
    }
    if (!fs.existsSync(path.join(repoRoot, manRel))) {
      pushErr("MISSING_REGIME_MANIFEST", manRel, "Starter regime sources_manifest.json missing");
    }
  }

  // Blank-handover check on matters/
  if (!allowActiveMatters && fs.existsSync(path.join(repoRoot, "matters"))) {
    const matterDirs = fs
      .readdirSync(path.join(repoRoot, "matters"), { withFileTypes: true })
      .filter((e) => e.isDirectory() && e.name !== "_template");
    for (const d of matterDirs) {
      pushErr("NON_BLANK_MATTER_DIR", `matters/${d.name}`, "Blank handover repo must only contain matters/_template/");
    }
  }

  // 6. Full-repo zero-PII / zero-hardcoded-path / zero-FCRA-lock-in scan
  const allFiles = walkRepoFiles(repoRoot);
  for (const f of allFiles) {
    if (f.rel === "package-lock.json") continue;
    const ext = path.extname(f.rel).toLowerCase();
    if (!TEXT_SCAN_EXTENSIONS.has(ext) && path.basename(f.rel) !== ".gitignore") continue;
    const content = fs.readFileSync(f.abs, "utf8");
    for (const rule of FORBIDDEN_SUBSTRINGS) {
      if (content.toLowerCase().includes(rule.token.toLowerCase())) {
        pushErr("FORBIDDEN_TOKEN", f.rel, `Matched forbidden token rule ${rule.code}`);
      }
    }
  }

  return {
    ok: errors.length === 0,
    checkedFiles: allFiles.length,
    validStageCount: validStageIds.size,
    errors,
  };
}

export function main(argv = process.argv.slice(2)) {
  const allowActiveMatters = argv.includes("--allow-active-matters");
  const res = lintRepo({ repoRoot: process.cwd(), allowActiveMatters });
  if (!res.ok) {
    console.error(`Repository lint FAILED (${res.errors.length} error(s) across ${res.checkedFiles} files):`);
    for (const e of res.errors) {
      console.error(`  [${e.code}] ${e.file}: ${e.detail}`);
    }
    process.exit(1);
  }
  console.log(
    `Repository lint PASSED (${res.checkedFiles} files scanned, ${res.validStageCount} workflow stages verified, 0 leaks, 0 drift).`
  );
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
