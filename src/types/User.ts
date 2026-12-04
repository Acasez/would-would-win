import type { Character } from "./Character";

export interface User {
  name: string;
  characters: Character[];
  wins: number;
}
