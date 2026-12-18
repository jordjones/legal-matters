/**
 * Dual-Memory & Law-Library Promotion Engine (`lib/memory-promotion.js`)
 *
 * Bridges matter-private `matters/<slug>/memory/review_queue.md` (or JSON queue)
 * into repo-shared `memory/persona-heuristics.md`, `memory/adversarial-library.md`,
 * and `references/regimes/<slug>/` AFTER enforcing `profile/denylist.json` PII checks.
 */

import fs from "node:fs";
import path from "node:path";

const DEFAULT_PII_PATTERNS = [
  /\b\d{3}-\d{2}-\d{4}\b/u, // SSN pattern
  /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/iu, // email address
];

export function loadDenylist(repoRoot = process.cwd()) {
  const candidates = [
    path.join(repoRoot, "profile", "denylist.json"),
    path.join(repoRoot, "profile", "_template", "denylist.json"),
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) {
      const parsed = JSON.parse(fs.readFileSync(p, "utf8"));
      return Array.isArray(parsed.blocked_terms) ? parsed.blocked_terms.filter(Boolean) : [];
    }
  }
  return [];
}

export function scanForPrivacyLeaks(text, blockedTerms = []) {
  const hits = [];
  const raw = String(text || "");
  for (const term of blockedTerms) {
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    if (new RegExp(escaped, "iu").test(raw)) {
      hits.push(`blocked_term:${term}`);
    }
  }
  for (const rx of DEFAULT_PII_PATTERNS) {
    const m = raw.match(rx);
    if (m) hits.push(`pii_pattern:${m[0]}`);
  }
  return { clean: hits.length === 0, hits };
}

export function stagePromotionProposal(repoRoot, proposal) {
  const blocked = loadDenylist(repoRoot);
  const check = scanForPrivacyLeaks(`${proposal.summary} ${proposal.detail || ""}`, blocked);
  if (!check.clean) {
    const err = new Error(`Privacy firewall blocked promotion proposal (${check.hits.join(", ")})`);
    err.leakHits = check.hits;
    throw err;
  }

  const queueJsonPath = path.join(repoRoot, "memory", "promotions_queue.json");
  const existing = fs.existsSync(queueJsonPath)
    ? JSON.parse(fs.readFileSync(queueJsonPath, "utf8"))
    : { schema_version: "2.1", proposals: [] };

  const id = proposal.id || `PROMO-${String(existing.proposals.length + 1).padStart(3, "0")}`;
  const entry = {
    id,
    date: proposal.date || new Date().toISOString().slice(0, 10),
    archetype: proposal.archetype || "general-legal",
    target: proposal.target || "persona-heuristics", // persona-heuristics | adversarial-library | law-library
    regime: proposal.regime || null,
    seat: proposal.seat || "firm-wide",
    privacy_class: proposal.privacy_class || "project_local_scrubbed",
    status: "pending_review",
    summary: proposal.summary,
    detail: proposal.detail || "",
  };
  existing.proposals.push(entry);
  fs.mkdirSync(path.dirname(queueJsonPath), { recursive: true });
  fs.writeFileSync(queueJsonPath, `${JSON.stringify(existing, null, 2)}\n`, "utf8");
  syncPromotionsMarkdown(repoRoot, existing.proposals);
  return entry;
}

export function syncPromotionsMarkdown(repoRoot, proposals) {
  const mdPath = path.join(repoRoot, "memory", "proposed-promotions.md");
  const esc = (s) => String(s || "").replace(/\|/g, "\\|").replace(/\r?\n/g, " ");
  const lines = [
    "# Proposed Memory & Law-Library Promotions",
    "",
    "Managed via `npm run memory:promote -- <list|approve|reject> [ID]`. Every row has passed `profile/denylist.json` PII screening.",
    "",
    "| ID | Date | Archetype | Target | Seat / Regime | Privacy Class | Status | Summary |",
    "|---|---|---|---|---|---|---|---|",
    ...proposals.map(
      (p) =>
        `| \`${esc(p.id)}\` | ${esc(p.date)} | ${esc(p.archetype)} | \`${esc(p.target)}\` | ${esc(p.regime || p.seat)} | \`${esc(p.privacy_class)}\` | **${esc(p.status)}** | ${esc(p.summary)} |`
    ),
    "",
  ];
  fs.writeFileSync(mdPath, lines.join("\n"), "utf8");
}

export function decidePromotion(repoRoot, proposalId, decision = "approve") {
  const queueJsonPath = path.join(repoRoot, "memory", "promotions_queue.json");
  if (!fs.existsSync(queueJsonPath)) throw new Error("No promotions queue found");
  const data = JSON.parse(fs.readFileSync(queueJsonPath, "utf8"));
  const item = data.proposals.find((p) => p.id === proposalId);
  if (!item) throw new Error(`Proposal ${proposalId} not found`);

  if (decision === "reject") {
    item.status = "rejected";
  } else if (decision === "approve") {
    const blocked = loadDenylist(repoRoot);
    const check = scanForPrivacyLeaks(`${item.summary} ${item.detail || ""}`, blocked);
    if (!check.clean) throw new Error(`Privacy firewall blocked approval: ${check.hits.join(", ")}`);

    if (item.target === "adversarial-library") {
      const targetPath = path.join(repoRoot, "memory", "adversarial-library.md");
      fs.appendFileSync(
        targetPath,
        `\n- **[${item.id} · ${item.date} · ${item.archetype}]** ${item.summary}${item.detail ? ` — ${item.detail}` : ""}\n`,
        "utf8"
      );
    } else if (item.target === "law-library" && item.regime) {
      const regimePath = path.join(repoRoot, "references", "regimes", item.regime, "statute_map.md");
      fs.mkdirSync(path.dirname(regimePath), { recursive: true });
      if (!fs.existsSync(regimePath)) fs.writeFileSync(regimePath, `# Regime Statute Map: ${item.regime}\n\n`, "utf8");
      fs.appendFileSync(
        regimePath,
        `\n- **[Promoted ${item.date} · ${item.id}]** ${item.summary}${item.detail ? ` (${item.detail})` : ""}\n`,
        "utf8"
      );
    } else {
      const targetPath = path.join(repoRoot, "memory", "persona-heuristics.md");
      fs.appendFileSync(
        targetPath,
        `\n- **[${item.id} · ${item.date} · Seat: \`${item.seat}\`]** ${item.summary}${item.detail ? ` — ${item.detail}` : ""}\n`,
        "utf8"
      );
    }
    item.status = "accepted";
  } else {
    throw new Error(`Invalid decision: ${decision}`);
  }

  fs.writeFileSync(queueJsonPath, `${JSON.stringify(data, null, 2)}\n`, "utf8");
  syncPromotionsMarkdown(repoRoot, data.proposals);

  const logPath = path.join(repoRoot, "memory", "promotion_log.jsonl");
  fs.appendFileSync(
    logPath,
    `${JSON.stringify({ id: item.id, decision: item.status, decided_at: new Date().toISOString() })}\n`,
    "utf8"
  );
  return item;
}
