import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { PDFDocument, StandardFonts } from "pdf-lib";
import { buildExhibitPdfFromManifest } from "../../lib/build-exhibit-pdf.js";
import { generateDocx } from "../../lib/docx-generator.js";
import { inspectDocx } from "../../lib/docx-inspector.js";
import { generateCourtPleading } from "../../lib/generate-court-pleading.js";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

async function makeSinglePagePdf(destPath, label) {
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const page = pdf.addPage([612, 792]);
  page.drawText(label, { x: 72, y: 700, size: 14, font });
  fs.writeFileSync(destPath, await pdf.save());
}

test("DOCX generator and profile-aware inspector pass across default, memo, agreement, and court-pleading profiles", async (t) => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "legal-matters-docx-"));
  t.after(() => fs.rmSync(tmpDir, { recursive: true, force: true }));

  const matrix = [
    { fixture: "sample_agency_notice.md", docType: "agency-response", expectedProfile: "default" },
    { fixture: "sample_form_review.md", docType: "form-review", expectedProfile: "memo" },
    { fixture: "sample_saas_msa.md", docType: "agreement", expectedProfile: "agreement" },
  ];

  for (const item of matrix) {
    const srcPath = path.join(REPO_ROOT, "fixtures", item.fixture);
    const outPath = path.join(tmpDir, `${item.docType}.docx`);
    const md = fs.readFileSync(srcPath, "utf8");
    await generateDocx(md, { docType: item.docType, outputPath: outPath });
    const report = await inspectDocx(outPath, srcPath, { docType: item.docType });
    assert.equal(report.profile, item.expectedProfile);
    assert.equal(
      report.verdict,
      "PASS",
      `Expected PASS for ${item.docType}, got ${report.verdict}: ${JSON.stringify(report.findings)}`
    );
  }

  // Parameterized Court Pleading profile
  const pleadingSrc = path.join(REPO_ROOT, "fixtures", "golden_pleading.md");
  const pleadingOut = path.join(tmpDir, "complaint.docx");
  await generateCourtPleading(fs.readFileSync(pleadingSrc, "utf8"), pleadingOut);
  const pleadingReport = await inspectDocx(pleadingOut, pleadingSrc, { docType: "court-pleading" });
  assert.equal(pleadingReport.profile, "pleading");
  assert.equal(
    pleadingReport.verdict,
    "PASS",
    `Expected PASS for court-pleading, got ${pleadingReport.verdict}: ${JSON.stringify(pleadingReport.findings)}`
  );
});

test("vector exhibit PDF builder merges cover, dividers, and Bates-stamped exhibits cross-platform", async (t) => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "legal-matters-pdf-"));
  t.after(() => fs.rmSync(tmpDir, { recursive: true, force: true }));

  await makeSinglePagePdf(path.join(tmpDir, "cover.pdf"), "Primary Demand Submission");
  await makeSinglePagePdf(path.join(tmpDir, "ex_a.pdf"), "Executed Statement of Work No. 2");
  await makeSinglePagePdf(path.join(tmpDir, "ex_b.pdf"), "UAT Severity-1 Defect Log");

  const manifestPath = path.join(tmpDir, "manifest.json");
  fs.writeFileSync(
    manifestPath,
    JSON.stringify(
      {
        matter: "APEX",
        coverPdf: "cover.pdf",
        output: "CANDIDATE_bundle.pdf",
        dividers: true,
        exhibits: [
          { n: "A", label: "Statement of Work No. 2", sublabel: "Executed 2026-05-15", source: "ex_a.pdf" },
          { n: "B", label: "UAT Defect Log", sublabel: "Cycles 1-3", source: "ex_b.pdf" },
        ],
      },
      null,
      2
    ),
    "utf8"
  );

  const res = await buildExhibitPdfFromManifest(manifestPath);
  assert.equal(res.coverPages, 1);
  assert.equal(res.exhibitPages, 2);
  assert.equal(res.totalPages, 5); // 1 cover + 2 dividers + 2 exhibits
  assert.equal(res.withinCap, true);
  assert.ok(fs.existsSync(res.outputPath));
});
