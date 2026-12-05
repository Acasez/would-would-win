import type { Character } from "../types/Character";
import { parseCSVRows } from "./parseCSVRows";

export function parseCHaracterCSV(
  csvContent: string,
): Omit<Character, "wins" | "losses" | "elo">[] {
  return parseCSVRows(csvContent)
    .slice(1)
    .map(([rawId, rawName, rawSource]) => ({
      id: parseInt(rawId, 10) || 0,
      name: rawName || "Unknown",
      source: rawSource || "Unknown",
    }))
    .filter((character) => character.id > 0);
}
