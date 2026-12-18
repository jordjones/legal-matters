import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { generateDocx } from "../../lib/docx-generator.js";
import {
  canonicalJson,
  exportLedger,
  hashText,
  renderBilateralMatrix,
  validateLedger,
} from "../../lib/legal-evidence-ledger.js";
import { ingestMatterFiles } from "../ingest.js";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

test("drop-in SHA-256 ingestion extracts sidecars, infers producing parties, and powers bilateral evidence matrix", async (t) => {
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), "legal-matters-ingest-"));
  t.after(() => fs.rmSync(tmpRoot, { recursive: true, force: true }));

  const matterDir = path.join(tmpRoot, "matters", "sow-dispute");
  const oursDir = path.join(matterDir, "case_files", "ours");
  const theirsDir = path.join(matterDir, "case_files", "theirs");
  fs.mkdirSync(oursDir, { recursive: true });
  fs.mkdirSync(theirsDir, { recursive: true });

  fs.copyFileSync(
    path.join(REPO_ROOT, "fixtures", "sample_bilateral_dispute", "principal_sow.txt"),
    path.join(oursDir, "principal_sow.txt")
  );
  fs.copyFileSync(
    path.join(REPO_ROOT, "fixtures", "sample_bilateral_dispute", "counterparty_email.txt"),
    path.join(theirsDir, "counterparty_email.txt")
  );

  // Also drop a binary .docx into ours/ to test pure-JS DOCX sidecar extraction
  await generateDocx("# Addendum Rider\n\nConfirmed refundable Milestone 2 deposit of $140,000.\n", {
    docType: "agreement",
    outputPath: path.join(oursDir, "addendum_rider.docx"),
  });

  const firstRun = await ingestMatterFiles({ repoRoot: tmpRoot, matter: "sow-dispute" });
  assert.equal(firstRun.addedCount, 3);
  assert.equal(firstRun.totalIndexed, 3);

  // Idempotent second run must add 0 duplicates
  const secondRun = await ingestMatterFiles({ repoRoot: tmpRoot, matter: "sow-dispute" });
  assert.equal(secondRun.addedCount, 0);
  assert.equal(secondRun.existingCount, 3);

  assert.ok(fs.existsSync(path.join(matterDir, "case_files", "CASE_FILES_INDEX.md")));
  assert.ok(fs.existsSync(path.join(matterDir, "memory", "review_queue.md")));
  assert.ok(fs.existsSync(path.join(matterDir, "case_files", "_extracted", "ours", "addendum_rider.docx.txt")));

  const ledgerPath = path.join(matterDir, "evidence-ledger.json");
  const ledger = JSON.parse(fs.readFileSync(ledgerPath, "utf8"));
  const ourSow = ledger.sources.find((s) => s.artifact_path.endsWith("principal_sow.txt"));
  const theirEmail = ledger.sources.find((s) => s.artifact_path.endsWith("counterparty_email.txt"));
  assert.equal(ourSow.producing_party, "principal");
  assert.equal(theirEmail.producing_party, "counterparty");

  // Populate bilateral locators, facts, claims, and contradicting edge
  const ourQuote = "Time is of the essence. Vendor shall deliver the Milestone 2 UAT build on or before October 15, 2026";
  const theirQuote = "On October 3, 2026, your product manager sent an email asking our engineering lead to evaluate switching single sign-on authentication";

  ledger.locators.push(
    {
      locator_id: "LOC-OUR-1",
      source_id: ourSow.source_id,
      locator: "line 6",
      quote: ourQuote,
      quote_sha256: hashText(ourQuote),
    },
    {
      locator_id: "LOC-THEIR-1",
      source_id: theirEmail.source_id,
      locator: "line 7",
      quote: theirQuote,
      quote_sha256: hashText(theirQuote),
    }
  );

  ledger.facts.push({
    fact_id: "FACT-M2-DEADLINE",
    proposition: "SOW Section 4.2 fixed October 15, 2026 as a time-of-the-essence delivery date against a $140,000 refundable deposit.",
    status: "documented",
    asserted_by: "principal",
    admitted_by: ["principal"],
    contested_by: ["counterparty"],
    proof_gap: "Verify no signed Change Order exists under Section 9.3",
    materiality: "material",
    confidence: "high",
    review_state: "controller-approved",
  });

  ledger.claims.push({
    claim_id: "CLM-BREACH-REFUND",
    proposition: "Principal is entitled to return of the $140,000 Milestone 2 deposit for uncured breach.",
    claim_type: "contractual",
    asserting_party: "principal",
    burden_holder: "principal",
    burden_element: "Uncured material breach of SOW Section 4.2 and Section 12.2",
    jurisdiction: "US-DE",
    materiality: "material",
    review_state: "controller-approved",
  });

  ledger.evidence_edges.push(
    {
      edge_id: "EDGE-1",
      subject_type: "fact",
      subject_id: "FACT-M2-DEADLINE",
      locator_id: "LOC-OUR-1",
      stance: "supports",
      strength: "direct",
      resolution_status: "resolved",
      review_state: "controller-approved",
    },
    {
      edge_id: "EDGE-2",
      subject_type: "claim",
      subject_id: "CLM-BREACH-REFUND",
      locator_id: "LOC-OUR-1",
      stance: "supports",
      strength: "direct",
      resolution_status: "resolved",
      review_state: "controller-approved",
    },
    {
      edge_id: "EDGE-3",
      subject_type: "claim",
      subject_id: "CLM-BREACH-REFUND",
      locator_id: "LOC-THEIR-1",
      stance: "contradicts",
      strength: "circumstantial",
      resolution_status: "unresolved",
      review_state: "analyst-reviewed",
    }
  );

  // Unresolved contradiction against a controller-approved material claim MUST block validation
  const blockedErrors = validateLedger(ledger, { verifyArtifacts: true, baseDir: matterDir });
  assert.ok(blockedErrors.some((e) => e.code === "UNRESOLVED_MATERIAL_CONTRADICTION"));

  // Once addressed/resolved, validation and SQLite/CSV/Matrix export succeed
  ledger.evidence_edges[2].resolution_status = "resolved";
  fs.writeFileSync(ledgerPath, canonicalJson(ledger), "utf8");

  const cleanErrors = validateLedger(ledger, { verifyArtifacts: true, baseDir: matterDir });
  assert.deepEqual(cleanErrors, []);

  const matrixMd = renderBilateralMatrix(ledger);
  assert.ok(matrixMd.includes("Principal Proof"));
  assert.ok(matrixMd.includes("Counterparty Proof"));
  assert.ok(matrixMd.includes("CLM-BREACH-REFUND"));

  const exportDir = path.join(tmpRoot, "exported_bundle");
  const manifest = exportLedger(ledger, exportDir, { verifyArtifacts: true, baseDir: matterDir });
  assert.equal(manifest.tables.sources, 3);
  assert.ok(fs.existsSync(path.join(exportDir, "ledger.sqlite")));
  assert.ok(fs.existsSync(path.join(exportDir, "bilateral_evidence_matrix.md")));
});
