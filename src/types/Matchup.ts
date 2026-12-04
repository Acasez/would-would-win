import type { Character } from "./Character";
import type { Setting } from "./Settings";

export type Matchup = {
  leftCharacter: Character;
  rightCharacter: Character;
  winner: Side | null;
  index: number;
  setting?: Setting;
};

export type Side = "left" | "right";
