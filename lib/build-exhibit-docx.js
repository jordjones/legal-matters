#!/usr/bin/env node

/**
 * Manifest-Driven Exhibit-Bundle DOCX Builder (`lib/build-exhibit-docx.js`)
 *
 * Reads all cover titles, subtitles, party captions, and exhibit metadata strictly
 * from `manifest.json` (zero hardcoded case or statutory strings).
 */

import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  ImageRun,
  AlignmentType,
  convertInchesToTwip,
  PageNumber,
  Footer,
} from "docx";

const NAVY = "1B3A5C";
const GREY = "666666";
const BLACK = "000000";

function parseArgs(argv) {
  const o = { dpi: 100, quality: 60 };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--manifest") o.manifest = argv[++i];
    else if (argv[i] === "--dpi") o.dpi = parseInt(argv[++i], 10);
    else if (argv[i] === "--quality") o.quality = parseInt(argv[++i], 10);
  }
  if (!o.manifest) {
    console.error("Usage: node lib/build-exhibit-docx.js --manifest <manifest.json> [--dpi 100] [--quality 60]");
    process.exit(1);
  }
  return o;
}

function jpegSize(buf) {
  let i = 2;
  while (i < buf.length) {
    if (buf[i] !== 0xff) {
      i++;
      continue;
    }
    const marker = buf[i + 1];
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      return { h: buf.readUInt16BE(i + 5), w: buf.readUInt16BE(i + 7) };
    }
    i += 2 + buf.readUInt16BE(i + 2);
  }
  return { w: 850, h: 1100 };
}

export function buildExhibitHeaderElements(manifest) {
  const packetTitle = manifest.packetTitle || "EXHIBIT PACKET";
  const exhibits = Array.isArray(manifest.exhibits) ? manifest.exhibits : [];
  const defaultRange = exhibits.length
    ? `Exhibits ${exhibits[0].n} through ${exhibits[exhibits.length - 1].n}`
    : "Supporting Exhibits";
  const packetSubtitle = manifest.packetSubtitle || defaultRange;

  const children = [
    new Paragraph({
      spacing: { before: 1200, after: 120 },
      alignment: AlignmentType.CENTER,
      children: [new TextRun({ text: packetTitle.toUpperCase(), bold: true, size: 48, color: NAVY, font: "Calibri" })],
    }),
    new Paragraph({
      spacing: { after: 360 },
      alignment: AlignmentType.CENTER,
      children: [new TextRun({ text: packetSubtitle, italics: true, size: 26, color: BLACK, font: "Calibri" })],
    }),
    new Paragraph({
      spacing: { after: 120 },
      children: [new TextRun({ text: "Index of Exhibits", bold: true, size: 26, color: NAVY, font: "Calibri" })],
    }),
  ];

  for (const ex of exhibits) {
    children.push(
      new Paragraph({
        spacing: { after: 40 },
        children: [
          new TextRun({ text: `Exhibit ${ex.n}.  `, bold: true, size: 22, color: BLACK, font: "Calibri" }),
          new TextRun({ text: ex.label, size: 22, color: BLACK, font: "Calibri" }),
        ],
      })
    );
  }
  return children;
}

function divider(nLabel, title, sub) {
  const kids = [
    new Paragraph({
      pageBreakBefore: true,
      spacing: { before: 2400, after: 240 },
      alignment: AlignmentType.CENTER,
      children: [new TextRun({ text: nLabel.toUpperCase(), bold: true, size: 44, color: NAVY, font: "Calibri" })],
    }),
  ];
  if (title) {
    kids.push(
      new Paragraph({
        spacing: { after: 120 },
        alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: title, italics: true, size: 28, color: BLACK, font: "Calibri" })],
      })
    );
  }
  if (sub) {
    kids.push(
      new Paragraph({
        spacing: { after: 0 },
        alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: sub, size: 20, color: GREY, font: "Calibri" })],
      })
    );
  }
  return kids;
}

function rasterize(srcPdf, tag, tmpDir, dpi, quality) {
  const prefix = path.join(tmpDir, tag);
  execFileSync("pdftoppm", ["-jpeg", "-jpegopt", `quality=${quality}`, "-r", String(dpi), srcPdf, prefix], {
    stdio: ["ignore", "ignore", "inherit"],
  });
  return fs
    .readdirSync(tmpDir)
    .filter((f) => f.startsWith(path.basename(tag) + "-") && f.endsWith(".jpg"))
    .sort((a, b) => {
      const na = parseInt(a.match(/-(\d+)\.jpg$/)?.[1] || "0", 10);
      const nb = parseInt(b.match(/-(\d+)\.jpg$/)?.[1] || "0", 10);
      return na - nb;
    })
    .map((f) => path.join(tmpDir, f));
}

function fitPx(w, h) {
  const maxW = 6.5 * 96;
  const maxH = 9.0 * 96;
  const scale = Math.min(maxW / w, maxH / h, 1);
  return { width: Math.round(w * scale), height: Math.round(h * scale) };
}

function imagePages(files, children) {
  let n = 0;
  for (const f of files) {
    const data = fs.readFileSync(f);
    const { w, h } = jpegSize(data);
    const dim = fitPx(w, h);
    children.push(
      new Paragraph({
        pageBreakBefore: true,
        alignment: AlignmentType.CENTER,
        spacing: { after: 0 },
        children: [new ImageRun({ type: "jpg", data, transformation: { width: dim.width, height: dim.height } })],
      })
    );
    n++;
  }
  return n;
}

export async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const manifestPath = path.resolve(opts.manifest);
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf-8"));
  const resolveRel = (p) => (path.isAbsolute(p) ? p : path.resolve(path.dirname(manifestPath), p));
  const outDocx = resolveRel(manifest.output).replace(/\.pdf$/i, "").replace(/\.docx$/i, "") + ".docx";

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "exhibit-docx-"));
  const children = buildExhibitHeaderElements(manifest);
  let totalImages = 0;

  if (manifest.coverPdf) {
    const coverPath = resolveRel(manifest.coverPdf);
    if (fs.existsSync(coverPath)) {
      children.push(
        ...divider(
          manifest.coverLabel || "Primary Submission",
          manifest.coverTitle || manifest.packetTitle || "Primary Document",
          manifest.coverSubtitle || ""
        )
      );
      const coverFiles = rasterize(coverPath, "cover", tmpDir, opts.dpi, opts.quality);
      totalImages += imagePages(coverFiles, children);
    }
  }

  let idx = 0;
  for (const ex of manifest.exhibits || []) {
    const srcPath = resolveRel(ex.source);
    const tag = "ex_" + String(ex.n).replace(/[^A-Za-z0-9]/g, "") + "_" + idx++;
    const files = rasterize(srcPath, tag, tmpDir, opts.dpi, opts.quality);
    children.push(...divider("Exhibit " + ex.n, ex.label, ex.sublabel || ""));
    totalImages += imagePages(files, children);
  }

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            size: { width: 12240, height: 15840 },
            margin: {
              top: convertInchesToTwip(1),
              right: convertInchesToTwip(1),
              bottom: convertInchesToTwip(1),
              left: convertInchesToTwip(1),
            },
          },
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new TextRun({ children: [PageNumber.CURRENT], size: 18, color: GREY, font: "Calibri" })],
              }),
            ],
          }),
        },
        children,
      },
    ],
  });

  const buf = await Packer.toBuffer(doc);
  fs.mkdirSync(path.dirname(outDocx), { recursive: true });
  fs.writeFileSync(outDocx, buf);
  fs.rmSync(tmpDir, { recursive: true, force: true });
  console.log(`Generated exhibit DOCX (${totalImages} rasterized pages): ${outDocx}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((e) => {
    console.error("DOCX build failed:", e.message);
    process.exit(1);
  });
}
