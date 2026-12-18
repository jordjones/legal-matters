#!/usr/bin/env node

/**
 * Multi-Artifact & Filing Package Generator (`lib/generate-package.js`)
 *
 * Assembles a primary submission + Case Summary + Timeline + Exhibit Index +
 * exhibit cross-reference check into `matters/<matter>/output/<name>_package/`.
 */

import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { generateDocx } from "./docx-generator.js";

function stripHtmlComments(text) {
  return text.replace(/<!--[\s\S]*?-->/g, "");
}

export function extractExhibitRefs(text) {
  const refs = new Set();
  const regex = /\bExhibit\s+([A-Z][A-Z0-9]?)(?![A-Za-z0-9])/g;
  let match;
  while ((match = regex.exec(text)) !== null) refs.add(match[1]);
  return [...refs].sort();
}

function listSubdirs(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => path.join(dir, d.name));
}

function findCompanionSource(matterDir, type) {
  const patterns = {
    "case-summary": ["case_summary.md", "case-summary.md"],
    timeline: ["timeline_key_events.md", "timeline.md"],
    "exhibit-index": ["00_EXHIBIT_INDEX.md", "exhibit_index.md"],
  };
  const filenames = patterns[type] || [];
  const searchDirs = [
    ...listSubdirs(path.join(matterDir, "output")),
    path.join(matterDir, "output"),
    path.join(matterDir, "drafts"),
    path.join(matterDir, "exhibits"),
  ];
  for (const dir of searchDirs) {
    for (const filename of filenames) {
      const candidate = path.join(dir, filename);
      if (fs.existsSync(candidate)) return candidate;
    }
  }
  return null;
}

function extractExhibitTableFromFiling(text) {
  const lines = text.split(/\r?\n/);
  let inExhibitSection = false;
  const tableLines = [];
  for (const line of lines) {
    if (/^#+.*exhibit/i.test(line)) {
      inExhibitSection = true;
      continue;
    }
    if (inExhibitSection) {
      if (line.trim().startsWith("|")) tableLines.push(line);
      else if (tableLines.length > 0 && line.trim() === "") break;
      else if (/^#+/.test(line)) break;
    }
  }
  if (tableLines.length === 0) return null;
  return "# Exhibit Index\n\n## Supporting Exhibit Package\n\n" + tableLines.join("\n") + "\n";
}

function findExhibitFiles(matterDir) {
  const exhibits = [];
  const searchDirs = [
    ...listSubdirs(path.join(matterDir, "output")),
    path.join(matterDir, "exhibits"),
  ];
  for (const dir of searchDirs) {
    if (!fs.existsSync(dir)) continue;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.isDirectory()) continue;
      const match = entry.name.match(/^Exhibit_([A-Z][A-Z0-9]?)_/);
      if (match) {
        exhibits.push({
          letter: match[1],
          filename: entry.name,
          fullPath: path.join(dir, entry.name),
        });
      }
    }
  }
  return exhibits;
}

export function validateCrossRefs(mainRefs, exhibitFiles) {
  const fileLetters = new Set(exhibitFiles.map((e) => e.letter));
  const issues = [];
  for (const ref of mainRefs) {
    if (!fileLetters.has(ref)) {
      issues.push(`WARNING: Exhibit ${ref} referenced in main document but no file found matching Exhibit_${ref}_*`);
    }
  }
  for (const file of exhibitFiles) {
    if (!mainRefs.includes(file.letter)) {
      issues.push(`NOTE: Exhibit file ${file.filename} exists but Exhibit ${file.letter} is not referenced in main document`);
    }
  }
  return issues;
}

export async function generateFilingPackage(mdFile, options = {}) {
  const matter = options.matter || null;
  const docType = options.docType || "business-letter";
  const date = options.date || new Date().toISOString().split("T")[0];
  const matterDir =
    options.matterDir ||
    (matter ? path.join(process.cwd(), "matters", matter) : path.dirname(path.dirname(path.resolve(mdFile))));

  const rawMarkdown = fs.readFileSync(mdFile, "utf-8");
  const cleanMarkdown = stripHtmlComments(rawMarkdown);
  const title =
    options.title ||
    cleanMarkdown.match(/^#\s+(.+)$/m)?.[1] ||
    path.basename(mdFile, ".md");

  const baseName = path.basename(mdFile, ".md");
  const packageDir = path.join(matterDir, "output", `${baseName}_package`);
  fs.mkdirSync(path.join(packageDir, "exhibits"), { recursive: true });

  const generated = [];
  const doc1Path = path.join(packageDir, `01_${baseName}.docx`);
  await generateDocx(cleanMarkdown, { docType, title, date, outputPath: doc1Path });
  generated.push(doc1Path);

  const summarySource = findCompanionSource(matterDir, "case-summary");
  if (summarySource) {
    const doc2Path = path.join(packageDir, "02_Case_Summary.docx");
    await generateDocx(stripHtmlComments(fs.readFileSync(summarySource, "utf-8")), {
      docType: "legal-memo",
      title: "Matter Summary",
      date,
      outputPath: doc2Path,
    });
    generated.push(doc2Path);
  }

  const timelineSource = findCompanionSource(matterDir, "timeline");
  if (timelineSource) {
    const doc3Path = path.join(packageDir, "03_Timeline.docx");
    await generateDocx(stripHtmlComments(fs.readFileSync(timelineSource, "utf-8")), {
      docType: "legal-memo",
      title: "Timeline of Key Events",
      date,
      outputPath: doc3Path,
    });
    generated.push(doc3Path);
  }

  const exhibitIndexSource = findCompanionSource(matterDir, "exhibit-index");
  const exhibitIndexMd = exhibitIndexSource
    ? stripHtmlComments(fs.readFileSync(exhibitIndexSource, "utf-8"))
    : extractExhibitTableFromFiling(cleanMarkdown);
  if (exhibitIndexMd) {
    const doc4Path = path.join(packageDir, "04_Exhibit_Index.docx");
    await generateDocx(exhibitIndexMd, {
      docType: "exhibit-index",
      title: "Exhibit Index",
      date,
      outputPath: doc4Path,
    });
    generated.push(doc4Path);
  }

  const exhibitFiles = findExhibitFiles(matterDir);
  for (const exhibit of exhibitFiles) {
    const dest = path.join(packageDir, "exhibits", exhibit.filename);
    if (path.resolve(exhibit.fullPath) !== path.resolve(dest) && !fs.existsSync(dest)) {
      fs.copyFileSync(exhibit.fullPath, dest);
    }
  }

  const mainRefs = extractExhibitRefs(cleanMarkdown);
  const crossRefIssues = validateCrossRefs(mainRefs, exhibitFiles);
  return { packageDir, generated, exhibitCount: exhibitFiles.length, mainRefs, crossRefIssues };
}

export async function main() {
  const args = process.argv.slice(2);
  if (args.length === 0) {
    console.log("Usage: node lib/generate-package.js <main-filing.md> [--matter name] [--type doctype] [--date YYYY-MM-DD]");
    process.exit(1);
  }
  const mdFile = args[0];
  const opts = {};
  for (let i = 1; i < args.length; i++) {
    if (args[i] === "--matter" && args[i + 1]) opts.matter = args[++i];
    else if (args[i] === "--type" && args[i + 1]) opts.docType = args[++i];
    else if (args[i] === "--date" && args[i + 1]) opts.date = args[++i];
    else if (args[i] === "--title" && args[i + 1]) opts.title = args[++i];
  }
  const res = await generateFilingPackage(mdFile, opts);
  console.log(`Package complete (${res.generated.length} docs, ${res.exhibitCount} exhibits): ${res.packageDir}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((err) => {
    console.error("Package generation failed:", err.message);
    process.exit(1);
  });
}
