/**
 * Markdown-to-DOCX Generator (`lib/docx-generator.js`)
 *
 * Converts Markdown deliverables into styled .docx files governed by
 * `lib/docx-theme.js` (advocacy, memo, agreement, exhibit-index).
 */

import fs from "node:fs";
import path from "node:path";
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  WidthType,
  HeadingLevel,
  AlignmentType,
  BorderStyle,
  PageNumber,
  NumberFormat,
  Header,
  Footer,
  PageBreak,
  UnderlineType,
} from "docx";

import {
  COLORS,
  FONTS,
  SIZES,
  TABLE_BORDERS,
  PLAIN_TABLE_BORDERS,
  TABLE_CELL_MARGIN,
  ACCENT_RULE,
  DOC_TYPES,
  STYLE_PROFILES,
  NUMBERING_CONFIG,
  buildDocumentStyles,
  headerRowShading,
  alternateRowShading,
} from "./docx-theme.js";

function stripFrontmatterAndComments(raw) {
  return raw
    .replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, "")
    .replace(/<!--[\s\S]*?-->/g, "");
}

function parseTable(tableLines) {
  const dataLines = tableLines.filter((line) => !/^\|[\s-:|]+\|$/.test(line));
  const rows = dataLines.map((line) =>
    line
      .replace(/^\|/, "")
      .replace(/\|$/, "")
      .split("|")
      .map((cell) => cell.trim())
  );
  return {
    type: "table",
    headers: rows[0] || [],
    rows: rows.slice(1),
  };
}

export function parseMarkdown(rawText) {
  const text = stripFrontmatterAndComments(rawText);
  const lines = text.split(/\r?\n/);
  const blocks = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (trimmed === "") {
      i++;
      continue;
    }
    if (/^\\pagebreak\s*$/.test(trimmed)) {
      blocks.push({ type: "pagebreak" });
      i++;
      continue;
    }
    if (/^---+\s*$/.test(trimmed) || /^\*\*\*+\s*$/.test(trimmed)) {
      blocks.push({ type: "hr" });
      i++;
      continue;
    }
    const headingMatch = line.match(/^(#{1,3})\s+(.+)$/);
    if (headingMatch) {
      blocks.push({
        type: "heading",
        level: headingMatch[1].length,
        text: headingMatch[2].trim(),
      });
      i++;
      continue;
    }
    if (trimmed.startsWith("|")) {
      const tableLines = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        tableLines.push(lines[i].trim());
        i++;
      }
      blocks.push(parseTable(tableLines));
      continue;
    }
    if (/^[-*]\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ""));
        i++;
      }
      blocks.push({ type: "list", ordered: false, items });
      continue;
    }
    if (/^\d+\.\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
        i++;
      }
      blocks.push({ type: "list", ordered: true, items });
      continue;
    }

    const paraLines = [];
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !lines[i].trim().startsWith("#") &&
      !lines[i].trim().startsWith("|") &&
      !/^---+\s*$/.test(lines[i].trim()) &&
      !/^\*\*\*+\s*$/.test(lines[i].trim()) &&
      !/^[-*]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i]);
      i++;
    }
    if (paraLines.length > 0) {
      blocks.push({ type: "paragraph", text: paraLines.join(" ") });
    }
  }
  return blocks;
}

function parseInlineText(text, baseOptions = {}, profile = STYLE_PROFILES.default) {
  const runs = [];
  const defFont = baseOptions.font || profile.bodyFont;
  const defColor = baseOptions.color || profile.bodyColor;
  const emphasisExtra =
    profile.emphasisUnderline && baseOptions.underline === undefined
      ? { underline: { type: UnderlineType.SINGLE } }
      : {};
  const regex = /(\*\*(.+?)\*\*|\*(.+?)\*|`(.+?)`|([^*`]+))/g;
  let match;

  while ((match = regex.exec(text)) !== null) {
    if (match[2]) {
      runs.push(
        new TextRun({
          text: match[2],
          font: defFont,
          size: baseOptions.size || SIZES.body,
          color: defColor,
          bold: true,
          ...emphasisExtra,
          ...baseOptions,
        })
      );
    } else if (match[3]) {
      runs.push(
        new TextRun({
          text: match[3],
          font: defFont,
          size: baseOptions.size || SIZES.body,
          color: defColor,
          italics: true,
          ...baseOptions,
        })
      );
    } else if (match[4]) {
      runs.push(
        new TextRun({
          text: match[4],
          font: FONTS.monospace,
          size: baseOptions.size || SIZES.body,
          color: profile.kind === "agreement" ? profile.bodyColor : COLORS.secondaryNavy,
          ...baseOptions,
        })
      );
    } else if (match[5]) {
      runs.push(
        new TextRun({
          text: match[5],
          font: defFont,
          size: baseOptions.size || SIZES.body,
          color: defColor,
          ...baseOptions,
        })
      );
    }
  }

  return runs.length > 0
    ? runs
    : [new TextRun({ text, font: defFont, size: baseOptions.size || SIZES.body, color: defColor, ...baseOptions })];
}

function makeHeading(block, profile) {
  if (profile.kind === "agreement") {
    const levelMap = { 1: HeadingLevel.HEADING_1, 2: HeadingLevel.HEADING_2, 3: HeadingLevel.HEADING_3 };
    if (block.level <= 2) {
      return new Paragraph({
        heading: levelMap[block.level] || HeadingLevel.HEADING_1,
        alignment: AlignmentType.CENTER,
        spacing: { before: 120, after: 240 },
        children: parseInlineText(
          block.text,
          {
            font: profile.headingFont,
            size: profile.titleSize,
            color: profile.titleColor,
            bold: true,
            italics: false,
            allCaps: profile.titleAllCaps,
          },
          profile
        ),
      });
    }
    return new Paragraph({
      heading: HeadingLevel.HEADING_3,
      alignment: AlignmentType.LEFT,
      spacing: { before: 240, after: 120 },
      keepNext: true,
      children: parseInlineText(
        block.text,
        {
          font: profile.headingFont,
          size: SIZES.body,
          color: profile.h3Color,
          bold: true,
          italics: false,
          underline: profile.sectionUnderline ? { type: UnderlineType.SINGLE } : undefined,
        },
        profile
      ),
    });
  }

  const levelMap = { 1: HeadingLevel.HEADING_1, 2: HeadingLevel.HEADING_2, 3: HeadingLevel.HEADING_3 };
  const colorMap = { 1: profile.h1Color, 2: profile.h2Color, 3: profile.h3Color };
  const sizeMap = { 1: SIZES.h1, 2: SIZES.h2, 3: SIZES.h3 };

  return new Paragraph({
    heading: levelMap[block.level] || HeadingLevel.HEADING_1,
    children: parseInlineText(
      block.text,
      {
        font: profile.headingFont,
        size: sizeMap[block.level] || SIZES.h1,
        color: colorMap[block.level] || profile.h1Color,
        bold: true,
        italics: block.level === 3 && profile.h3Italics,
      },
      profile
    ),
  });
}

function makeParagraph(block, profile) {
  const opts = {
    children: parseInlineText(block.text, {}, profile),
    alignment: profile.bodyAlignment,
    spacing: { line: profile.lineSpacing, after: profile.paraAfter },
  };
  if (profile.kind !== "agreement") opts.style = "body";
  return new Paragraph(opts);
}

function makeTable(block, profile) {
  const plain = profile.tableStyle === "plain";
  const borders = plain ? PLAIN_TABLE_BORDERS : TABLE_BORDERS;
  const rows = [];

  if (block.headers.length > 0) {
    rows.push(
      new TableRow({
        tableHeader: true,
        children: block.headers.map(
          (header) =>
            new TableCell({
              shading: plain ? undefined : headerRowShading(),
              margins: TABLE_CELL_MARGIN,
              children: [
                new Paragraph({
                  children: parseInlineText(
                    header,
                    {
                      font: plain ? profile.bodyFont : FONTS.heading,
                      size: SIZES.tableHeader,
                      color: plain ? profile.bodyColor : COLORS.white,
                      bold: true,
                    },
                    profile
                  ),
                  alignment: AlignmentType.LEFT,
                }),
              ],
            })
        ),
      })
    );
  }

  block.rows.forEach((row, rowIndex) => {
    rows.push(
      new TableRow({
        children: row.map(
          (cell) =>
            new TableCell({
              shading: plain ? undefined : alternateRowShading(rowIndex),
              margins: TABLE_CELL_MARGIN,
              children: [
                new Paragraph({
                  children: parseInlineText(
                    cell,
                    {
                      font: plain ? profile.bodyFont : FONTS.heading,
                      size: SIZES.tableBody,
                      color: plain ? profile.bodyColor : COLORS.bodyText,
                    },
                    profile
                  ),
                  alignment: AlignmentType.LEFT,
                }),
              ],
            })
        ),
      })
    );
  });

  return new Table({
    rows,
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders,
  });
}

function makeList(block, profile) {
  return block.items.map(
    (item) =>
      new Paragraph({
        numbering: {
          reference: block.ordered ? "legal-numbering" : "bullet-list",
          level: 0,
        },
        children: parseInlineText(item, {}, profile),
        alignment: profile.bodyAlignment,
        spacing: { line: profile.lineSpacing, after: 60 },
      })
  );
}

function makeHorizontalRule(profile) {
  const rule =
    profile.kind === "agreement"
      ? { style: BorderStyle.SINGLE, size: 6, color: "000000", space: 6 }
      : ACCENT_RULE;
  return new Paragraph({
    border: { bottom: rule },
    spacing: { before: 120, after: 120 },
    children: [],
  });
}

function blockToDocxElements(block, profile) {
  switch (block.type) {
    case "heading":
      return [makeHeading(block, profile)];
    case "paragraph":
      return [makeParagraph(block, profile)];
    case "table":
      return [makeTable(block, profile)];
    case "list":
      return makeList(block, profile);
    case "hr":
      return [makeHorizontalRule(profile)];
    case "pagebreak":
      return [new Paragraph({ children: [new PageBreak()] })];
    default:
      return [];
  }
}

function buildDefaultHeader(title, date) {
  return new Header({
    children: [
      new Paragraph({
        alignment: AlignmentType.RIGHT,
        border: {
          bottom: { style: BorderStyle.SINGLE, size: 4, color: COLORS.lightBorder, space: 4 },
        },
        children: [
          new TextRun({ text: title || "", font: FONTS.heading, size: SIZES.header, color: COLORS.brandNavy }),
          new TextRun({ text: date ? `  |  ${date}` : "", font: FONTS.heading, size: SIZES.header, color: COLORS.secondaryText }),
        ],
      }),
    ],
  });
}

function buildEmptyHeader() {
  return new Header({ children: [new Paragraph({ children: [] })] });
}

function buildAgreementFooter(profile) {
  return new Footer({
    children: [
      new Paragraph({
        alignment: AlignmentType.RIGHT,
        children: [
          new TextRun({ children: [PageNumber.CURRENT], font: profile.bodyFont, size: SIZES.footer, color: COLORS.secondaryText }),
        ],
      }),
    ],
  });
}

function buildFooter() {
  return new Footer({
    children: [
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [
          new TextRun({ text: "Page ", font: FONTS.heading, size: SIZES.footer, color: COLORS.secondaryText }),
          new TextRun({ children: [PageNumber.CURRENT], font: FONTS.heading, size: SIZES.footer, color: COLORS.secondaryText }),
          new TextRun({ text: " of ", font: FONTS.heading, size: SIZES.footer, color: COLORS.secondaryText }),
          new TextRun({ children: [PageNumber.TOTAL_PAGES], font: FONTS.heading, size: SIZES.footer, color: COLORS.secondaryText }),
        ],
      }),
    ],
  });
}

export async function generateDocx(markdownContent, options = {}) {
  const docType = options.docType || "business-letter";
  const config = DOC_TYPES[docType] || DOC_TYPES["business-letter"];
  const profile = STYLE_PROFILES[config.styleProfile] || STYLE_PROFILES.default;
  const title = options.title || "";
  const date = options.date || new Date().toISOString().split("T")[0];

  const blocks = parseMarkdown(markdownContent);
  const children = [];
  for (const block of blocks) {
    children.push(...blockToDocxElements(block, profile));
  }

  const doc = new Document({
    styles: buildDocumentStyles(profile),
    numbering: NUMBERING_CONFIG,
    sections: [
      {
        properties: {
          page: {
            size: { width: 12240, height: 15840 },
            margin: config.margins,
            pageNumbers: { start: 1, formatType: NumberFormat.DECIMAL },
          },
        },
        headers: profile.runningHeader
          ? { default: buildDefaultHeader(title, date), first: buildEmptyHeader() }
          : { default: buildEmptyHeader(), first: buildEmptyHeader() },
        footers: {
          default: profile.footerStyle === "pageNumber" ? buildAgreementFooter(profile) : buildFooter(),
        },
        children,
      },
    ],
  });

  const outputPath =
    options.outputPath ||
    path.join(process.cwd(), "matters", "_template", "output", `document_${date}.docx`);

  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  const buffer = await Packer.toBuffer(doc);
  fs.writeFileSync(outputPath, buffer);
  return outputPath;
}

export async function main() {
  const args = process.argv.slice(2);
  if (args.length === 0) {
    console.log("Usage: node lib/generate.js <markdown-file> [--type doctype] [--output path] [--outdir dir] [--title title] [--date YYYY-MM-DD]");
    console.log("\nDocument types:", Object.keys(DOC_TYPES).join(", "));
    process.exit(1);
  }

  const mdFile = args[0];
  let docType = "business-letter";
  let outputPath = null;
  let outDir = null;
  let title = "";
  let date = new Date().toISOString().split("T")[0];

  for (let i = 1; i < args.length; i++) {
    if (args[i] === "--type" && args[i + 1]) docType = args[++i];
    else if (args[i] === "--output" && args[i + 1]) outputPath = args[++i];
    else if (args[i] === "--title" && args[i + 1]) title = args[++i];
    else if (args[i] === "--date" && args[i + 1]) date = args[++i];
    else if (args[i] === "--outdir" && args[i + 1]) outDir = args[++i];
  }

  if (!fs.existsSync(mdFile)) {
    console.error(`File not found: ${mdFile}`);
    process.exit(1);
  }

  const markdown = fs.readFileSync(mdFile, "utf-8");
  const cleanMarkdown = stripFrontmatterAndComments(markdown);

  if (!outputPath) {
    const baseName = path.basename(mdFile, ".md");
    const dir = outDir || path.dirname(mdFile);
    outputPath = path.join(dir, `${baseName}.docx`);
  }

  if (!title) {
    const titleMatch = cleanMarkdown.match(/^#\s+(.+)$/m);
    title = titleMatch ? titleMatch[1] : path.basename(mdFile, ".md");
  }

  const result = await generateDocx(markdown, { docType, outputPath, title, date });
  console.log(`Generated: ${result}`);
}
