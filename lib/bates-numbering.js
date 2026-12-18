import { EXHIBIT } from "./docx-theme.js";

export function formatBatesNumber({ matter, letter, page }) {
  if (!matter || typeof matter !== "string") {
    throw new Error("formatBatesNumber requires matter");
  }
  if (!letter || typeof letter !== "string") {
    throw new Error("formatBatesNumber requires letter");
  }
  if (!Number.isInteger(page) || page < 1) {
    throw new Error("formatBatesNumber requires page as a positive integer");
  }

  return EXHIBIT.batesFormat
    .replace("%MATTER%", matter.toUpperCase())
    .replace("%LETTER%", letter.toUpperCase())
    .replace("%PAGE%", String(page).padStart(3, "0"));
}
