#!/usr/bin/env node
/**
 * Environment, Toolchain & Seeding Readiness Check (`scripts/doctor.js`)
 *
 * Verifies Node >=22.5, native `node:sqlite`, DOCX/PDF libraries, optional
 * LibreOffice/Poppler system binaries, PDF font embedding, and `profile/` state.
 */

import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { pathToFileURL } from "node:url";

function checkBinary(cmd, args = ["--version"]) {
  const res = spawnSync(cmd, args, { encoding: "utf8", timeout: 4000 });
  if (res.error || res.status !== 0) {
    return { available: false, detail: res.error ? res.error.message : `exit ${res.status}` };
  }
  const firstLine = `${res.stdout || ""}\n${res.stderr || ""}`.trim().split(/\r?\n/)[0] || "detected";
  return { available: true, detail: firstLine };
}

function parseNodeVersion(ver = process.versions.node) {
  const [major, minor, patch] = String(ver).split(".").map((n) => Number(n || 0));
  return { major, minor, patch, raw: ver };
}

export async function runDoctor({ repoRoot = process.cwd(), strictSystem = false } = {}) {
  const checks = [];

  // 1. Node version >= 22.5.0
  const nv = parseNodeVersion();
  const nodeOk = nv.major > 22 || (nv.major === 22 && nv.minor >= 5);
  checks.push({
    id: "node_version",
    required: true,
    status: nodeOk ? "PASS" : "FAIL",
    detail: `Node.js v${nv.raw} (requires >=22.5.0)`,
  });

  // 2. Native node:sqlite
  try {
    const sqlite = await import("node:sqlite");
    const ok = typeof sqlite.DatabaseSync === "function";
    checks.push({
      id: "node_sqlite",
      required: true,
      status: ok ? "PASS" : "FAIL",
      detail: ok ? "node:sqlite DatabaseSync available" : "DatabaseSync missing",
    });
  } catch (err) {
    checks.push({
      id: "node_sqlite",
      required: true,
      status: "FAIL",
      detail: `node:sqlite import failed: ${err.message}`,
    });
  }

  // 3. Core npm dependencies
  for (const pkg of ["docx", "pdf-lib", "@pdf-lib/fontkit", "jszip"]) {
    try {
      await import(pkg);
      checks.push({
        id: `npm_${pkg}`,
        required: true,
        status: "PASS",
        detail: `Package "${pkg}" importable`,
      });
    } catch (err) {
      checks.push({
        id: `npm_${pkg}`,
        required: true,
        status: "FAIL",
        detail: `Package "${pkg}" missing (run npm install): ${err.message}`,
      });
    }
  }

  // 4. Optional system binaries (LibreOffice + Poppler)
  const optionalBins = [
    {
      id: "bin_soffice",
      cmd: "soffice",
      args: ["--version"],
      hint: "Optional DOCX->PDF visual rendering (macOS: brew install --cask libreoffice | Linux: apt install libreoffice)",
    },
    {
      id: "bin_pdftotext",
      cmd: "pdftotext",
      args: ["-v"],
      hint: "Optional PDF text extraction during /ingest (macOS: brew install poppler | Linux: apt install poppler-utils)",
    },
    {
      id: "bin_pdftoppm",
      cmd: "pdftoppm",
      args: ["-v"],
      hint: "Optional PDF page rasterization for DOCX exhibit embeds (macOS: brew install poppler | Linux: apt install poppler-utils)",
    },
  ];

  for (const b of optionalBins) {
    // pdftotext/pdftoppm print version to stderr and exit 0 or 99 depending on poppler version
    const probe = spawnSync(b.cmd, b.args, { encoding: "utf8", timeout: 4000 });
    const found = !probe.error && (probe.status === 0 || probe.status === 99 || Boolean((probe.stderr || probe.stdout || "").trim()));
    const line = `${probe.stdout || ""}\n${probe.stderr || ""}`.trim().split(/\r?\n/)[0];
    checks.push({
      id: b.id,
      required: strictSystem,
      status: found ? "PASS" : strictSystem ? "FAIL" : "WARN",
      detail: found ? `${b.cmd}: ${line}` : `${b.cmd} not found — ${b.hint}`,
    });
  }

  // 5. PDF divider font check
  const fontCandidates = [
    "/Applications/LibreOffice.app/Contents/Resources/fonts/truetype/Carlito-Bold.ttf",
    "/System/Library/Fonts/Supplemental/Arial Bold.ttf",
    "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    "C:\\Windows\\Fonts\\arialbd.ttf",
  ];
  const matchedFont = fontCandidates.find((p) => fs.existsSync(p));
  checks.push({
    id: "pdf_fonts",
    required: false,
    status: "PASS",
    detail: matchedFont
      ? `System TTF available (${path.basename(matchedFont)})`
      : "Using built-in pdf-lib StandardFonts (HelveticaBold / HelveticaOblique) fallback",
  });

  // 6. Blank vs Seeded profile check (informational so blank repo passes out of the box)
  const principalInitialized = fs.existsSync(path.join(repoRoot, "profile", "principal.md"));
  const templatesPresent = fs.existsSync(path.join(repoRoot, "profile", "_template", "principal.md"));
  checks.push({
    id: "profile_seeding",
    required: true,
    status: templatesPresent ? "PASS" : "FAIL",
    detail: principalInitialized
      ? "Local Principal profile seeded (profile/principal.md present & gitignored)"
      : templatesPresent
        ? "Blank handover state verified (profile/_template/ ready — run /onboard to seed local Principal profile)"
        : "Missing profile/_template/principal.md",
  });

  const failed = checks.filter((c) => c.status === "FAIL");
  return {
    ok: failed.length === 0,
    checks,
    failedCount: failed.length,
    warningCount: checks.filter((c) => c.status === "WARN").length,
  };
}

export async function main() {
  const args = process.argv.slice(2);
  const strictSystem = args.includes("--strict-system");
  const asJson = args.includes("--json");

  const result = await runDoctor({ repoRoot: process.cwd(), strictSystem });
  if (asJson) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    console.log("── Legal Matters Engine Doctor ──────────────────────────────");
    for (const c of result.checks) {
      const tag = c.status === "PASS" ? "[PASS]" : c.status === "WARN" ? "[WARN]" : "[FAIL]";
      console.log(`  ${tag} ${c.id.padEnd(18)} ${c.detail}`);
    }
    console.log("─────────────────────────────────────────────────────────────");
    console.log(
      `  VERDICT: ${result.ok ? "HEALTHY" : "UNHEALTHY"} (${result.failedCount} fail, ${result.warningCount} optional warn)`
    );
  }
  process.exit(result.ok ? 0 : 1);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((err) => {
    console.error("Doctor failed:", err.message);
    process.exit(1);
  });
}
