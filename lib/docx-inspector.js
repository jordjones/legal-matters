/**
 * Profile-Aware DOCX Inspector (`lib/docx-inspector.js`)
 *
 * Inspects generated .docx XML across all 5 theme profiles (`default`, `memo`,
 * `agreement`, `pleading`, `exhibit`), comparing content completeness against
 * source Markdown and auditing typography, colors, and table integrity.
 */

import fs from "node:fs";
import path from "node:path";
import JSZip from "jszip";
import { COLORS, FONTS, DOC_TYPES, STYLE_PROFILES } from "./docx-theme.js";

function expectedFontsForProfile(profile) {
  if (profile && profile.kind === "agreement") {
    return [FONTS.serif, FONTS.serifFallback, FONTS.monospace];
  }
  if (profile && profile.kind === "pleading") {
    return [FONTS.body, FONTS.bodyFallback, FONTS.monospace];
  }
  return [FONTS.body, FONTS.heading, FONTS.monospace];
}

function decodeXmlEntities(text) {
  return text
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

function extractTextRuns(xml) {
  const texts = [];
  const regex = /<w:t[^>]*>([^<]*)<\/w:t>/g;
  let match;
  while ((match = regex.exec(xml)) !== null) {
    texts.push(decodeXmlEntities(match[1]));
  }
  return texts.join("");
}

function extractParagraphs(xml) {
  const paragraphs = [];
  const paraRegex = /<w:p[ >][\s\S]*?<\/w:p>/g;
  let match;

  while ((match = paraRegex.exec(xml)) !== null) {
    const paraXml = match[0];
    const text = extractTextRuns(paraXml);
    const headingMatch = paraXml.match(/<w:pStyle w:val="Heading(\d)"/);
    const styleMatch = paraXml.match(/<w:pStyle w:val="([^"]+)"/);
    const fontMatch = paraXml.match(/<w:rFonts[^>]*w:ascii="([^"]+)"/);
    const sizeMatch = paraXml.match(/<w:sz w:val="(\d+)"/);
    const colorMatch = paraXml.match(/<w:color w:val="([^"]+)"/);
    const hasBold = /<w:b\s*\/>|<w:b w:val="true"/.test(paraXml);
    const hasNumbering = /<w:numId/.test(paraXml);

    if (text.trim() || headingMatch) {
      paragraphs.push({
        text: text.trim(),
        heading: headingMatch ? parseInt(headingMatch[1], 10) : null,
        style: styleMatch ? styleMatch[1] : null,
        font: fontMatch ? fontMatch[1] : null,
        size: sizeMatch ? parseInt(sizeMatch[1], 10) : null,
        color: colorMatch ? colorMatch[1] : null,
        bold: hasBold,
        isList: hasNumbering,
      });
    }
  }
  return paragraphs;
}

function extractTables(xml) {
  const tables = [];
  const tableRegex = /<w:tbl>[\s\S]*?<\/w:tbl>/g;
  let match;

  while ((match = tableRegex.exec(xml)) !== null) {
    const tableXml = match[0];
    const rows = [];
    const rowRegex = /<w:tr[ >][\s\S]*?<\/w:tr>/g;
    let rowMatch;

    while ((rowMatch = rowRegex.exec(tableXml)) !== null) {
      const rowXml = rowMatch[0];
      const cells = [];
      const cellRegex = /<w:tc>[\s\S]*?<\/w:tc>/g;
      let cellMatch;
      while ((cellMatch = cellRegex.exec(rowXml)) !== null) {
        cells.push(extractTextRuns(cellMatch[0]).trim());
      }
      const isHeader = /<w:tblHeader/.test(rowXml);
      const shadingMatch = rowXml.match(/<w:shd[^>]*w:fill="([^"]+)"/);
      const isNavyHeader =
        shadingMatch && shadingMatch[1].toUpperCase() === COLORS.brandNavy.toUpperCase();
      rows.push({ cells, isHeader: isHeader || isNavyHeader });
    }

    tables.push({
      rowCount: rows.length,
      colCount: rows[0]?.cells.length || 0,
      hasHeaderRow: rows[0]?.isHeader || false,
      rows,
    });
  }
  return tables;
}

function extractPageSetup(xml) {
  const setup = {};
  const pgSzMatch = xml.match(/<w:pgSz w:w="(\d+)" w:h="(\d+)"/);
  if (pgSzMatch) {
    setup.widthTwips = parseInt(pgSzMatch[1], 10);
    setup.heightTwips = parseInt(pgSzMatch[2], 10);
    setup.widthInches = (setup.widthTwips / 1440).toFixed(2);
    setup.heightInches = (setup.heightTwips / 1440).toFixed(2);
  }
  const pgMarMatch = xml.match(
    /<w:pgMar\s+w:top="(\d+)"\s+w:right="(\d+)"\s+w:bottom="(\d+)"\s+w:left="(\d+)"/
  );
  if (pgMarMatch) {
    setup.margins = {
      top: (parseInt(pgMarMatch[1], 10) / 1440).toFixed(2) + '"',
      right: (parseInt(pgMarMatch[2], 10) / 1440).toFixed(2) + '"',
      bottom: (parseInt(pgMarMatch[3], 10) / 1440).toFixed(2) + '"',
      left: (parseInt(pgMarMatch[4], 10) / 1440).toFixed(2) + '"',
    };
  }
  return setup;
}

function extractStyleInventory(xml) {
  const fonts = new Set();
  const colors = new Set();
  const sizes = new Set();

  let m;
  const fontRegex = /w:ascii="([^"]+)"/g;
  while ((m = fontRegex.exec(xml)) !== null) fonts.add(m[1]);

  const colorRegex = /<w:color w:val="([^"]+)"/g;
  while ((m = colorRegex.exec(xml)) !== null) colors.add(m[1].toUpperCase());

  const sizeRegex = /<w:sz w:val="(\d+)"/g;
  while ((m = sizeRegex.exec(xml)) !== null) sizes.add(parseInt(m[1], 10));

  return { fonts: [...fonts], colors: [...colors], sizes: [...sizes].sort((a, b) => a - b) };
}

function parseSourceForComparison(rawMarkdown) {
  const markdown = rawMarkdown
    .replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, "")
    .replace(/<!--[\s\S]*?-->/g, "");
  const elements = {
    headings: [],
    listItems: [],
    boldPhrases: [],
    paragraphCount: 0,
    tableCount: 0,
  };

  const lines = markdown.split(/\r?\n/);
  for (const line of lines) {
    const hMatch = line.match(/^(#{1,3})\s+(.+)$/);
    if (hMatch) {
      elements.headings.push({
        level: hMatch[1].length,
        text: hMatch[2].replace(/\*\*/g, "").trim(),
      });
      continue;
    }
    if (/^[-*]\s+/.test(line.trim()) || /^\d+\.\s+/.test(line.trim())) {
      elements.listItems.push(line.trim().replace(/^[-*]\s+/, "").replace(/^\d+\.\s+/, ""));
      continue;
    }
    if (line.trim() && !line.trim().startsWith("|") && !/^---/.test(line.trim())) {
      elements.paragraphCount++;
    }
  }

  let inTable = false;
  for (const line of lines) {
    if (line.trim().startsWith("|") && !inTable) {
      inTable = true;
      elements.tableCount++;
    } else if (!line.trim().startsWith("|")) {
      inTable = false;
    }
  }

  const boldRegex = /\*\*([^*]+)\*\*/g;
  let bm;
  while ((bm = boldRegex.exec(markdown)) !== null) {
    elements.boldPhrases.push(bm[1].trim());
  }
  return elements;
}

function compareWithSource(docxData, sourceElements, profile) {
  const findings = [];
  const isPleading = profile && profile.kind === "pleading";

  const docxHeadings = docxData.paragraphs
    .filter((p) => p.heading)
    .map((p) => ({ level: p.heading, text: p.text }));

  for (const srcH of sourceElements.headings) {
    if (isPleading && srcH.level === 1) continue; // rendered inside caption title block
    const found = docxHeadings.some((dh) =>
      dh.text.toLowerCase().includes(srcH.text.toLowerCase().substring(0, 20))
    );
    if (!found) {
      findings.push({
        severity: "HIGH",
        category: "MISSING_CONTENT",
        detail: `Heading not found in docx: "${srcH.text}" (level ${srcH.level})`,
      });
    }
  }

  // Pleadings emit 1 leading caption table before body tables
  const expectedTableCount = isPleading
    ? sourceElements.tableCount + 1
    : sourceElements.tableCount;

  if (expectedTableCount !== docxData.tables.length) {
    findings.push({
      severity: expectedTableCount > docxData.tables.length ? "HIGH" : "MEDIUM",
      category: "TABLE_COUNT",
      detail: `Expected ${expectedTableCount} table(s), docx has ${docxData.tables.length}`,
    });
  }

  for (let i = 0; i < docxData.tables.length; i++) {
    if (isPleading && i === 0) continue; // Caption box intentionally has no header row
    const t = docxData.tables[i];
    if (!t.hasHeaderRow) {
      findings.push({
        severity: "MEDIUM",
        category: "TABLE_STYLE",
        detail: `Table ${i + 1}: no header row detected`,
      });
    }
  }

  const allDocxText = docxData.paragraphs.map((p) => p.text).join(" ");
  for (const phrase of sourceElements.boldPhrases) {
    if (phrase.length > 10 && !allDocxText.includes(phrase.substring(0, 20))) {
      findings.push({
        severity: "MEDIUM",
        category: "MISSING_CONTENT",
        detail: `Bold phrase may be missing: "${phrase.substring(0, 50)}..."`,
      });
    }
  }

  return findings;
}

function auditStyles(styleInventory, expectedFonts = [FONTS.body, FONTS.heading, FONTS.monospace]) {
  const findings = [];
  const expectedColors = [
    COLORS.brandNavy,
    COLORS.secondaryNavy,
    COLORS.bodyText,
    COLORS.secondaryText,
    COLORS.white,
    COLORS.tertiaryBlue,
    COLORS.alertRed,
    COLORS.lightBorder,
    COLORS.iceBlueBg,
    "444444",
    "888888",
    "999999",
    "0563C1",
    "2E74B5",
    "1F4D78",
    "44546A",
    "5A5A5A",
  ].map((c) => c.toUpperCase());

  for (const font of styleInventory.fonts) {
    if (!expectedFonts.includes(font) && font !== "Symbol" && font !== "Courier New") {
      findings.push({
        severity: "LOW",
        category: "UNEXPECTED_FONT",
        detail: `Font "${font}" found in document but not in profile. Expected: ${expectedFonts.join(", ")}`,
      });
    }
  }

  for (const color of styleInventory.colors) {
    if (color === "AUTO" || color === "000000") continue;
    if (!expectedColors.includes(color)) {
      findings.push({
        severity: "LOW",
        category: "UNEXPECTED_COLOR",
        detail: `Color #${color} found but not in theme palette`,
      });
    }
  }

  return findings;
}

export async function inspectDocx(docxPath, sourcePath = null, options = {}) {
  const docType = options.docType || null;
  const config = docType ? DOC_TYPES[docType] : null;
  const profile =
    (config && STYLE_PROFILES[config.styleProfile]) || STYLE_PROFILES.default;
  const expectedFonts = expectedFontsForProfile(profile);

  const buffer = fs.readFileSync(docxPath);
  const zip = await JSZip.loadAsync(buffer);

  const docXml = await zip.file("word/document.xml")?.async("string");
  if (!docXml) throw new Error("No word/document.xml found in docx archive");
  const stylesXml = (await zip.file("word/styles.xml")?.async("string")) || "";

  const paragraphs = extractParagraphs(docXml);
  const tables = extractTables(docXml);
  const pageSetup = extractPageSetup(docXml);
  const styleInventory = extractStyleInventory(docXml + stylesXml);

  const headings = paragraphs.filter((p) => p.heading);
  const bodyParas = paragraphs.filter((p) => !p.heading && !p.isList && p.text);
  const listItems = paragraphs.filter((p) => p.isList);

  const report = {
    file: path.basename(docxPath),
    fileSize: buffer.length,
    profile: profile.kind,
    pageSetup,
    contentInventory: {
      headings: headings.length,
      paragraphs: bodyParas.length,
      tables: tables.length,
      listItems: listItems.length,
      totalTextElements: paragraphs.length,
    },
    headingList: headings.map((h) => ({ level: h.heading, text: h.text.substring(0, 80) })),
    tableDetails: tables.map((t, i) => ({
      table: i + 1,
      rows: t.rowCount,
      columns: t.colCount,
      hasHeader: t.hasHeaderRow,
      headerCells: t.rows[0]?.cells || [],
      sampleDataRow: t.rows[1]?.cells || [],
    })),
    styleInventory: {
      fonts: styleInventory.fonts,
      colors: styleInventory.colors.map((c) => "#" + c),
      sizes: styleInventory.sizes.map((s) => s / 2 + "pt"),
    },
    findings: [],
  };

  report.findings.push(...auditStyles(styleInventory, expectedFonts));

  for (let i = 0; i < tables.length; i++) {
    const t = tables[i];
    const colCounts = t.rows.map((r) => r.cells.length);
    const uniqueCounts = [...new Set(colCounts)];
    if (uniqueCounts.length > 1) {
      report.findings.push({
        severity: "HIGH",
        category: "TABLE_INTEGRITY",
        detail: `Table ${i + 1}: inconsistent column counts across rows: ${uniqueCounts.join(", ")}`,
      });
    }
    const allText = t.rows.flatMap((r) => r.cells).join("");
    if (!allText.trim()) {
      report.findings.push({
        severity: "HIGH",
        category: "TABLE_INTEGRITY",
        detail: `Table ${i + 1}: all cells are empty`,
      });
    }
  }

  if (sourcePath && fs.existsSync(sourcePath)) {
    const markdown = fs.readFileSync(sourcePath, "utf-8");
    const sourceElements = parseSourceForComparison(markdown);
    report.sourceComparison = {
      sourceFile: path.basename(sourcePath),
      sourceHeadings: sourceElements.headings.length,
      sourceTables: sourceElements.tableCount,
      sourceListItems: sourceElements.listItems.length,
      sourceBoldPhrases: sourceElements.boldPhrases.length,
    };
    report.findings.push(...compareWithSource({ paragraphs, tables }, sourceElements, profile));
  }

  const severityOrder = { HIGH: 0, MEDIUM: 1, LOW: 2 };
  report.findings.sort((a, b) => (severityOrder[a.severity] || 3) - (severityOrder[b.severity] || 3));

  const highCount = report.findings.filter((f) => f.severity === "HIGH").length;
  report.verdict = highCount > 0 ? "NEEDS_ATTENTION" : report.findings.length > 0 ? "PASS_WITH_NOTES" : "PASS";
  return report;
}

export function formatReport(report) {
  const lines = [];
  lines.push("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  lines.push(`DOCX QUALITY REVIEW (profile: ${report.profile})`);
  lines.push("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  lines.push(`File: ${report.file} (${(report.fileSize / 1024).toFixed(1)} KB)`);
  if (report.pageSetup.widthInches) {
    lines.push(`Page: ${report.pageSetup.widthInches}" x ${report.pageSetup.heightInches}"`);
  }
  if (report.pageSetup.margins) {
    const m = report.pageSetup.margins;
    lines.push(`Margins: T=${m.top} R=${m.right} B=${m.bottom} L=${m.left}`);
  }
  lines.push("");
  lines.push("── CONTENT INVENTORY ──");
  lines.push(`  Headings:    ${report.contentInventory.headings}`);
  lines.push(`  Paragraphs:  ${report.contentInventory.paragraphs}`);
  lines.push(`  Tables:      ${report.contentInventory.tables}`);
  lines.push(`  List items:  ${report.contentInventory.listItems}`);

  if (report.findings.length > 0) {
    lines.push("");
    lines.push("── FINDINGS ──");
    for (const f of report.findings) {
      lines.push(`  [${f.severity}] ${f.category}: ${f.detail}`);
    }
  } else {
    lines.push("");
    lines.push("── FINDINGS ──");
    lines.push("  No issues detected. Document passed all checks.");
  }

  lines.push("");
  lines.push("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  lines.push(`VERDICT: ${report.verdict}`);
  lines.push("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  return lines.join("\n");
}

export async function main() {
  const args = process.argv.slice(2);
  if (args.length === 0) {
    console.log("Usage: node lib/inspect.js <docx-file> [--source markdown-file] [--type doc-type]");
    process.exit(1);
  }
  const docxFile = args[0];
  let sourceFile = null;
  let docType = null;
  for (let i = 1; i < args.length; i++) {
    if (args[i] === "--source" && args[i + 1]) sourceFile = args[++i];
    else if (args[i] === "--type" && args[i + 1]) docType = args[++i];
  }
  if (!fs.existsSync(docxFile)) {
    console.error(`File not found: ${docxFile}`);
    process.exit(1);
  }
  const report = await inspectDocx(docxFile, sourceFile, { docType });
  console.log(formatReport(report));
  if (report.verdict === "NEEDS_ATTENTION") process.exitCode = 1;
}
