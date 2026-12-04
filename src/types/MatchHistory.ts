import type { Character } from "./Character";

export type MatchHistory = {
  prevCharacters: Character[];
  prevLeft: Character;
  prevRight: Character;
  winnerName: string;
  loserName: string;
};
