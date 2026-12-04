import type { Character } from "../types/Character";

export function getRandomPair(
  characters: Character[],
): [Character, Character] | null {
  if (characters.length < 2) return null;

  const leftIndex = Math.floor(Math.random() * characters.length);
  let rightIndex = Math.floor(Math.random() * (characters.length - 1));
  if (rightIndex >= leftIndex) rightIndex++;

  return [characters[leftIndex], characters[rightIndex]];
}
