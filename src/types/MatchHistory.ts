import type { Character } from "./Character";
import type { Setting } from "./Settings";

export type MatchHistory = {
  prevCharacters: Character[];
  prevLeft: Character;
  prevRight: Character;
  prevSetting?: Setting | null;
  winnerName: string;
  loserName: string;
};
