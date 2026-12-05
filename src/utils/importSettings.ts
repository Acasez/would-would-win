import type { Setting, Time, Type } from "../types/Settings";
import { parseCSVRows } from "./parseCSVRows";

const TYPES: Type[] = ["Battle", "Challenge", "Race", "Contest", "Situation"];
const TIMES: Time[] = ["Day", "Evening", "Night"];

function normalizeHeader(header: string) {
  return header
    .replace(/^\uFEFF/, "")
    .trim()
    .toLowerCase();
}

function optionalValue(value: string | undefined) {
  return value?.trim() || undefined;
}

export function parseSettingsCSV(csvContent: string): Setting[] {
  const rows = parseCSVRows(csvContent);
  if (rows.length < 2) return [];

  const headers = rows[0].map(normalizeHeader);
  const column = (header: string) => headers.indexOf(header.toLowerCase());
  const requiredHeaders = ["id", "place", "type", "timelimit"];
  const missingHeaders = requiredHeaders.filter((header) => column(header) < 0);

  if (missingHeaders.length > 0) {
    throw new Error(
      `Settings CSV is missing required columns: ${missingHeaders.join(", ")}.`,
    );
  }

  const value = (row: string[], header: string) => row[column(header)] ?? "";

  return rows.slice(1).map((row, index) => {
    const rowNumber = index + 2;
    const id = Number(value(row, "id"));
    const place = value(row, "place");
    const rawType = value(row, "type");
    const rawTime = optionalValue(value(row, "time"));
    const rawDistance = optionalValue(value(row, "distance"));
    const timeLimit = optionalValue(value(row, "timeLimit"));
    const type = TYPES.find(
      (candidate) => candidate.toLowerCase() === rawType.toLowerCase(),
    );
    const time = rawTime
      ? TIMES.find(
          (candidate) => candidate.toLowerCase() === rawTime.toLowerCase(),
        )
      : undefined;
    const distance =
      rawDistance === undefined ? undefined : Number(rawDistance);

    if (!Number.isInteger(id) || id <= 0 || !place.trim()) {
      throw new Error(
        `Settings CSV row ${rowNumber} needs a positive ID, name, and time limit.`,
      );
    }
    if (!type) {
      throw new Error(
        `Settings CSV row ${rowNumber} has an invalid type. Use: ${TYPES.join(", ")}.`,
      );
    }
    if (rawTime && !time) {
      throw new Error(
        `Settings CSV row ${rowNumber} has an invalid time. Use: ${TIMES.join(", ")}.`,
      );
    }
    if (
      rawDistance !== undefined &&
      (!Number.isFinite(distance) || (distance as number) < 0)
    ) {
      throw new Error(`Settings CSV row ${rowNumber} has an invalid distance.`);
    }

    return {
      id,
      place: place.trim(),
      type,
      rules: optionalValue(value(row, "rules")),
      time,
      distance,
      equipment: optionalValue(value(row, "equipment")),
      timeLimit,
    };
  });
}
