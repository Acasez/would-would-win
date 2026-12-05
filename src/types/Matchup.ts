import type { Character } from "./Character";
import type { Setting } from "./Settings";

export type Matchup = {
  leftIndex: number | null;
  rightIndex: number | null;
  leftCharacter: Character | null;
  rightCharacter: Character | null;
  winner: Side | null;
  index: number;
  setting?: Setting;
};

export type Side = "left" | "right";
