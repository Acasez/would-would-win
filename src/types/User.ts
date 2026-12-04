import type { Character } from "./Character";

export type User = {
  name: string;
  characters: Character[];
  wins: number;
};
