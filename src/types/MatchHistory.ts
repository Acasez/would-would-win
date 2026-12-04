import type { Character } from "./Character";

export interface MatchHistory {
  prevCharacters: Character[];
  prevLeft: Character;
  prevRight: Character;
  winnerName: string;
  loserName: string;
}
