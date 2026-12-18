#!/usr/bin/env node

/**
 * Cross-Platform Vector Exhibit-Bundle PDF Builder (`lib/build-exhibit-pdf.js`)
 *
 * Merges a primary PDF (optional) + exhibit PDFs with navy divider pages and
 * optional Bates stamps across macOS, Linux, and Windows (falling back cleanly to
 * pdf-lib StandardFonts when no system TTF is installed).
 */

import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import { formatBatesNumber } from "./bates-numbering.js";

const FONT_CANDIDATES = {
  bold: [
    "/Applications/LibreOffice.app/Contents/Resources/fonts/truetype/Carlito-Bold.ttf",
    "/System/Library/Fonts/Supplemental/Arial Bold.ttf",
    "/usr/share/fonts/truetype/crosextra/Carlito-Bold.ttf",
    "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    "C:\\Windows\\Fonts\\arialbd.ttf",
    "C:\\Windows\\Fonts\\calibrib.ttf",
  ],
  oblique: [
    "/Applications/LibreOffice.app/Contents/Resources/fonts/truetype/Carlito-Italic.ttf",
    "/System/Library/Fonts/Supplemental/Arial Italic.ttf",
    "/usr/share/fonts/truetype/crosextra/Carlito-Italic.ttf",
    "/usr/share/fonts/truetype/liberation/LiberationSans-Italic.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Oblique.ttf",
    "C:\\Windows\\Fonts\\ariali.ttf",
    "C:\\Windows\\Fonts\\calibrii.ttf",
  ],
};

async function embedDividerFonts(doc) {
  const pick = async (candidates, fallbackStandard) => {
    for (const p of candidates) {
      if (fs.existsSync(p)) {
        return doc.embedFont(fs.readFileSync(p), { subset: true });
      }
    }
    return doc.embedFont(fallbackStandard);
  };
  return {
    bold: await pick(FONT_CANDIDATES.bold, StandardFonts.HelveticaBold),
    oblique: await pick(FONT_CANDIDATES.oblique, StandardFonts.HelveticaOblique),
  };
}

const NAVY = rgb(0x1b / 255, 0x3a / 255, 0x5c / 255);
const BLUE = rgb(0x4a / 255, 0x7f / 255, 0xb5 / 255);
const GREY = rgb(0x66 / 255, 0x66 / 255, 0x66 / 255);
const LETTER = [612, 792];

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--manifest" && argv[i + 1]) out.manifest = argv[++i];
    else if (argv[i] === "--max-bytes" && argv[i + 1]) out.maxBytes = Number(argv[++i]);
  }
  return out;
}

function resolveFromManifest(manifestPath, p) {
  return path.isAbsolute(p) ? p : path.resolve(path.dirname(manifestPath), p);
}

function drawCentered(page, text, { font, size, color, y }) {
  const width = font.widthOfTextAtSize(text, size);
  page.drawText(text, { x: (LETTER[0] - width) / 2, y, size, font, color });
}

function wrapCentered(page, text, { font, size, color, yStart, maxWidth, leading }) {
  const words = text.split(/\s+/);
  const lines = [];
  let cur = "";
  for (const w of words) {
    const trial = cur ? `${cur} ${w}` : w;
    if (font.widthOfTextAtSize(trial, size) > maxWidth && cur) {
      lines.push(cur);
      cur = w;
    } else {
      cur = trial;
    }
  }
  if (cur) lines.push(cur);
  let y = yStart;
  for (const ln of lines) {
    drawCentered(page, ln, { font, size, color, y });
    y -= leading;
  }
  return y;
}

async function addDivider(outDoc, fonts, ex) {
  const page = outDoc.addPage(LETTER);
  page.drawRectangle({ x: 72, y: 560, width: LETTER[0] - 144, height: 2, color: NAVY });
  drawCentered(page, `EXHIBIT ${ex.n}`, { font: fonts.bold, size: 30, color: NAVY, y: 500 });
  let y = wrapCentered(page, (ex.label || "").toUpperCase(), {
    font: fonts.bold,
    size: 13,
    color: NAVY,
    yStart: 455,
    maxWidth: LETTER[0] - 160,
    leading: 18,
  });
  if (ex.sublabel) {
    y = wrapCentered(page, ex.sublabel, {
      font: fonts.oblique,
      size: 11,
      color: BLUE,
      yStart: y - 8,
      maxWidth: LETTER[0] - 160,
      leading: 16,
    });
  }
  if (ex.pageNote) {
    drawCentered(page, ex.pageNote, { font: fonts.oblique, size: 9, color: GREY, y: y - 10 });
  }
  page.drawRectangle({ x: 72, y: 300, width: LETTER[0] - 144, height: 2, color: NAVY });
}

async function copyPages(outDoc, srcPath, pages, batesOpts = null) {
  const src = await PDFDocument.load(fs.readFileSync(srcPath), { ignoreEncryption: true });
  const total = src.getPageCount();
  const idxs =
    Array.isArray(pages) && pages.length
      ? pages.map((p) => {
          if (p < 1 || p > total) throw new Error(`Page ${p} out of range for ${path.basename(srcPath)} (${total} pages)`);
          return p - 1;
        })
      : src.getPageIndices();
  const copied = await outDoc.copyPages(src, idxs);
  copied.forEach((pg, idx) => {
    outDoc.addPage(pg);
    if (batesOpts && batesOpts.matter && batesOpts.font) {
      const stamp = formatBatesNumber({
        matter: batesOpts.matter,
        letter: String(batesOpts.letter),
        page: idx + 1,
      });
      const { width } = pg.getSize();
      const sw = batesOpts.font.widthOfTextAtSize(stamp, 9);
      pg.drawText(stamp, { x: Math.max(36, width - sw - 36), y: 18, size: 9, font: batesOpts.font, color: GREY });
    }
  });
  return idxs.length;
}

export async function buildExhibitPdfFromManifest(manifestPath, opts = {}) {
  const absManifest = path.resolve(manifestPath);
  const manifest = JSON.parse(fs.readFileSync(absManifest, "utf-8"));
  const maxBytes = opts.maxBytes || manifest.maxBytes || 15_000_000;

  const outDoc = await PDFDocument.create();
  outDoc.registerFontkit(fontkit);
  const useDividers = manifest.dividers !== false;
  const fonts = await embedDividerFonts(outDoc);

  let coverPages = 0;
  if (manifest.coverPdf) {
    const coverPath = resolveFromManifest(absManifest, manifest.coverPdf);
    if (!fs.existsSync(coverPath)) throw new Error(`Cover PDF not found: ${coverPath}`);
    const cover = await PDFDocument.load(fs.readFileSync(coverPath), { ignoreEncryption: true });
    const cp = await outDoc.copyPages(cover, cover.getPageIndices());
    cp.forEach((pg) => outDoc.addPage(pg));
    coverPages = cp.length;
  }

  let exhibitPages = 0;
  for (const ex of manifest.exhibits || []) {
    const srcPath = resolveFromManifest(absManifest, ex.source);
    if (!fs.existsSync(srcPath)) throw new Error(`Exhibit ${ex.n} source not found: ${srcPath}`);
    if (Array.isArray(ex.pages) && ex.pages.length) {
      ex.pageNote = `Excerpt: page${ex.pages.length > 1 ? "s" : ""} ${ex.pages.join(", ")} of source`;
    }
    if (useDividers) await addDivider(outDoc, fonts, ex);
    const bates = manifest.matter ? { matter: manifest.matter, letter: ex.n, font: fonts.bold } : null;
    exhibitPages += await copyPages(outDoc, srcPath, ex.pages, bates);
  }

  const outPath = resolveFromManifest(absManifest, manifest.output);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  const bytes = await outDoc.save();
  fs.writeFileSync(outPath, bytes);

  return {
    outputPath: outPath,
    totalPages: outDoc.getPageCount(),
    coverPages,
    exhibitPages,
    bytes: bytes.length,
    withinCap: bytes.length <= maxBytes,
  };
}

export async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!args.manifest) {
    console.error("Usage: node lib/build-exhibit-pdf.js --manifest <manifest.json> [--max-bytes N]");
    process.exit(1);
  }
  const result = await buildExhibitPdfFromManifest(args.manifest, { maxBytes: args.maxBytes });
  console.log(`Generated exhibit PDF (${result.totalPages} pages, ${(result.bytes / 1024).toFixed(1)} KB): ${result.outputPath}`);
  if (!result.withinCap) process.exitCode = 2;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((e) => {
    console.error("Exhibit bundle build failed:", e.message);
    process.exit(1);
  });
}
