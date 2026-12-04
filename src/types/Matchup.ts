import type { Character } from "./Character";

export type Matchup = {
  leftCharacter: Character;
  rightCharacter: Character;
  winner: Side | null;
  index: number;
  setting?: string;
};

export type Side = "left" | "right";
