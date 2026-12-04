import type { Character } from "./Character";

export interface IMatchHistory {
  prevCharacters: Character[];
  prevLeft: Character;
  prevRight: Character;
  winnerName: string;
  loserName: string;
}
