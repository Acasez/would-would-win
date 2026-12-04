import type { Character } from "../types/Character";

export function parseCHaracterCSV(
  csvContent: string,
): Omit<Character, "wins" | "losses" | "elo">[] {
  const lines = csvContent.trim().split("\n");
  const dataLines = lines.slice(1);

  return dataLines
    .map((line) => {
      const fields: string[] = [];
      let current = "";
      let inQuotes = false;

      for (let i = 0; i < line.length; i++) {
        const char = line[i];
        if (char === '"') {
          inQuotes = !inQuotes;
        } else if (char === "," && !inQuotes) {
          fields.push(current.trim());
          current = "";
        } else {
          current += char;
        }
      }
      fields.push(current.trim());

      const id = parseInt(fields[0]) || 0;
      const name = fields[1] || "Unknown";
      const source = fields[2] || "Unknown";

      return { id, name, source };
    })
    .filter((c) => c.id > 0);
}
