#!/usr/bin/env node
/**
 * Direct Drop-In SHA-256 Ingestion & Sidecar Indexer (`scripts/ingest.js`)
 *
 * Bridges dropped documents in `matters/<slug>/case_files/` directly into:
 *   1. Extracted UTF-8 sidecars (`case_files/_extracted/<rel>.txt`)
 *   2. `case_files/CASE_FILES_INDEX.md`
 *   3. `matters/<slug>/evidence-ledger.json` (Schema v2 bilateral `producing_party` + SHA-256)
 *   4. `matters/<slug>/memory/review_queue.md` (candidate facts queued for Seat 9 Maya Lin)
 *
 * Also supports `--regime <slug>` to SHA-256 hash and register local authority files
 * dropped into `references/regimes/<slug>/`.
 */

import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import JSZip from "jszip";
import {
  PARTIES,
  canonicalJson,
  createEmptyLedger,
  inferMediaType,
  sha256File,
  upsertSourceFromFile,
} from "../lib/legal-evidence-ledger.js";

const IGNORED_NAMES = new Set([".DS_Store", "Thumbs.db", ".gitkeep", "CASE_FILES_INDEX.md", "INTAKE_MANIFEST.md"]);
const IGNORED_DIRS = new Set(["_extracted", "_intake"]);
const TEXT_EXTENSIONS = new Set([".txt", ".md", ".csv", ".eml", ".json", ".html", ".htm", ".xml", ".yaml", ".yml"]);

function isDropboxPlaceholder(filePath, stat) {
  if (stat.size > 0) return false;
  if (process.platform !== "darwin") return false;
  try {
    const res = spawnSync("xattr", [filePath], { encoding: "utf8", timeout: 2000 });
    if (res.error || res.status !== 0) return false;
    return /com\.dropbox\.(placeholder|attrs)/i.test(res.stdout || "");
  } catch {
    return false;
  }
}

function inferPartyFromRelPath(relPath, explicitParty = null) {
  if (explicitParty) {
    if (!PARTIES.has(explicitParty)) {
      throw new Error(`Invalid --party "${explicitParty}". Allowed: ${[...PARTIES].join(", ")}`);
    }
    return explicitParty;
  }
  const firstSeg = relPath.split("/")[0]?.toLowerCase() || "";
  if (firstSeg === "ours" || firstSeg === "principal") return "principal";
  if (firstSeg === "theirs" || firstSeg === "counterparty" || firstSeg === "opposing") return "counterparty";
  if (firstSeg === "third_party" || firstSeg === "third-party") return "third_party";
  if (firstSeg === "regulator" || firstSeg === "agency") return "regulator";
  if (firstSeg === "court") return "court";
  if (firstSeg === "shared") return "shared";
  return "principal";
}

function walkCaseFiles(dir, rootDir = dir, results = []) {
  if (!fs.existsSync(dir)) return results;
  const entries = fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
  for (const entry of entries) {
    if (IGNORED_NAMES.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (IGNORED_DIRS.has(entry.name)) continue;
      walkCaseFiles(full, rootDir, results);
    } else if (entry.isFile()) {
      results.push({
        absPath: full,
        relToCaseFiles: path.relative(rootDir, full).split(path.sep).join("/"),
      });
    }
  }
  return results;
}

async function extractDocxText(absPath) {
  const buf = fs.readFileSync(absPath);
  const zip = await JSZip.loadAsync(buf);
  const xml = await zip.file("word/document.xml")?.async("string");
  if (!xml) return "";
  const paras = [];
  const pRx = /<w:p[ >][\s\S]*?<\/w:p>/g;
  let pm;
  while ((pm = pRx.exec(xml)) !== null) {
    const tRx = /<w:t[^>]*>([^<]*)<\/w:t>/g;
    let tm;
    const chunks = [];
    while ((tm = tRx.exec(pm[0])) !== null) {
      chunks.push(
        tm[1]
          .replace(/&amp;/g, "&")
          .replace(/&lt;/g, "<")
          .replace(/&gt;/g, ">")
          .replace(/&quot;/g, '"')
          .replace(/&apos;/g, "'")
      );
    }
    const line = chunks.join("").trim();
    if (line) paras.push(line);
  }
  return `${paras.join("\n")}\n`;
}

function tryExtractPdfText(absPath) {
  try {
    const probe = spawnSync("pdftotext", ["-layout", absPath, "-"], {
      encoding: "utf8",
      timeout: 15000,
      maxBuffer: 25 * 1024 * 1024,
    });
    if (!probe.error && probe.status === 0 && (probe.stdout || "").trim()) {
      return probe.stdout;
    }
  } catch {
    // Optional system binary; skip gracefully when absent
  }
  return null;
}

async function extractTextSidecar(absPath, extractedRoot, relToCaseFiles) {
  const ext = path.extname(absPath).toLowerCase();
  const destPath = path.join(extractedRoot, `${relToCaseFiles}.txt`);
  let extracted = null;

  if (TEXT_EXTENSIONS.has(ext)) {
    extracted = fs.readFileSync(absPath, "utf8");
  } else if (ext === ".docx") {
    extracted = await extractDocxText(absPath);
  } else if (ext === ".pdf") {
    extracted = tryExtractPdfText(absPath);
  }

  if (extracted !== null && extracted.trim().length > 0) {
    fs.mkdirSync(path.dirname(destPath), { recursive: true });
    fs.writeFileSync(destPath, extracted, "utf8");
    return destPath;
  }
  return null;
}

function applyExternalMapping(caseFilesDir, mappingPath) {
  const raw = JSON.parse(fs.readFileSync(mappingPath, "utf8"));
  const items = Array.isArray(raw) ? raw : raw.files || [];
  const copied = [];
  for (const item of items) {
    const src = path.resolve(path.dirname(mappingPath), item.source);
    if (!fs.existsSync(src)) continue;
    const stat = fs.statSync(src);
    if (isDropboxPlaceholder(src, stat)) continue;
    const subdir = item.dest_subdir || item.party || "ours";
    const dest = path.join(caseFilesDir, subdir, item.dest_name || path.basename(src));
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    if (!fs.existsSync(dest) || sha256File(dest) !== sha256File(src)) {
      fs.copyFileSync(src, dest);
      copied.push(dest);
    }
  }
  return copied;
}

export async function ingestMatterFiles({
  repoRoot = process.cwd(),
  matter,
  party = null,
  fromMapping = null,
} = {}) {
  if (!matter) throw new Error("--matter <slug> is required");
  const matterDir = path.join(repoRoot, "matters", matter);
  if (!fs.existsSync(matterDir)) {
    throw new Error(`Matter directory not found: ${matterDir}`);
  }

  const caseFilesDir = path.join(matterDir, "case_files");
  fs.mkdirSync(caseFilesDir, { recursive: true });

  if (fromMapping) {
    applyExternalMapping(caseFilesDir, path.resolve(repoRoot, fromMapping));
  }

  const extractedRoot = path.join(caseFilesDir, "_extracted");
  const ledgerPath = path.join(matterDir, "evidence-ledger.json");
  const ledger = fs.existsSync(ledgerPath)
    ? JSON.parse(fs.readFileSync(ledgerPath, "utf8"))
    : createEmptyLedger(matter, 2);

  const files = walkCaseFiles(caseFilesDir);
  const addedSources = [];
  const existingSources = [];
  const skippedPlaceholders = [];

  for (const f of files) {
    const stat = fs.statSync(f.absPath);
    if (isDropboxPlaceholder(f.absPath, stat)) {
      skippedPlaceholders.push(f.relToCaseFiles);
      continue;
    }

    const producingParty = inferPartyFromRelPath(f.relToCaseFiles, party);
    const sidecarAbs = await extractTextSidecar(f.absPath, extractedRoot, f.relToCaseFiles);
    const res = upsertSourceFromFile(ledger, {
      filePath: f.absPath,
      baseDir: matterDir,
      producingParty,
      authorityClass: producingParty === "regulator" || producingParty === "court" ? "primary-authority" : "record",
      extractedTextPath: sidecarAbs,
    });

    if (res.action === "added") addedSources.push(res.source);
    else existingSources.push(res.source);
  }

  fs.writeFileSync(ledgerPath, canonicalJson(ledger), "utf8");

  // Render CASE_FILES_INDEX.md
  const indexLines = [
    `# Case Files Index — ${matter}`,
    "",
    "Auto-generated by `scripts/ingest.js`. Every file is deduplicated by SHA-256 and registered in `evidence-ledger.json`.",
    "",
    "| Source ID | Producing Party | Relative Path | Media Type | SHA-256 (prefix) | Extracted Text Sidecar |",
    "|---|---|---|---|---|---|",
    ...ledger.sources.map(
      (s) =>
        `| \`${s.source_id}\` | \`${s.producing_party || "principal"}\` | \`${s.artifact_path}\` | \`${s.media_type}\` | \`${s.sha256.slice(0, 12)}\` | ${
          s.extracted_text_path ? `\`${s.extracted_text_path}\`` : "—"
        } |`
    ),
    "",
  ];
  const indexPath = path.join(caseFilesDir, "CASE_FILES_INDEX.md");
  fs.writeFileSync(indexPath, indexLines.join("\n"), "utf8");

  // Append newly ingested sources to matters/<slug>/memory/review_queue.md
  if (addedSources.length > 0) {
    const memoryDir = path.join(matterDir, "memory");
    fs.mkdirSync(memoryDir, { recursive: true });
    const queuePath = path.join(memoryDir, "review_queue.md");
    if (!fs.existsSync(queuePath)) {
      fs.writeFileSync(queuePath, `# Matter Memory Review Queue — ${matter}\n\n`, "utf8");
    }
    const stamp = new Date().toISOString().slice(0, 10);
    const bullets = addedSources.map(
      (s) =>
        `- **[INGEST ${stamp}]** \`${s.source_id}\` (\`${s.producing_party}\`) -> \`${s.artifact_path}\` (sha256:\`${s.sha256.slice(
          0,
          12
        )}\`) — pending Maya Lin (Seat 9) locator & fact extraction`
    );
    fs.appendFileSync(queuePath, `${bullets.join("\n")}\n`, "utf8");
  }

  return {
    matter,
    totalIndexed: ledger.sources.length,
    addedCount: addedSources.length,
    existingCount: existingSources.length,
    skippedPlaceholders,
    ledgerPath,
    indexPath,
  };
}

export function ingestRegimeFiles({ repoRoot = process.cwd(), regime } = {}) {
  if (!regime) throw new Error("--regime <slug> is required");
  const regimeDir = path.join(repoRoot, "references", "regimes", regime);
  if (!fs.existsSync(regimeDir)) {
    throw new Error(`Regime pack not found: ${regimeDir}`);
  }
  const manifestPath = path.join(regimeDir, "sources_manifest.json");
  const manifest = fs.existsSync(manifestPath)
    ? JSON.parse(fs.readFileSync(manifestPath, "utf8"))
    : { regime_id: regime, schema_version: "2.1", local_sources: [], primary_urls: [] };
  if (!Array.isArray(manifest.local_sources)) manifest.local_sources = [];

  const entries = fs
    .readdirSync(regimeDir, { withFileTypes: true })
    .filter(
      (e) =>
        e.isFile() &&
        !["sources_manifest.json", "verified_records.json", ".DS_Store", ".gitkeep"].includes(e.name)
    );

  let added = 0;
  for (const e of entries) {
    const abs = path.join(regimeDir, e.name);
    const hash = sha256File(abs);
    const existing = manifest.local_sources.find((s) => s.path === e.name);
    if (existing) {
      existing.sha256 = hash;
      existing.media_type = inferMediaType(abs);
    } else {
      manifest.local_sources.push({
        path: e.name,
        media_type: inferMediaType(abs),
        sha256: hash,
        indexed_at: new Date().toISOString().slice(0, 10),
      });
      added += 1;
    }
  }

  fs.writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
  return { regime, totalLocalSources: manifest.local_sources.length, added, manifestPath };
}

export async function main() {
  const args = process.argv.slice(2);
  const getFlag = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : null);

  const matter = getFlag("--matter");
  const regime = getFlag("--regime");
  const party = getFlag("--party");
  const fromMapping = getFlag("--from-mapping");

  if (!matter && !regime) {
    console.error(
      "Usage:\n  node scripts/ingest.js --matter <slug> [--party principal|counterparty|third_party|regulator|court] [--from-mapping mapping.json]\n  node scripts/ingest.js --regime <regime-slug>"
    );
    process.exit(1);
  }

  if (matter) {
    const res = await ingestMatterFiles({ repoRoot: process.cwd(), matter, party, fromMapping });
    console.log(
      `Ingested matter "${res.matter}": ${res.addedCount} added, ${res.existingCount} existing (${res.totalIndexed} total sources in evidence-ledger.json)`
    );
  }
  if (regime) {
    const res = ingestRegimeFiles({ repoRoot: process.cwd(), regime });
    console.log(`Indexed regime "${res.regime}": ${res.added} added (${res.totalLocalSources} local sources hashed)`);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((err) => {
    console.error("Ingest failed:", err.message);
    process.exit(1);
  });
}
