/**
 * Roster & Tactical Substitution Bench Validator (`lib/roster-validator.js`)
 *
 * Enforces seat-authority invariants (`protocol/control_invariants.md`):
 *   - Seat 4 (`okafor`, `concession_veto`) and Seat 9 (`librarian`, `record_integrity`)
 *     are NEVER subbable.
 *   - Bench personas (`agents/bench/*.md`) can swap into a seat (`--sub <seat>=<bench>`)
 *     only when `eligible_seats` includes `<seat>` and `authority_classes` covers the
 *     seat's `authority_class`.
 *   - Evaluates starter-vs-bench dip telemetry across run receipts.
 */

import fs from "node:fs";
import path from "node:path";

export const CORE_SEATS = Object.freeze({
  vasquez:           { number: 1, file: "agents/core/1_elena_vasquez.md",   authority_class: "legal_validity",        subbable: true },
  chen:              { number: 2, file: "agents/core/2_marcus_chen.md",     authority_class: "persuasion",            subbable: true },
  "principal-voice": { number: 3, file: "agents/core/3_principal_voice.md", authority_class: "voice_authenticity",    subbable: true },
  okafor:            { number: 4, file: "agents/core/4_david_okafor.md",    authority_class: "concession_veto",       subbable: false },
  torres:            { number: 5, file: "agents/core/5_rachel_torres.md",   authority_class: "action_sequencing",     subbable: true },
  reeves:            { number: 6, file: "agents/core/6_sam_reeves.md",      authority_class: "style_authenticity",    subbable: true },
  thornton:          { number: 7, file: "agents/core/7_james_thornton.md",  authority_class: "adversarial_challenge", subbable: true },
  sleuth:            { number: 8, file: "agents/core/8_the_sleuth.md",      authority_class: "public_osint",          subbable: true },
  librarian:         { number: 9, file: "agents/core/9_maya_lin.md",        authority_class: "record_integrity",      subbable: false },
});

export const BENCH_ROSTER = Object.freeze({
  "claire-donovan": {
    code: "B1",
    file: "agents/bench/B1_claire_donovan.md",
    eligible_seats: ["chen", "principal-voice", "reeves"],
    authority_classes: ["persuasion", "voice_authenticity", "style_authenticity"],
    arena_challenger: true,
    specialty: "Subtractive FJC/Garner Counsel-Register Editor",
  },
  "nadia-al-mansoor": {
    code: "B2",
    file: "agents/bench/B2_nadia_al_mansoor.md",
    eligible_seats: ["vasquez", "chen"],
    authority_classes: ["legal_validity", "persuasion"],
    arena_challenger: true,
    specialty: "Transactional & Commercial MSCD Deal Counsel",
  },
  "kenji-takahashi": {
    code: "B3",
    file: "agents/bench/B3_kenji_takahashi.md",
    eligible_seats: ["sleuth", "torres"],
    authority_classes: ["public_osint", "action_sequencing"],
    arena_challenger: false,
    specialty: "Quantitative Damages Waterfall & Penalty-Cap Analyst",
  },
  "arthur-vance": {
    code: "B4",
    file: "agents/bench/B4_arthur_vance.md",
    eligible_seats: ["thornton", "vasquez"],
    authority_classes: ["adversarial_challenge", "legal_validity"],
    arena_challenger: true,
    specialty: "Former Appellate & Regulatory Enforcement Examiner",
  },
});

export const OPPOSING_PANEL = Object.freeze({
  "procedural-gatekeeper":    { file: "agents/opposing-panel/1_procedural_gatekeeper.md" },
  "merits-skeptic":           { file: "agents/opposing-panel/2_merits_skeptic.md" },
  "institutional-pragmatist": { file: "agents/opposing-panel/3_institutional_pragmatist.md" },
});

export function parseSubFlag(subSpec) {
  if (!subSpec) return [];
  const entries = Array.isArray(subSpec) ? subSpec : String(subSpec).split(",").map((s) => s.trim()).filter(Boolean);
  return entries.map((pair) => {
    const [seat, bench] = pair.split("=").map((s) => (s || "").trim());
    if (!seat || !bench) throw new Error(`Invalid --sub format "${pair}"; expected <seat>=<bench>`);
    return { seat, bench };
  });
}

export function validateSubstitutions(substitutions, { repoRoot = process.cwd(), verifyFiles = false } = {}) {
  const parsed = Array.isArray(substitutions) && typeof substitutions[0] === "object"
    ? substitutions
    : parseSubFlag(substitutions);

  const errors = [];
  const activeMap = Object.fromEntries(
    Object.entries(CORE_SEATS).map(([seatId, meta]) => [
      seatId,
      { seat: seatId, persona: seatId, file: meta.file, substituted: false, authority_class: meta.authority_class },
    ])
  );

  for (const { seat, bench } of parsed) {
    const core = CORE_SEATS[seat];
    if (!core) {
      errors.push({ code: "UNKNOWN_SEAT", seat, bench, message: `Unknown core seat "${seat}"` });
      continue;
    }
    if (!core.subbable) {
      errors.push({
        code: "UNSUBBABLE_SEAT",
        seat,
        bench,
        message: `Seat "${seat}" (${core.authority_class}) is an un-subbable safety/operational anchor`,
      });
      continue;
    }
    const benchMeta = BENCH_ROSTER[bench];
    if (!benchMeta) {
      errors.push({ code: "UNKNOWN_BENCH_AGENT", seat, bench, message: `Unknown bench persona "${bench}"` });
      continue;
    }
    if (!benchMeta.eligible_seats.includes(seat) || !benchMeta.authority_classes.includes(core.authority_class)) {
      errors.push({
        code: "INCOMPATIBLE_AUTHORITY",
        seat,
        bench,
        message: `Bench "${bench}" is not authorized for seat "${seat}" (${core.authority_class}); eligible: ${benchMeta.eligible_seats.join(", ")}`,
      });
      continue;
    }
    if (verifyFiles && !fs.existsSync(path.resolve(repoRoot, benchMeta.file))) {
      errors.push({ code: "MISSING_PERSONA_FILE", seat, bench, message: `Missing file ${benchMeta.file}` });
      continue;
    }

    activeMap[seat] = {
      seat,
      persona: bench,
      file: benchMeta.file,
      substituted: true,
      authority_class: core.authority_class,
    };
  }

  return {
    valid: errors.length === 0,
    errors,
    activeRoster: activeMap,
  };
}

/**
 * Compute Starter-vs-Bench performance-dip telemetry from historical receipt objects.
 * Recommends a swap if:
 *   - >= 2 consecutive hard-gate failures (`style-gate` or Okafor CRITICAL catch on draft), OR
 *   - Arena `AB+BA` win rate < 0.40 over >= 3 arena runs.
 */
export function evaluateRosterTelemetry(receipts = []) {
  const stats = {};
  for (const seat of Object.keys(CORE_SEATS)) {
    stats[seat] = {
      runs: 0,
      consecutiveGateFails: 0,
      arenaAppearances: 0,
      arenaWins: 0,
      recommendation: "HOLD_STARTER",
      suggestedBench: null,
    };
  }

  const defaultBenchForSeat = {
    vasquez: "arthur-vance",
    chen: "claire-donovan",
    "principal-voice": "claire-donovan",
    reeves: "claire-donovan",
    thornton: "arthur-vance",
    sleuth: "kenji-takahashi",
    torres: "kenji-takahashi",
  };

  for (const r of receipts) {
    const seatOutcomes = r?.telemetry?.seat_outcomes || {};
    for (const [seat, outcome] of Object.entries(seatOutcomes)) {
      if (!stats[seat]) continue;
      stats[seat].runs += 1;
      if (outcome.hard_gate_failed) stats[seat].consecutiveGateFails += 1;
      else stats[seat].consecutiveGateFails = 0;

      if (outcome.arena_participated) {
        stats[seat].arenaAppearances += 1;
        if (outcome.arena_won) stats[seat].arenaWins += 1;
      }
    }
  }

  for (const [seat, s] of Object.entries(stats)) {
    if (!CORE_SEATS[seat].subbable) continue;
    const winRate = s.arenaAppearances >= 3 ? s.arenaWins / s.arenaAppearances : null;
    if (s.consecutiveGateFails >= 2 || (winRate !== null && winRate < 0.4)) {
      s.recommendation = "SWAP_RECOMMENDED";
      s.suggestedBench = defaultBenchForSeat[seat] || null;
    }
    s.arenaWinRate = winRate;
  }

  return stats;
}
