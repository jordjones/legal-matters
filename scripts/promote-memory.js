#!/usr/bin/env node
/**
 * PII-Scrubbed Memory & Law-Library Promotion CLI (`scripts/promote-memory.js`)
 *
 * Commands:
 *   stage --summary "..." [--detail "..."] [--target persona-heuristics|adversarial-library|law-library] [--seat <seat>] [--regime <slug>] [--archetype <type>]
 *   list
 *   approve <PROMO-ID>
 *   reject <PROMO-ID>
 */

import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { decidePromotion, stagePromotionProposal } from "../lib/memory-promotion.js";

function getFlag(args, flag, fallback = null) {
  const idx = args.indexOf(flag);
  return idx !== -1 && args[idx + 1] ? args[idx + 1] : fallback;
}

export function main(argv = process.argv.slice(2)) {
  const [cmd, ...rest] = argv;
  const repoRoot = path.resolve(getFlag(rest, "--repo-root", process.cwd()));

  if (!cmd || !["stage", "list", "approve", "reject"].includes(cmd)) {
    console.error(
      "Usage:\n  node scripts/promote-memory.js stage --summary \"...\" [--target persona-heuristics|adversarial-library|law-library] [--seat <seat>] [--regime <slug>]\n  node scripts/promote-memory.js list\n  node scripts/promote-memory.js approve <PROMO-ID>\n  node scripts/promote-memory.js reject <PROMO-ID>"
    );
    process.exit(1);
  }

  if (cmd === "stage") {
    const summary = getFlag(rest, "--summary");
    if (!summary) {
      console.error("--summary is required for stage");
      process.exit(1);
    }
    const entry = stagePromotionProposal(repoRoot, {
      summary,
      detail: getFlag(rest, "--detail", ""),
      target: getFlag(rest, "--target", "persona-heuristics"),
      seat: getFlag(rest, "--seat", "firm-wide"),
      regime: getFlag(rest, "--regime", null),
      archetype: getFlag(rest, "--archetype", "general-legal"),
    });
    console.log(`Staged promotion ${entry.id} -> ${entry.target} (${entry.status})`);
    return;
  }

  if (cmd === "list") {
    const queuePath = path.join(repoRoot, "memory", "promotions_queue.json");
    if (!fs.existsSync(queuePath)) {
      console.log("No promotions queued yet.");
      return;
    }
    const data = JSON.parse(fs.readFileSync(queuePath, "utf8"));
    if (!data.proposals?.length) {
      console.log("Promotions queue is empty.");
      return;
    }
    for (const p of data.proposals) {
      console.log(`${p.id}  [${p.status}]  target=${p.target}  scope=${p.regime || p.seat}  ${p.summary}`);
    }
    return;
  }

  if (cmd === "approve" || cmd === "reject") {
    const id = rest.find((a) => !a.startsWith("--"));
    if (!id) {
      console.error(`Usage: node scripts/promote-memory.js ${cmd} <PROMO-ID>`);
      process.exit(1);
    }
    const decided = decidePromotion(repoRoot, id, cmd);
    console.log(`${decided.id}: ${decided.status}`);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    main();
  } catch (err) {
    console.error("Memory promotion error:", err.message);
    process.exit(1);
  }
}
