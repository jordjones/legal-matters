#!/usr/bin/env node
/**
 * Bilateral Evidence Ledger CLI (`scripts/legal_evidence_ledger.js`)
 *
 * Commands:
 *   init <matter_id> <ledger.json>
 *   add-source <ledger.json> <file> [--party principal|counterparty|...] [--class record|primary-authority|...] [--extracted <path>]
 *   validate <ledger.json> [--verify-artifacts] [--base-dir <dir>]
 *   render-matrix <ledger.json> [--out <matrix.md>]
 *   export <ledger.json> <output_dir> [--verify-artifacts] [--base-dir <dir>]
 */

import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import {
  canonicalJson,
  createEmptyLedger,
  exportLedger,
  renderBilateralMatrix,
  upsertSourceFromFile,
  validateLedger,
} from "../lib/legal-evidence-ledger.js";

function getFlag(args, flag, fallback = null) {
  const idx = args.indexOf(flag);
  return idx !== -1 && args[idx + 1] ? args[idx + 1] : fallback;
}

export function main(argv = process.argv.slice(2)) {
  const [cmd, ...rest] = argv;
  if (!cmd) {
    console.error(
      "Usage: node scripts/legal_evidence_ledger.js <init|add-source|validate|render-matrix|export> ..."
    );
    process.exit(1);
  }

  if (cmd === "init") {
    const [matterId, outPath] = rest;
    if (!matterId || !outPath) {
      console.error("Usage: node scripts/legal_evidence_ledger.js init <matter_id> <ledger.json>");
      process.exit(1);
    }
    const ledger = createEmptyLedger(matterId, 2);
    fs.mkdirSync(path.dirname(path.resolve(outPath)), { recursive: true });
    fs.writeFileSync(outPath, canonicalJson(ledger), "utf8");
    console.log(`Initialized Schema v2 bilateral ledger for "${matterId}" at ${outPath}`);
    return;
  }

  if (cmd === "add-source") {
    const [ledgerPath, targetFile] = rest;
    if (!ledgerPath || !targetFile) {
      console.error(
        "Usage: node scripts/legal_evidence_ledger.js add-source <ledger.json> <file> [--party principal|counterparty|third_party|regulator|court] [--class record]"
      );
      process.exit(1);
    }
    const producingParty = getFlag(rest, "--party", "principal");
    const authorityClass = getFlag(rest, "--class", "record");
    const extractedTextPath = getFlag(rest, "--extracted", null);
    const baseDir = getFlag(rest, "--base-dir", path.dirname(path.resolve(ledgerPath)));

    const ledger = JSON.parse(fs.readFileSync(ledgerPath, "utf8"));
    const res = upsertSourceFromFile(ledger, {
      filePath: path.resolve(targetFile),
      baseDir,
      producingParty,
      authorityClass,
      extractedTextPath,
    });
    fs.writeFileSync(ledgerPath, canonicalJson(ledger), "utf8");
    console.log(`${res.action.toUpperCase()}: ${res.source.source_id} (${res.source.producing_party}) -> ${res.source.artifact_path}`);
    return;
  }

  if (cmd === "validate" || cmd === "verify") {
    const [ledgerPath] = rest;
    if (!ledgerPath) {
      console.error("Usage: node scripts/legal_evidence_ledger.js validate <ledger.json> [--verify-artifacts] [--base-dir <dir>]");
      process.exit(1);
    }
    const verifyArtifacts = cmd === "verify" || rest.includes("--verify-artifacts");
    const baseDir = getFlag(rest, "--base-dir", path.dirname(path.resolve(ledgerPath)));
    const ledger = JSON.parse(fs.readFileSync(ledgerPath, "utf8"));
    const errors = validateLedger(ledger, { verifyArtifacts, baseDir });
    if (errors.length > 0) {
      console.error(`Ledger validation FAILED (${errors.length} error(s)):`);
      for (const e of errors) console.error(`  [${e.code}] ${e.path}: ${e.message}`);
      process.exit(1);
    }
    console.log(`Ledger VALID (schema v${ledger.schema_version}, sources=${ledger.sources.length}, verifyArtifacts=${verifyArtifacts})`);
    return;
  }

  if (cmd === "render-matrix") {
    const [ledgerPath] = rest;
    if (!ledgerPath) {
      console.error("Usage: node scripts/legal_evidence_ledger.js render-matrix <ledger.json> [--out <matrix.md>]");
      process.exit(1);
    }
    const outPath = getFlag(rest, "--out", null);
    const ledger = JSON.parse(fs.readFileSync(ledgerPath, "utf8"));
    const md = renderBilateralMatrix(ledger);
    if (outPath) {
      fs.mkdirSync(path.dirname(path.resolve(outPath)), { recursive: true });
      fs.writeFileSync(outPath, md, "utf8");
      console.log(`Wrote Bilateral Evidence Matrix to ${outPath}`);
    } else {
      process.stdout.write(md);
    }
    return;
  }

  if (cmd === "export") {
    const [ledgerPath, outDir] = rest;
    if (!ledgerPath || !outDir) {
      console.error("Usage: node scripts/legal_evidence_ledger.js export <ledger.json> <output_dir> [--verify-artifacts]");
      process.exit(1);
    }
    const verifyArtifacts = rest.includes("--verify-artifacts");
    const baseDir = getFlag(rest, "--base-dir", path.dirname(path.resolve(ledgerPath)));
    const ledger = JSON.parse(fs.readFileSync(ledgerPath, "utf8"));
    const manifest = exportLedger(ledger, path.resolve(outDir), { verifyArtifacts, baseDir });
    console.log(`Exported ledger bundle (sha256: ${manifest.ledger_sha256.slice(0, 12)}) to ${outDir}`);
    return;
  }

  console.error(`Unknown command "${cmd}"`);
  process.exit(1);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
