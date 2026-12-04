import type { ICharacter } from "./Character";

export interface IMatchHistory {
  prevCharacters: ICharacter[];
  prevLeft: ICharacter;
  prevRight: ICharacter;
  winnerName: string;
  loserName: string;
}
