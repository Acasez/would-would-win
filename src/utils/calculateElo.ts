import { K_FACTOR } from "../consts/EloConsts";
import type { Character } from "../types/Character";

export function calculateNewElo(
  winnerId: number,
  loserId: number,
  characters: Character[],
): Character[] {
  const charCopy = [...characters];
  const winner = charCopy.find((c) => c.id === winnerId)!;
  const loser = charCopy.find((c) => c.id === loserId)!;

  const expectedWinner = 1 / (1 + Math.pow(10, (loser.elo - winner.elo) / 400));
  const expectedLoser = 1 / (1 + Math.pow(10, (winner.elo - loser.elo) / 400));

  winner.elo = Math.round(winner.elo + K_FACTOR * (1 - expectedWinner));
  loser.elo = Math.round(loser.elo + K_FACTOR * (0 - expectedLoser));

  return charCopy;
}
