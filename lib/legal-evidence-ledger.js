/**
 * Bilateral Evidence Ledger (`lib/legal-evidence-ledger.js`) — Schema v2 (v1-compatible)
 *
 * Relational, SHA-256-verified bilateral record tracking:
 *   - `producing_party` on sources (`principal | counterparty | third_party | regulator | court`)
 *   - `asserted_by`, `admitted_by`, `contested_by`, `proof_gap` on facts
 *   - `asserting_party` and `burden_holder` on claims
 *   - `renderBilateralMatrix()` Markdown exporter ("what evidence was presented on both sides")
 *   - `verifyRepresentationParity()` cross-artifact consistency check for WF7
 *   - Atomic JSON + CSV + SQLite (`node:sqlite`) export
 */

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

export const TABLES = Object.freeze({
  sources: [
    "source_id",
    "authority_class",
    "producing_party",
    "artifact_path",
    "extracted_text_path",
    "media_type",
    "sha256",
    "supersession_status",
  ],
  locators: ["locator_id", "source_id", "locator", "quote", "quote_sha256"],
  facts: [
    "fact_id",
    "proposition",
    "status",
    "asserted_by",
    "admitted_by",
    "contested_by",
    "proof_gap",
    "materiality",
    "confidence",
    "review_state",
  ],
  claims: [
    "claim_id",
    "proposition",
    "claim_type",
    "asserting_party",
    "burden_holder",
    "burden_element",
    "jurisdiction",
    "materiality",
    "review_state",
  ],
  authorities: [
    "authority_id",
    "citation",
    "source_id",
    "locator_id",
    "proposition",
    "pin_cite",
    "treatment_state",
    "review_state",
  ],
  evidence_edges: [
    "edge_id",
    "subject_type",
    "subject_id",
    "locator_id",
    "stance",
    "strength",
    "resolution_status",
    "review_state",
  ],
  output_claims: ["output_claim_id", "span", "fact_ids", "claim_ids", "authority_ids", "review_state"],
  review_events: [
    "review_event_id",
    "record_type",
    "record_id",
    "from_state",
    "to_state",
    "reviewer",
    "reviewed_at",
    "rationale",
  ],
});

export const PARTIES = new Set(["principal", "counterparty", "third_party", "regulator", "court", "shared", "unknown"]);
const REVIEW_STATES = new Set(["draft", "source-checked", "analyst-reviewed", "controller-approved", "rejected"]);
const SOURCE_CLASSES = new Set(["record", "primary-authority", "secondary-authority", "public-source"]);
const SUPERSESSION_STATES = new Set(["current", "superseded", "unknown"]);
const FACT_STATUSES = new Set(["documented", "reported", "inferred", "hypothesized", "assumed", "unknown", "disputed"]);
const CLAIM_TYPES = new Set(["factual", "legal", "mixed", "procedural", "strategic", "contractual", "regulatory"]);
const STANCES = new Set(["supports", "contradicts", "qualifies"]);
const STRENGTHS = new Set(["direct", "circumstantial", "contextual"]);
const RESOLUTION_STATES = new Set(["unresolved", "resolved", "accepted-risk", "not-applicable"]);
const MATERIALITIES = new Set(["material", "immaterial", "unknown"]);
const CONFIDENCES = new Set(["high", "medium", "low", "unknown"]);
const TREATMENT_STATES = new Set(["verified", "unverified", "adverse", "unknown"]);

const REQUIRED_FIELDS = Object.freeze({
  sources: ["authority_class", "artifact_path", "media_type", "sha256", "supersession_status"],
  locators: ["source_id", "locator", "quote", "quote_sha256"],
  facts: ["proposition", "status", "materiality", "confidence", "review_state"],
  claims: ["proposition", "claim_type", "burden_element", "jurisdiction", "materiality", "review_state"],
  authorities: ["citation", "proposition", "source_id", "locator_id", "treatment_state", "review_state"],
  evidence_edges: ["subject_type", "subject_id", "locator_id", "stance", "strength", "resolution_status", "review_state"],
  output_claims: ["span", "fact_ids", "claim_ids", "authority_ids", "review_state"],
  review_events: ["record_type", "record_id", "from_state", "to_state", "reviewer", "reviewed_at", "rationale"],
});

const ID_FIELDS = Object.fromEntries(Object.entries(TABLES).map(([table, columns]) => [table, columns[0]]));
const SHA256 = /^[a-f0-9]{64}$/u;

function canonicalize(value) {
  if (Array.isArray(value)) return value.map(canonicalize);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.keys(value).sort().map((key) => [key, canonicalize(value[key])]));
  }
  return value;
}

export function canonicalJson(value) {
  return `${JSON.stringify(canonicalize(value), null, 2)}\n`;
}

function csvCell(value) {
  const serialized =
    Array.isArray(value) || (value && typeof value === "object")
      ? JSON.stringify(value)
      : String(value ?? "");
  const normalized = /^[=+\-@]/u.test(serialized) ? `'${serialized}` : serialized;
  return `"${normalized.replaceAll('"', '""')}"`;
}

function error(code, pathName, message) {
  return { code, path: pathName, message };
}

export function hashText(value) {
  return crypto.createHash("sha256").update(String(value), "utf8").digest("hex");
}

export function sha256File(filePath) {
  return crypto.createHash("sha256").update(fs.readFileSync(filePath)).digest("hex");
}

export function createEmptyLedger(matterId, schemaVersion = 2) {
  if (!String(matterId || "").trim()) throw new Error("matter_id is required");
  return {
    schema_version: schemaVersion,
    matter_id: String(matterId).trim(),
    sources: [],
    locators: [],
    facts: [],
    claims: [],
    authorities: [],
    evidence_edges: [],
    output_claims: [],
    review_events: [],
  };
}

function indexTable(ledger, table, errors) {
  const rows = ledger[table];
  if (!Array.isArray(rows)) {
    errors.push(error("MISSING_TABLE", table, `${table} must be an array`));
    return new Map();
  }
  const idField = ID_FIELDS[table];
  const index = new Map();
  rows.forEach((row, position) => {
    const id = String(row?.[idField] || "").trim();
    if (!id) errors.push(error("MISSING_ID", `${table}[${position}].${idField}`, `${idField} is required`));
    else if (index.has(id)) errors.push(error("DUPLICATE_ID", `${table}[${position}].${idField}`, `${id} is duplicated`));
    else index.set(id, row);
    for (const field of REQUIRED_FIELDS[table]) {
      const value = row?.[field];
      if (value === undefined || value === null || (!Array.isArray(value) && !String(value).trim())) {
        errors.push(error("MISSING_REQUIRED_FIELD", `${table}[${position}].${field}`, `${field} is required`));
      }
    }
    if ("review_state" in (row || {}) && !REVIEW_STATES.has(row.review_state)) {
      errors.push(error("INVALID_REVIEW_STATE", `${table}[${position}].review_state`, `invalid review state: ${row.review_state}`));
    }
  });
  return index;
}

function resolveArtifactPath(filePath, baseDir) {
  return path.isAbsolute(filePath) ? filePath : path.resolve(baseDir, filePath);
}

export function validateLedger(ledger, { verifyArtifacts = false, baseDir = process.cwd() } = {}) {
  const errors = [];
  if (!ledger || (ledger.schema_version !== 1 && ledger.schema_version !== 2)) {
    errors.push(error("INVALID_SCHEMA_VERSION", "schema_version", "schema_version must be 1 or 2"));
  }
  if (!String(ledger?.matter_id || "").trim()) errors.push(error("MISSING_MATTER_ID", "matter_id", "matter_id is required"));

  const indexes = Object.fromEntries(Object.keys(TABLES).map((table) => [table, indexTable(ledger || {}, table, errors)]));
  const rows = Object.fromEntries(Object.keys(TABLES).map((table) => [table, Array.isArray(ledger?.[table]) ? ledger[table] : []]));

  for (const [position, source] of rows.sources.entries()) {
    if (!SOURCE_CLASSES.has(source.authority_class)) {
      errors.push(error("INVALID_SOURCE_CLASS", `sources[${position}].authority_class`, source.authority_class));
    }
    if (source.producing_party && !PARTIES.has(source.producing_party)) {
      errors.push(error("INVALID_PRODUCING_PARTY", `sources[${position}].producing_party`, source.producing_party));
    }
    if (!SUPERSESSION_STATES.has(source.supersession_status)) {
      errors.push(error("INVALID_SUPERSESSION_STATUS", `sources[${position}].supersession_status`, source.supersession_status));
    }
    if (!SHA256.test(String(source.sha256 || ""))) {
      errors.push(error("INVALID_SOURCE_HASH", `sources[${position}].sha256`, "source sha256 must be lowercase hexadecimal"));
    }
    if (verifyArtifacts && source.artifact_path) {
      const artifactPath = resolveArtifactPath(source.artifact_path, baseDir);
      if (!fs.existsSync(artifactPath)) {
        errors.push(error("SOURCE_ARTIFACT_MISSING", `sources[${position}].artifact_path`, source.artifact_path));
      } else if (sha256File(artifactPath) !== source.sha256) {
        errors.push(error("SOURCE_HASH_MISMATCH", `sources[${position}].sha256`, source.source_id));
      }
    }
  }

  for (const [position, fact] of rows.facts.entries()) {
    if (!FACT_STATUSES.has(fact.status)) errors.push(error("INVALID_FACT_STATUS", `facts[${position}].status`, fact.status));
    if (!MATERIALITIES.has(fact.materiality)) errors.push(error("INVALID_MATERIALITY", `facts[${position}].materiality`, fact.materiality));
    if (!CONFIDENCES.has(fact.confidence)) errors.push(error("INVALID_CONFIDENCE", `facts[${position}].confidence`, fact.confidence));
    if (fact.asserted_by && !PARTIES.has(fact.asserted_by)) {
      errors.push(error("INVALID_ASSERTED_BY", `facts[${position}].asserted_by`, fact.asserted_by));
    }
    for (const arrField of ["admitted_by", "contested_by"]) {
      if (fact[arrField] !== undefined && !Array.isArray(fact[arrField])) {
        errors.push(error("INVALID_PARTY_LIST", `facts[${position}].${arrField}`, `${arrField} must be an array`));
      }
    }
  }

  for (const [position, claim] of rows.claims.entries()) {
    if (!CLAIM_TYPES.has(claim.claim_type)) errors.push(error("INVALID_CLAIM_TYPE", `claims[${position}].claim_type`, claim.claim_type));
    if (!MATERIALITIES.has(claim.materiality)) errors.push(error("INVALID_MATERIALITY", `claims[${position}].materiality`, claim.materiality));
    if (claim.asserting_party && !PARTIES.has(claim.asserting_party)) {
      errors.push(error("INVALID_ASSERTING_PARTY", `claims[${position}].asserting_party`, claim.asserting_party));
    }
    if (claim.burden_holder && !PARTIES.has(claim.burden_holder)) {
      errors.push(error("INVALID_BURDEN_HOLDER", `claims[${position}].burden_holder`, claim.burden_holder));
    }
  }

  for (const [position, locator] of rows.locators.entries()) {
    if (!indexes.sources.has(locator.source_id)) {
      errors.push(error("UNKNOWN_SOURCE", `locators[${position}].source_id`, locator.source_id));
    }
    if (!String(locator.locator || "").trim() || !String(locator.quote || "").trim()) {
      errors.push(error("INCOMPLETE_LOCATOR", `locators[${position}]`, locator.locator_id));
    }
    if (!SHA256.test(String(locator.quote_sha256 || "")) || hashText(locator.quote || "") !== locator.quote_sha256) {
      errors.push(error("LOCATOR_QUOTE_HASH_MISMATCH", `locators[${position}].quote_sha256`, locator.locator_id));
    }
    const source = indexes.sources.get(locator.source_id);
    const textTarget = source?.extracted_text_path
      ? resolveArtifactPath(source.extracted_text_path, baseDir)
      : source?.media_type?.startsWith("text/") && source?.artifact_path
        ? resolveArtifactPath(source.artifact_path, baseDir)
        : "";
    if (verifyArtifacts && textTarget && fs.existsSync(textTarget)) {
      const artifactText = fs.readFileSync(textTarget, "utf8");
      if (!artifactText.includes(locator.quote)) {
        errors.push(error("LOCATOR_QUOTE_NOT_IN_SOURCE", `locators[${position}].quote`, locator.locator_id));
      }
      const lineMatch = /^lines?\s+(\d+)(?:\s*-\s*(\d+))?$/iu.exec(String(locator.locator || "").trim());
      if (lineMatch) {
        const first = Number(lineMatch[1]);
        const last = Number(lineMatch[2] || lineMatch[1]);
        const locatedText = artifactText.split(/\r?\n/u).slice(first - 1, last).join("\n");
        if (first < 1 || last < first || !locatedText.includes(locator.quote)) {
          errors.push(error("LOCATOR_POSITION_MISMATCH", `locators[${position}].locator`, locator.locator_id));
        }
      }
    }
  }

  const subjectIndexes = { fact: indexes.facts, claim: indexes.claims, authority: indexes.authorities };
  const approvedSupportTargets = new Set();
  for (const [position, edge] of rows.evidence_edges.entries()) {
    if (!STANCES.has(edge.stance)) errors.push(error("INVALID_EDGE_STANCE", `evidence_edges[${position}].stance`, edge.stance));
    if (!STRENGTHS.has(edge.strength)) errors.push(error("INVALID_EDGE_STRENGTH", `evidence_edges[${position}].strength`, edge.strength));
    if (!RESOLUTION_STATES.has(edge.resolution_status)) {
      errors.push(error("INVALID_RESOLUTION_STATUS", `evidence_edges[${position}].resolution_status`, edge.resolution_status));
    }
    const subjects = subjectIndexes[edge.subject_type];
    if (!subjects || !subjects.has(edge.subject_id)) {
      errors.push(error("UNKNOWN_EDGE_SUBJECT", `evidence_edges[${position}].subject_id`, `${edge.subject_type}:${edge.subject_id}`));
    }
    if (!indexes.locators.has(edge.locator_id)) {
      errors.push(error("UNKNOWN_LOCATOR", `evidence_edges[${position}].locator_id`, edge.locator_id));
    }
    const subject = subjects?.get(edge.subject_id);
    if (edge.stance === "supports" && edge.resolution_status === "resolved" && edge.review_state === "controller-approved") {
      approvedSupportTargets.add(`${edge.subject_type}:${edge.subject_id}`);
    }
    if (
      edge.stance === "contradicts" &&
      edge.resolution_status === "unresolved" &&
      subject?.materiality === "material" &&
      subject?.review_state === "controller-approved"
    ) {
      errors.push(
        error(
          "UNRESOLVED_MATERIAL_CONTRADICTION",
          `evidence_edges[${position}]`,
          `${edge.edge_id} contradicts approved material ${edge.subject_type} ${edge.subject_id}`
        )
      );
    }
  }

  for (const [subjectType, table] of [
    ["fact", rows.facts],
    ["claim", rows.claims],
  ]) {
    const idField = subjectType === "fact" ? "fact_id" : "claim_id";
    for (const [position, subject] of table.entries()) {
      if (
        subject.materiality === "material" &&
        subject.review_state === "controller-approved" &&
        !approvedSupportTargets.has(`${subjectType}:${subject[idField]}`)
      ) {
        errors.push(error("APPROVED_MATERIAL_RECORD_UNSUPPORTED", `${subjectType}s[${position}]`, subject[idField]));
      }
    }
  }

  for (const [position, authority] of rows.authorities.entries()) {
    if (!TREATMENT_STATES.has(authority.treatment_state)) {
      errors.push(error("INVALID_TREATMENT_STATE", `authorities[${position}].treatment_state`, authority.treatment_state));
    }
    if (authority.source_id && !indexes.sources.has(authority.source_id)) {
      errors.push(error("UNKNOWN_AUTHORITY_SOURCE", `authorities[${position}].source_id`, authority.source_id));
    }
    if (authority.locator_id && !indexes.locators.has(authority.locator_id)) {
      errors.push(error("UNKNOWN_AUTHORITY_LOCATOR", `authorities[${position}].locator_id`, authority.locator_id));
    }
    if (
      authority.review_state === "controller-approved" &&
      (!authority.citation ||
        !authority.proposition ||
        !authority.source_id ||
        !authority.locator_id ||
        !authority.pin_cite ||
        authority.treatment_state !== "verified")
    ) {
      errors.push(error("AUTHORITY_NOT_FILING_READY", `authorities[${position}]`, authority.authority_id));
    }
  }

  for (const [position, output] of rows.output_claims.entries()) {
    for (const [field, index] of [
      ["fact_ids", indexes.facts],
      ["claim_ids", indexes.claims],
      ["authority_ids", indexes.authorities],
    ]) {
      if (!Array.isArray(output[field])) {
        errors.push(error("INVALID_OUTPUT_REFERENCE_LIST", `output_claims[${position}].${field}`, field));
        continue;
      }
      for (const id of output[field]) {
        if (!index.has(id)) errors.push(error("UNKNOWN_OUTPUT_REFERENCE", `output_claims[${position}].${field}`, id));
        else if (output.review_state === "controller-approved" && index.get(id).review_state !== "controller-approved") {
          errors.push(error("UNAPPROVED_OUTPUT_REFERENCE", `output_claims[${position}].${field}`, id));
        }
        if (
          output.review_state === "controller-approved" &&
          (field === "fact_ids" || field === "claim_ids") &&
          !approvedSupportTargets.has(`${field === "fact_ids" ? "fact" : "claim"}:${id}`)
        ) {
          errors.push(error("UNSUPPORTED_APPROVED_OUTPUT_REFERENCE", `output_claims[${position}].${field}`, id));
        }
      }
    }
    if (!(output.fact_ids?.length || output.claim_ids?.length || output.authority_ids?.length)) {
      errors.push(error("UNSUPPORTED_OUTPUT_CLAIM", `output_claims[${position}]`, output.output_claim_id));
    }
  }

  const eventsByRecord = new Map();
  for (const [position, event] of rows.review_events.entries()) {
    if (!REVIEW_STATES.has(event.from_state) || !REVIEW_STATES.has(event.to_state)) {
      errors.push(error("INVALID_REVIEW_TRANSITION_STATE", `review_events[${position}]`, `${event.from_state}->${event.to_state}`));
    }
    if (event.from_state === event.to_state) {
      errors.push(error("NOOP_REVIEW_TRANSITION", `review_events[${position}]`, event.review_event_id));
    }
    if (Number.isNaN(Date.parse(String(event.reviewed_at || "")))) {
      errors.push(error("INVALID_REVIEW_TIMESTAMP", `review_events[${position}].reviewed_at`, event.reviewed_at));
    }
    const index = indexes[event.record_type];
    if (!index || !index.has(event.record_id)) {
      errors.push(error("UNKNOWN_REVIEW_RECORD", `review_events[${position}].record_id`, `${event.record_type}:${event.record_id}`));
    }
    const key = `${event.record_type}:${event.record_id}`;
    if (!eventsByRecord.has(key)) eventsByRecord.set(key, { recordType: event.record_type, recordId: event.record_id, events: [] });
    eventsByRecord.get(key).events.push({ ...event, position });
  }
  for (const [key, group] of eventsByRecord) {
    const { events, recordType, recordId } = group;
    const ordered = events.sort((a, b) => String(a.reviewed_at).localeCompare(String(b.reviewed_at)));
    for (let position = 1; position < ordered.length; position += 1) {
      if (ordered[position].from_state !== ordered[position - 1].to_state) {
        errors.push(error("BROKEN_REVIEW_TRANSITION_CHAIN", `review_events[${ordered[position].position}]`, key));
      }
    }
    const record = indexes[recordType]?.get(recordId);
    const finalEvent = ordered.at(-1);
    if (record?.review_state && finalEvent?.to_state !== record.review_state) {
      errors.push(error("REVIEW_STATE_MISMATCH", `review_events[${finalEvent.position}]`, `${key}:${finalEvent.to_state}->${record.review_state}`));
    }
  }

  return errors;
}

export function inferMediaType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const map = {
    ".md": "text/markdown",
    ".txt": "text/plain",
    ".eml": "text/plain",
    ".csv": "text/csv",
    ".json": "application/json",
    ".pdf": "application/pdf",
    ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
  };
  return map[ext] || "application/octet-stream";
}

export function upsertSourceFromFile(
  ledger,
  {
    filePath,
    baseDir = process.cwd(),
    producingParty = "principal",
    authorityClass = "record",
    extractedTextPath = null,
    sourceId = null,
  }
) {
  const absPath = path.resolve(baseDir, filePath);
  const hash = sha256File(absPath);
  const relArtifact = path.relative(baseDir, absPath).split(path.sep).join("/");
  const existing = ledger.sources.find((s) => s.sha256 === hash || s.artifact_path === relArtifact);
  if (existing) {
    if (producingParty && !existing.producing_party) existing.producing_party = producingParty;
    if (extractedTextPath) {
      existing.extracted_text_path = path.relative(baseDir, path.resolve(baseDir, extractedTextPath)).split(path.sep).join("/");
    }
    return { action: "existing", source: existing };
  }

  const id =
    sourceId ||
    `SRC-${producingParty.slice(0, 4).toUpperCase()}-${hash.slice(0, 8)}`;
  const row = {
    source_id: id,
    authority_class: authorityClass,
    producing_party: producingParty,
    artifact_path: relArtifact,
    extracted_text_path: extractedTextPath
      ? path.relative(baseDir, path.resolve(baseDir, extractedTextPath)).split(path.sep).join("/")
      : "",
    media_type: inferMediaType(absPath),
    sha256: hash,
    supersession_status: "current",
  };
  ledger.sources.push(row);
  return { action: "added", source: row };
}

/**
 * Render the Bilateral Evidence Matrix Markdown table ("what evidence was presented on both sides").
 */
export function renderBilateralMatrix(ledger) {
  const sourceById = new Map((ledger.sources || []).map((s) => [s.source_id, s]));
  const locatorById = new Map((ledger.locators || []).map((l) => [l.locator_id, l]));
  const edges = ledger.evidence_edges || [];

  const esc = (s) => String(s || "—").replace(/\|/g, "\\|").replace(/\r?\n/g, " ");

  const summarizeSupport = (subjectType, subjectId) => {
    const ourProof = [];
    const theirProof = [];
    const contradictions = [];

    for (const edge of edges.filter((e) => e.subject_type === subjectType && e.subject_id === subjectId)) {
      const loc = locatorById.get(edge.locator_id);
      const src = loc ? sourceById.get(loc.source_id) : null;
      const party = src?.producing_party || "principal";
      const cite = loc ? `\`${loc.source_id}\` (${loc.locator})` : edge.locator_id;
      if (edge.stance === "contradicts") {
        contradictions.push(`${cite} [${party}]`);
      } else if (party === "counterparty") {
        theirProof.push(`${cite} (${edge.stance})`);
      } else {
        ourProof.push(`${cite} (${edge.stance})`);
      }
    }
    return {
      ourProof: ourProof.length ? ourProof.join("; ") : "None linked",
      theirProof: theirProof.length ? theirProof.join("; ") : "None produced",
      contradictions: contradictions.length ? contradictions.join("; ") : "None",
    };
  };

  const lines = [
    `# Bilateral Evidence Matrix — ${ledger.matter_id}`,
    "",
    `Schema v${ledger.schema_version} | Sources: ${(ledger.sources || []).length} | Facts: ${(ledger.facts || []).length} | Claims: ${(ledger.claims || []).length}`,
    "",
    "## 1. Source Inventory by Producing Party",
    "",
    "| Source ID | Producing Party | Class | Path | SHA-256 (prefix) | Status |",
    "|---|---|---|---|---|---|",
    ...(ledger.sources || []).map(
      (s) =>
        `| \`${esc(s.source_id)}\` | ${esc(s.producing_party || "principal")} | ${esc(s.authority_class)} | \`${esc(s.artifact_path)}\` | \`${String(s.sha256).slice(0, 12)}\` | ${esc(s.supersession_status)} |`
    ),
    "",
    "## 2. Claims & Burdens Matrix (Both Sides)",
    "",
    "| Claim ID | Proposition & Element | Asserting / Burden | Principal Proof | Counterparty Proof | Contradictions | State |",
    "|---|---|---|---|---|---|---|",
    ...(ledger.claims || []).map((c) => {
      const s = summarizeSupport("claim", c.claim_id);
      const burden = `${c.asserting_party || "principal"} / burden: ${c.burden_holder || "principal"}`;
      return `| \`${esc(c.claim_id)}\` | ${esc(c.proposition)} (${esc(c.burden_element)}) | ${esc(burden)} | ${esc(s.ourProof)} | ${esc(s.theirProof)} | ${esc(s.contradictions)} | ${esc(c.review_state)} |`;
    }),
    "",
    "## 3. Bilateral Fact & Proof-Gap Table",
    "",
    "| Fact ID | Proposition | Status | Asserted / Admitted / Contested | Principal Proof | Counterparty Proof | Proof Gap |",
    "|---|---|---|---|---|---|---|",
    ...(ledger.facts || []).map((f) => {
      const s = summarizeSupport("fact", f.fact_id);
      const posture = [
        f.asserted_by ? `asserted:${f.asserted_by}` : null,
        Array.isArray(f.admitted_by) && f.admitted_by.length ? `admitted:${f.admitted_by.join(",")}` : null,
        Array.isArray(f.contested_by) && f.contested_by.length ? `contested:${f.contested_by.join(",")}` : null,
      ]
        .filter(Boolean)
        .join(" | ") || "—";
      return `| \`${esc(f.fact_id)}\` | ${esc(f.proposition)} | ${esc(f.status)} | ${esc(posture)} | ${esc(s.ourProof)} | ${esc(s.theirProof)} | ${esc(f.proof_gap || "None")} |`;
    }),
    "",
  ];
  return lines.join("\n");
}

/**
 * WF7_PARITY helper: verifies every canonical key-value representation in `repLock`
 * (`{ entity_name: "Acme LLC", formation_date: "2024-03-15", ... }`) has zero conflicting
 * variants across a list of multi-document texts (`[{ name, text }]`).
 */
export function verifyRepresentationParity(repLock, artifacts) {
  const issues = [];
  for (const [key, expected] of Object.entries(repLock.canonical || {})) {
    const forbiddenVariants = (repLock.forbidden_variants && repLock.forbidden_variants[key]) || [];
    const requiredIn = (repLock.required_in && repLock.required_in[key]) || [];
    for (const art of artifacts) {
      for (const bad of forbiddenVariants) {
        if (bad && art.text.includes(bad)) {
          issues.push({
            code: "REPRESENTATION_DRIFT",
            key,
            artifact: art.name,
            detail: `Found drifted variant "${bad}" instead of canonical "${expected}"`,
          });
        }
      }
      if (requiredIn.includes(art.name) && !art.text.includes(String(expected))) {
        issues.push({
          code: "MISSING_CANONICAL_REPRESENTATION",
          key,
          artifact: art.name,
          detail: `Required canonical representation "${expected}" (${key}) missing in ${art.name}`,
        });
      }
    }
  }
  return { passed: issues.length === 0, issues };
}

function writeCsv(rows, columns, filePath) {
  const lines = [columns.map(csvCell).join(",")];
  for (const row of rows) lines.push(columns.map((column) => csvCell(row[column])).join(","));
  fs.writeFileSync(filePath, `${lines.join("\n")}\n`);
}

function sqliteType(column) {
  return column.endsWith("_ids") ? "TEXT NOT NULL" : "TEXT";
}

function writeSqlite(ledger, filePath) {
  if (fs.existsSync(filePath)) throw new Error(`refusing to overwrite existing export: ${filePath}`);
  const db = new DatabaseSync(filePath);
  try {
    db.exec("PRAGMA foreign_keys = ON; BEGIN IMMEDIATE;");
    for (const [table, columns] of Object.entries(TABLES)) {
      const id = columns[0];
      const definitions = columns.map(
        (column) => `"${column}" ${sqliteType(column)}${column === id ? " PRIMARY KEY" : ""}`
      );
      db.exec(`CREATE TABLE "${table}" (${definitions.join(", ")});`);
      const placeholders = columns.map(() => "?").join(", ");
      const statement = db.prepare(
        `INSERT INTO "${table}" (${columns.map((column) => `"${column}"`).join(", ")}) VALUES (${placeholders})`
      );
      for (const row of ledger[table]) {
        statement.run(
          ...columns.map((column) =>
            Array.isArray(row[column]) ? JSON.stringify(row[column]) : (row[column] ?? null)
          )
        );
      }
    }
    db.exec("COMMIT;");
  } catch (cause) {
    try {
      db.exec("ROLLBACK;");
    } catch {}
    throw cause;
  } finally {
    db.close();
  }
}

export function exportLedger(ledger, outputDir, { verifyArtifacts = false, baseDir = process.cwd() } = {}) {
  const errors = validateLedger(ledger, { verifyArtifacts, baseDir });
  if (errors.length) {
    const cause = new Error(`ledger validation failed with ${errors.length} error(s)`);
    cause.validationErrors = errors;
    throw cause;
  }
  if (fs.existsSync(outputDir)) throw new Error(`refusing to overwrite existing export directory: ${outputDir}`);
  const parentDir = path.dirname(outputDir);
  fs.mkdirSync(parentDir, { recursive: true });
  const stagingDir = path.join(parentDir, `.${path.basename(outputDir)}.staging-${process.pid}-${crypto.randomUUID()}`);
  fs.mkdirSync(stagingDir);
  const json = canonicalJson(ledger);
  try {
    fs.writeFileSync(path.join(stagingDir, "ledger.json"), json);
    fs.writeFileSync(path.join(stagingDir, "bilateral_evidence_matrix.md"), renderBilateralMatrix(ledger));
    for (const [table, columns] of Object.entries(TABLES)) {
      writeCsv(ledger[table], columns, path.join(stagingDir, `${table}.csv`));
    }
    writeSqlite(ledger, path.join(stagingDir, "ledger.sqlite"));
    const manifest = {
      schema_version: ledger.schema_version,
      ledger_sha256: hashText(json),
      tables: Object.fromEntries(Object.keys(TABLES).map((table) => [table, ledger[table].length])),
    };
    fs.writeFileSync(path.join(stagingDir, "manifest.json"), canonicalJson(manifest));
    fs.renameSync(stagingDir, outputDir);
    return manifest;
  } catch (cause) {
    try {
      fs.writeFileSync(path.join(stagingDir, "FAILED.txt"), `${cause.message}\n`);
    } catch {}
    cause.stagingDir = stagingDir;
    throw cause;
  }
}
