#!/usr/bin/env node

/**
 * Parameterized Court-Pleading DOCX Generator (`lib/generate-court-pleading.js`)
 *
 * Renders double-spaced, numbered-paragraph court pleadings & motions with a
 * standard 2-column caption box derived entirely from YAML frontmatter or CLI flags
 * (zero hardcoded party, bureau, or statutory strings).
 *
 * Usage:
 *   node lib/generate-court-pleading.js <source.md> <output.docx> \
 *     [--court "UNITED STATES DISTRICT COURT"] [--division "FOR THE DISTRICT OF DELAWARE"] \
 *     [--plaintiff "Acme Software LLC"] [--defendant "Northstar Cloud, Inc."] \
 *     [--case-no "Civil Action No. 1:26-cv-00100"] [--title "COMPLAINT FOR BREACH OF CONTRACT"]
 */

import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  AlignmentType,
  BorderStyle,
  HeadingLevel,
  WidthType,
  Footer,
  PageNumber,
  convertInchesToTwip,
} from "docx";
import { FONTS, MARGINS, STYLE_PROFILES, buildDocumentStyles } from "./docx-theme.js";

const FONT = FONTS.body;
const SIZE = 24; // 12pt
const BLACK = "000000";
const DOUBLE = 480;
const SINGLE = 240;

function parseSimpleFrontmatter(raw) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) return { meta: {}, body: raw };
  const meta = {};
  for (const line of match[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z0-9_]+):\s*(.+)$/);
    if (kv) {
      meta[kv[1].trim()] = kv[2].trim().replace(/^["']|["']$/g, "");
    }
  }
  return { meta, body: raw.slice(match[0].length) };
}

function inlineRuns(text, opts = {}) {
  const base = { font: FONT, size: SIZE, color: BLACK, ...opts };
  const parts = text.split(/(\*\*[^*]+\*\*)/g).filter((s) => s !== "");
  if (parts.length === 0) return [new TextRun({ ...base, text: "" })];
  return parts.map((p) => {
    const m = p.match(/^\*\*([\s\S]+)\*\*$/);
    return new TextRun({ ...base, text: m ? m[1] : p, bold: m ? true : base.bold });
  });
}

function bodyPara(text, { firstLine = false } = {}) {
  return new Paragraph({
    spacing: { line: DOUBLE, after: 0 },
    alignment: AlignmentType.LEFT,
    indent: firstLine ? { firstLine: convertInchesToTwip(0.5) } : undefined,
    children: inlineRuns(text),
  });
}

function sectionHeading(text, level = HeadingLevel.HEADING_2) {
  return new Paragraph({
    heading: level,
    spacing: { before: 360, after: 120, line: SINGLE },
    alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: text.toUpperCase(), bold: true, font: FONT, size: SIZE, color: BLACK })],
  });
}

function subHeading(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_3,
    spacing: { before: 200, after: 60, line: SINGLE },
    alignment: AlignmentType.LEFT,
    children: [new TextRun({ text, bold: true, italics: true, font: FONT, size: SIZE, color: BLACK })],
  });
}

function sigPara(text) {
  return new Paragraph({
    spacing: { line: SINGLE, after: 0 },
    alignment: AlignmentType.LEFT,
    children: [new TextRun({ text, font: FONT, size: SIZE, color: BLACK })],
  });
}

const NO_BORDER = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
const NO_BORDERS = {
  top: NO_BORDER,
  bottom: NO_BORDER,
  left: NO_BORDER,
  right: NO_BORDER,
  insideHorizontal: NO_BORDER,
  insideVertical: NO_BORDER,
};

function buildCaption(cfg) {
  const court1 = cfg.court || "IN THE TRIAL COURT OF COMPETENT JURISDICTION";
  const court2 = cfg.division || "[COURT / JUDICIAL DISTRICT]";
  const plaintiff = cfg.plaintiff || "[PLAINTIFF]";
  const plaintiffRole = cfg.plaintiff_role || "Plaintiff,";
  const defendants = (cfg.defendant || "[DEFENDANT]").split(";").map((s) => s.trim()).filter(Boolean);
  const defendantRole = defendants.length > 1 ? "Defendants." : "Defendant.";
  const civilNo = cfg.case_no || "Case No. ____________________";
  const titleLines = (cfg.title || "PLEADING").split("|").map((s) => s.trim()).filter(Boolean);

  const partyLines = [
    `${plaintiff},`,
    `          ${plaintiffRole}`,
    "",
    "          v.",
    "",
    ...defendants.map((d, idx) => (idx < defendants.length - 1 ? `${d};` : `${d},`)),
    `          ${defendantRole}`,
  ];

  const out = [];
  out.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { line: SINGLE, after: 0 },
      children: [new TextRun({ text: court1, bold: true, font: FONT, size: SIZE, color: BLACK })],
    })
  );
  out.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { line: SINGLE, after: 200 },
      children: [new TextRun({ text: court2, bold: true, font: FONT, size: SIZE, color: BLACK })],
    })
  );

  const leftCell = new TableCell({
    width: { size: 60, type: WidthType.PERCENTAGE },
    borders: { ...NO_BORDERS, right: { style: BorderStyle.SINGLE, size: 6, color: BLACK } },
    children: partyLines.map(
      (l) =>
        new Paragraph({
          spacing: { line: SINGLE, after: 0 },
          children: [new TextRun({ text: l || " ", font: FONT, size: SIZE, color: BLACK })],
        })
    ),
  });

  const rightCell = new TableCell({
    width: { size: 40, type: WidthType.PERCENTAGE },
    margins: { left: 180 },
    borders: NO_BORDERS,
    children: [
      new Paragraph({ spacing: { line: SINGLE, after: 0 }, children: [new TextRun({ text: " ", font: FONT, size: SIZE })] }),
      new Paragraph({ spacing: { line: SINGLE, after: 0 }, children: [new TextRun({ text: civilNo, font: FONT, size: SIZE, color: BLACK })] }),
    ],
  });

  out.push(
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      borders: NO_BORDERS,
      rows: [new TableRow({ children: [leftCell, rightCell] })],
    })
  );

  out.push(
    new Paragraph({
      heading: HeadingLevel.HEADING_1,
      spacing: { before: 240, after: 240, line: SINGLE },
      alignment: AlignmentType.CENTER,
      children: titleLines.flatMap((l, i) => [
        ...(i ? [new TextRun({ break: 1 })] : []),
        new TextRun({ text: l.toUpperCase(), bold: true, font: FONT, size: SIZE, color: BLACK }),
      ]),
    })
  );
  return out;
}

function buildTable(rows) {
  const trs = rows.map(
    (cells, ri) =>
      new TableRow({
        tableHeader: ri === 0,
        children: cells.map(
          (c) =>
            new TableCell({
              margins: { top: 60, bottom: 60, left: 100, right: 100 },
              borders: {
                top: { style: BorderStyle.SINGLE, size: 4, color: "888888" },
                bottom: { style: BorderStyle.SINGLE, size: 4, color: "888888" },
                left: { style: BorderStyle.SINGLE, size: 4, color: "888888" },
                right: { style: BorderStyle.SINGLE, size: 4, color: "888888" },
              },
              children: [
                new Paragraph({
                  spacing: { line: SINGLE, after: 0 },
                  children: [new TextRun({ text: c, bold: ri === 0, font: FONT, size: 20, color: BLACK })],
                }),
              ],
            })
        ),
      })
  );
  return new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows: trs });
}

function parseBody(lines) {
  const children = [];
  let i = 0;
  let inSig = false;

  while (i < lines.length) {
    const t = lines[i].trim();
    if (t === "" || /^_{5,}$/.test(t) || t === "---") {
      i++;
      continue;
    }

    if (t.startsWith("|")) {
      const tbl = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        const cells = lines[i]
          .trim()
          .replace(/^\|/, "")
          .replace(/\|$/, "")
          .split("|")
          .map((s) => s.trim());
        if (!cells.every((c) => /^[-: ]*$/.test(c))) tbl.push(cells);
        i++;
      }
      if (tbl.length) children.push(buildTable(tbl));
      continue;
    }

    if (t.startsWith("# ")) {
      // Top-level heading already rendered in caption title unless different
      i++;
      continue;
    }
    if (t.startsWith("## ")) {
      const h = t.replace(/^##\s+/, "");
      if (/^EXHIBIT LIST/i.test(h)) {
        children.push(
          new Paragraph({
            heading: HeadingLevel.HEADING_2,
            pageBreakBefore: true,
            spacing: { after: 120, line: SINGLE },
            alignment: AlignmentType.CENTER,
            children: [new TextRun({ text: h.toUpperCase(), bold: true, font: FONT, size: SIZE, color: BLACK })],
          })
        );
      } else {
        children.push(sectionHeading(h));
      }
      i++;
      continue;
    }
    if (t.startsWith("### ")) {
      children.push(subHeading(t.replace(/^###\s+/, "")));
      i++;
      continue;
    }

    if (/^Respectfully submitted/i.test(t)) inSig = true;
    if (inSig) {
      children.push(sigPara(t));
      i++;
      continue;
    }

    if (/^\d+\.\s/.test(t)) {
      children.push(bodyPara(t, { firstLine: true }));
      i++;
      continue;
    }

    children.push(bodyPara(t));
    i++;
  }
  return children;
}

export async function generateCourtPleading(markdownContent, outputPath, cliOverrides = {}) {
  const cleaned = markdownContent.replace(/<!--[\s\S]*?-->/g, "");
  const { meta, body } = parseSimpleFrontmatter(cleaned);
  const firstH1 = body.match(/^#\s+(.+)$/m)?.[1];
  const cfg = {
    ...meta,
    ...Object.fromEntries(Object.entries(cliOverrides).filter(([, v]) => v)),
  };
  if (!cfg.title && firstH1) cfg.title = firstH1;

  const lines = body.split(/\r?\n/);
  const children = [...buildCaption(cfg), ...parseBody(lines)];

  const doc = new Document({
    styles: buildDocumentStyles(STYLE_PROFILES.pleading),
    sections: [
      {
        properties: {
          page: {
            size: { width: 12240, height: 15840 },
            margin: MARGINS.pleading,
          },
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 20, color: BLACK })],
              }),
            ],
          }),
        },
        children,
      },
    ],
  });

  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  const buf = await Packer.toBuffer(doc);
  fs.writeFileSync(outputPath, buf);
  return outputPath;
}

export async function main() {
  const argv = process.argv.slice(2);
  if (argv.length < 2) {
    console.error("Usage: node lib/generate-court-pleading.js <source.md> <output.docx> [--court ...] [--division ...] [--plaintiff ...] [--defendant ...] [--case-no ...] [--title ...]");
    process.exit(1);
  }
  const src = argv[0];
  const out = argv[1];
  const overrides = {};
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === "--court") overrides.court = argv[++i];
    else if (argv[i] === "--division") overrides.division = argv[++i];
    else if (argv[i] === "--plaintiff") overrides.plaintiff = argv[++i];
    else if (argv[i] === "--plaintiff-role") overrides.plaintiff_role = argv[++i];
    else if (argv[i] === "--defendant") overrides.defendant = argv[++i];
    else if (argv[i] === "--case-no") overrides.case_no = argv[++i];
    else if (argv[i] === "--title") overrides.title = argv[++i];
  }
  const md = fs.readFileSync(src, "utf-8");
  await generateCourtPleading(md, out, overrides);
  console.log(`Generated: ${out}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((e) => {
    console.error("Generation failed:", e.message);
    process.exit(1);
  });
}
