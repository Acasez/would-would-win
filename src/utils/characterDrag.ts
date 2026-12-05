import type { Side } from "../types/Matchup";

export type CharacterDragPayload = {
  side: Side;
  characterIndex: number;
  sourceMatchupIndex?: number;
};

const CHARACTER_DRAG_TYPE = "application/x-would-would-win-character";

export function writeCharacterDrag(
  dataTransfer: DataTransfer,
  payload: CharacterDragPayload,
) {
  dataTransfer.setData(CHARACTER_DRAG_TYPE, JSON.stringify(payload));
  dataTransfer.effectAllowed = "move";
}

export function readCharacterDrag(
  dataTransfer: DataTransfer,
): CharacterDragPayload | null {
  const data = dataTransfer.getData(CHARACTER_DRAG_TYPE);
  if (!data) return null;

  try {
    const value: unknown = JSON.parse(data);
    if (typeof value !== "object" || value === null) return null;

    const payload = value as Record<string, unknown>;
    if (
      (payload.side !== "left" && payload.side !== "right") ||
      typeof payload.characterIndex !== "number" ||
      !Number.isInteger(payload.characterIndex) ||
      payload.characterIndex < 0 ||
      (payload.sourceMatchupIndex !== undefined &&
        (typeof payload.sourceMatchupIndex !== "number" ||
          !Number.isInteger(payload.sourceMatchupIndex) ||
          payload.sourceMatchupIndex < 0))
    ) {
      return null;
    }

    const sourceMatchupIndex =
      typeof payload.sourceMatchupIndex === "number"
        ? payload.sourceMatchupIndex
        : undefined;

    return {
      side: payload.side,
      characterIndex: payload.characterIndex,
      sourceMatchupIndex,
    };
  } catch {
    return null;
  }
}
