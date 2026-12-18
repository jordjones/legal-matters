import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { CANONICAL_SKILLS, CANONICAL_WORKFLOWS, syncSurfaces } from "../sync-surfaces.js";
import { lintRepo } from "../lint-repo.js";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

test("cross-runtime surfaces have zero drift against canonical skills and workflows", () => {
  const res = syncSurfaces({ repoRoot: REPO_ROOT, checkOnly: true });
  assert.equal(res.ok, true, `Surface drift detected: ${JSON.stringify(res.drift)}`);
  assert.ok(res.expectedCount >= CANONICAL_SKILLS.length + CANONICAL_WORKFLOWS.length * 2);
});

test("repository linter passes 100% of roster, workflow-anchor, regime, and zero-leak invariants", () => {
  const res = lintRepo({ repoRoot: REPO_ROOT });
  assert.equal(
    res.ok,
    true,
    `Repo lint failed with ${res.errors.length} error(s):\n${res.errors
      .map((e) => `[${e.code}] ${e.file}: ${e.detail}`)
      .join("\n")}`
  );
  assert.ok(res.validStageCount >= 28, `Expected >=28 canonical workflow stage IDs, got ${res.validStageCount}`);
});

test("syncSurfaces detects manual tampering on generated shims and heals cleanly", (t) => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "legal-matters-sync-"));
  t.after(() => fs.rmSync(tmpDir, { recursive: true, force: true }));

  // Copy canonical skills and workflows into temp sandbox
  for (const s of CANONICAL_SKILLS) {
    const src = path.join(REPO_ROOT, "skills", s, "SKILL.md");
    const dst = path.join(tmpDir, "skills", s, "SKILL.md");
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.copyFileSync(src, dst);
  }
  for (const wf of CANONICAL_WORKFLOWS) {
    for (const file of ["WORKFLOW.md", "manifest.yaml"]) {
      const src = path.join(REPO_ROOT, "workflows", wf, file);
      const dst = path.join(tmpDir, "workflows", wf, file);
      fs.mkdirSync(path.dirname(dst), { recursive: true });
      fs.copyFileSync(src, dst);
    }
  }

  const initial = syncSurfaces({ repoRoot: tmpDir, checkOnly: false });
  assert.equal(initial.ok, true);

  // Tamper with a generated Claude command shim and create an orphan command
  const targetCmd = path.join(tmpDir, ".claude", "commands", "arena-filing.md");
  fs.appendFileSync(targetCmd, "\n<!-- manual edit -->\n", "utf8");
  fs.writeFileSync(path.join(tmpDir, ".claude", "commands", "stale-legacy.md"), "# orphan\n", "utf8");

  const checkDrift = syncSurfaces({ repoRoot: tmpDir, checkOnly: true });
  assert.equal(checkDrift.ok, false);
  assert.ok(checkDrift.drift.some((d) => d.type === "CONTENT_DRIFT"));
  assert.ok(checkDrift.drift.some((d) => d.type === "ORPHAN_COMMAND_SHIM"));

  // Heal and re-verify
  syncSurfaces({ repoRoot: tmpDir, checkOnly: false });
  const postHeal = syncSurfaces({ repoRoot: tmpDir, checkOnly: true });
  assert.equal(postHeal.ok, true);
});
